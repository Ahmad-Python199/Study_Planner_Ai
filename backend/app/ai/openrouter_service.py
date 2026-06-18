import httpx
import json
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

class OpenRouterService:
    @staticmethod
    async def call_openrouter(prompt: str, api_key: str, json_mode: bool = False) -> str:
        if not api_key:
            raise ValueError("OpenRouter API Key is not set.")
            
        url = "https://openrouter.ai/api/v1/chat/completions"
        
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://study-ai-planner.example.com",
            "X-Title": "StudyAI Planner"
        }
        
        # We default to the free model tier to ensure zero cost
        payload = {
            "model": "openrouter/free",
            "messages": [
                {"role": "user", "content": prompt}
            ]
        }
        
        if json_mode:
            payload["response_format"] = {"type": "json_object"}
            
        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                response = await client.post(url, headers=headers, json=payload)
                response.raise_for_status()
                data = response.json()
                
                choices = data.get("choices", [])
                if choices:
                    message = choices[0].get("message", {})
                    return message.get("content", "")
                
                raise ValueError(f"Unexpected response format from OpenRouter: {data}")
            except httpx.HTTPStatusError as e:
                logger.error(f"OpenRouter API Error Status: {e.response.status_code}, Body: {e.response.text}")
                raise ValueError(f"OpenRouter API request failed: {e.response.text}")
            except Exception as e:
                logger.error(f"OpenRouter service exception: {str(e)}")
                raise

    @staticmethod
    async def chat_openrouter(prompt: str, history: List[Dict[str, str]], api_key: str) -> str:
        if not api_key:
            raise ValueError("OpenRouter API Key is not set.")

        url = "https://openrouter.ai/api/v1/chat/completions"
        
        headers = {
            "Authorization": f"Bearer {api_key}",
            "Content-Type": "application/json",
            "HTTP-Referer": "https://study-ai-planner.example.com",
            "X-Title": "StudyAI Planner"
        }
        
        messages = []
        for h in history:
            messages.append({"role": h["role"], "content": h["text"]})
            
        messages.append({"role": "user", "content": prompt})
        
        payload = {
            "model": "openrouter/free",
            "messages": messages
        }
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                response = await client.post(url, headers=headers, json=payload)
                response.raise_for_status()
                data = response.json()
                
                choices = data.get("choices", [])
                if choices:
                    message = choices[0].get("message", {})
                    return message.get("content", "")
                    
                raise ValueError(f"Unexpected response format from OpenRouter chat: {data}")
            except httpx.HTTPStatusError as e:
                logger.error(f"OpenRouter Chat API Error: {e.response.text}")
                raise ValueError(f"OpenRouter chat request failed: {e.response.text}")
            except Exception as e:
                logger.error(f"OpenRouter chat service exception: {str(e)}")
                raise
