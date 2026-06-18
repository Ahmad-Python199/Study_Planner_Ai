import json
import logging
from typing import List, Dict, Any, Optional
from backend.app.config import settings
from backend.app.ai.gemini_service import GeminiService
from backend.app.ai.openrouter_service import OpenRouterService

logger = logging.getLogger(__name__)

def parse_robust_json(text: str) -> Dict[str, Any]:
    text = text.strip()
    if text.startswith("```"):
        first_line_end = text.find("\n")
        if first_line_end != -1:
            text = text[first_line_end:].strip()
        if text.endswith("```"):
            text = text[:-3].strip()
            
    start = text.find("{")
    end = text.rfind("}")
    if start != -1 and end != -1:
        text = text[start:end+1]
        
    return json.loads(text)

class AIManager:
    @staticmethod
    def get_provider_and_key() -> tuple[str, str]:
        provider = settings.AI_PROVIDER.lower().strip()
        if provider == "gemini":
            key = settings.GEMINI_API_KEY
            if not key:
                raise ValueError("Gemini API Key is missing. Please add it to your configuration or settings.")
            return "gemini", key
        elif provider == "openrouter":
            key = settings.OPENROUTER_API_KEY
            if not key:
                raise ValueError("OpenRouter API Key is missing. Please add it to your configuration or settings.")
            return "openrouter", key
        else:
            if settings.GEMINI_API_KEY:
                return "gemini", settings.GEMINI_API_KEY
            elif settings.OPENROUTER_API_KEY:
                return "openrouter", settings.OPENROUTER_API_KEY
            raise ValueError("No AI API keys configured. Please configure Gemini or OpenRouter in Settings.")

    @classmethod
    async def generate_plan(
        cls, 
        subjects_data: List[Dict[str, Any]], 
        exam_date: Optional[str], 
        available_hours: float, 
        difficulty: str
    ) -> Dict[str, Any]:
        
        provider, key = cls.get_provider_and_key()
        
        prompt = f"""
        You are an expert AI Study Planner. Create an optimized study plan for a student based on these inputs:
        
        Subjects: {json.dumps(subjects_data, default=str)}
        Target Exam Date: {exam_date or 'Flexible'}
        Available Study Hours Per Day: {available_hours} hours
        Desired Pace/Difficulty: {difficulty} (easy = slower/fewer topics at a time, hard = faster/intense revision)
        
        Output a strict JSON object structure. Do not include markdown code block formatting like ```json ... ```. Just return the raw JSON object string.
        The JSON object must have exactly these keys:
        1. "weekly_schedule": A dictionary mapping days ("Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday") to lists of study tasks. Each task should have "subject" (string), "task" (string), and "duration_minutes" (integer).
        2. "priority_topics": A list of dictionaries, each containing "subject", "topic", and "reason".
        3. "revision_dates": A list of dictionaries, each containing "subject", "date" (YYYY-MM-DD), and "focus".
        4. "recommended_hours_per_week": A total recommended float number.
        
        Example Output Format:
        {{
            "weekly_schedule": {{
                "Monday": [
                    {{"subject": "Math", "task": "Practice calculus derivatives", "duration_minutes": 60}},
                    {{"subject": "Physics", "task": "Read waves chapter", "duration_minutes": 45}}
                ],
                "Tuesday": [
                    {{"subject": "Chemistry", "task": "Revise periodic table", "duration_minutes": 45}}
                ]
            }},
            "priority_topics": [
                {{"subject": "Math", "topic": "Calculus Integration", "reason": "Requires deep practice"}}
            ],
            "revision_dates": [
                {{"subject": "Math", "date": "2026-06-22", "focus": "Review derivatives and limits"}}
            ],
            "recommended_hours_per_week": 14.5
        }}
        """
        
        logger.info(f"Generating plan with {provider}...")
        try:
            if provider == "gemini":
                result = await GeminiService.call_gemini(prompt, key, json_mode=True)
            else:
                result = await OpenRouterService.call_openrouter(prompt, key, json_mode=True)
                
            return parse_robust_json(result)
        except Exception as e:
            logger.error(f"Plan generation failed: {str(e)}")
            raise ValueError(f"AI Service Error: {str(e)}")

    @classmethod
    async def generate_quiz(
        cls, 
        subject_name: str, 
        topic: str, 
        difficulty: str
    ) -> List[Dict[str, Any]]:
        
        provider, key = cls.get_provider_and_key()
        
        prompt = f"""
        You are an expert quiz generator. Generate a multiple-choice quiz with exactly 15 questions on:
        Subject: {subject_name}
        Topic: {topic}
        Difficulty: {difficulty}
        
        Output a strict JSON object structure. Do not include markdown code block formatting. Just return the raw JSON object string.
        The JSON object must have exactly one key: "questions".
        Inside "questions", provide a list of 15 question dictionaries.
        Each question dictionary must contain:
        1. "question": The question text (string)
        2. "options": A list of exactly 4 choices (strings)
        3. "correct_answer": The exact string representing the correct answer (must match one of the options exactly)
        4. "explanation": A brief explanation of why this answer is correct (string)
        
        Ensure that the questions generated are highly diverse, creative, cover different facets of the topic, and are completely different on each execution.
        
        Example Output Format:
        {{
            "questions": [
                {{
                    "question": "What is the derivative of x^2?",
                    "options": ["x", "2x", "x^2", "2"],
                    "correct_answer": "2x",
                    "explanation": "Applying the power rule, d/dx(x^n) = n*x^(n-1)."
                }}
            ]
        }}
        """
        
        logger.info(f"Generating quiz with {provider}...")
        try:
            if provider == "gemini":
                result = await GeminiService.call_gemini(prompt, key, json_mode=True)
            else:
                result = await OpenRouterService.call_openrouter(prompt, key, json_mode=True)
                
            data = parse_robust_json(result)
            return data.get("questions", [])
        except Exception as e:
            logger.error(f"Quiz generation failed: {str(e)}")
            raise ValueError(f"AI Quiz Generation Error: {str(e)}")

    @classmethod
    async def chat_assistant(cls, message: str, history: List[Dict[str, str]]) -> str:
        provider, key = cls.get_provider_and_key()
        
        # We append a system prompt instruction to guide response formatting
        system_instruction = (
            "You are StudyAI, a friendly and extremely helpful educational assistant. "
            "Explain concepts simply, make concise study notes when asked, and format formulas using LaTeX markdown if appropriate. "
            "Keep answers engaging and split into digestible paragraphs/bullet points.\n\n"
        )
        
        logger.info(f"Running chat assistant with {provider}...")
        
        # OpenRouter expects "user" / "assistant" role names, Gemini expects "user" / "model".
        # We handle this translation inside the service files. Let's make sure the prompt has the system instruction prefix.
        modified_prompt = system_instruction + message
        
        try:
            if provider == "gemini":
                return await GeminiService.chat_gemini(modified_prompt, history, key)
            else:
                return await OpenRouterService.chat_openrouter(modified_prompt, history, key)
        except Exception as e:
            logger.error(f"Chat failed: {str(e)}")
            return f"Error connecting to AI Provider ({provider}): {str(e)}. Please check your API key settings."

    @classmethod
    async def detect_weak_topics(
        cls,
        completed_tasks: List[Dict[str, Any]],
        quiz_history: List[Dict[str, Any]],
        subjects: List[Dict[str, Any]]
    ) -> Dict[str, Any]:
        provider, key = cls.get_provider_and_key()
        
        prompt = f"""
        Analyze the student's study performance to detect weak subjects/chapters and provide actionable improvement recommendations.
        
        Subjects (with current completion progress):
        {json.dumps(subjects, default=str)}
        
        Completed Tasks list:
        {json.dumps(completed_tasks, default=str)}
        
        Quiz history (scores represent correct/total):
        {json.dumps(quiz_history, default=str)}
        
        Output a strict JSON object structure. Do not include markdown code block formatting. Just return the raw JSON object string.
        The JSON object must contain exactly these keys:
        1. "weak_areas": A list of dictionaries, each containing:
           - "subject": string
           - "chapter": string (identifying a topic or chapter they struggle with based on low quiz scores or low progress)
           - "confidence_score": integer (0 to 100 confidence rating estimation)
           - "improvement_suggestions": string (actionable study tip)
        2. "study_recommendations": string (general study workflow/habit advice)
        
        Example Output Format:
        {{
            "weak_areas": [
                {{
                    "subject": "Physics",
                    "chapter": "Electromagnetism",
                    "confidence_score": 45,
                    "improvement_suggestions": "Try solving 5 additional numerical questions and ask StudyAI Chat to explain Faraday's Law."
                }}
            ],
            "study_recommendations": "Your learning streak is great! Consider spending 20 minutes reviewing weak topics at the start of your study sessions."
        }}
        """
        
        logger.info(f"Detecting weak topics using {provider}...")
        try:
            if provider == "gemini":
                result = await GeminiService.call_gemini(prompt, key, json_mode=True)
            else:
                result = await OpenRouterService.call_openrouter(prompt, key, json_mode=True)
                
            result = result.strip()
            if result.startswith("```json"):
                result = result[7:]
            if result.endswith("```"):
                result = result[:-3]
            result = result.strip()
            
            return json.loads(result)
        except Exception as e:
            logger.error(f"Weak topic detection failed: {str(e)}")
            return {
                "weak_areas": [],
                "study_recommendations": "Practice regularly and check your performance logs to see which topics need more revision."
            }
