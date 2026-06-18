import httpx
import json
import logging
from typing import List, Dict, Any

logger = logging.getLogger(__name__)

class GeminiService:
    @staticmethod
    async def call_gemini(prompt: str, api_key: str, json_mode: bool = False) -> str:
        if not api_key:
            raise ValueError("Gemini API Key is not set.")
            
        model = "gemini-1.5-flash"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        
        headers = {
            "Content-Type": "application/json"
        }
        
        payload = {
            "contents": [
                {
                    "parts": [
                        {"text": prompt}
                    ]
                }
            ]
        }
        
        if json_mode:
            payload["generationConfig"] = {
                "responseMimeType": "application/json"
            }
            
        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                response = await client.post(url, headers=headers, json=payload)
                response.raise_for_status()
                data = response.json()
                
                # Extract text response from Gemini's standard format
                candidates = data.get("candidates", [])
                if candidates:
                    content = candidates[0].get("content", {})
                    parts = content.get("parts", [])
                    if parts:
                        return parts[0].get("text", "")
                
                raise ValueError(f"Unexpected response format from Gemini: {data}")
            except httpx.HTTPStatusError as e:
                logger.error(f"Gemini API Error Status: {e.response.status_code}, Body: {e.response.text}")
                raise ValueError(f"Gemini API request failed: {e.response.text}")
            except Exception as e:
                logger.error(f"Gemini service exception: {str(e)}")
                raise

    @staticmethod
    async def chat_gemini(prompt: str, history: List[Dict[str, str]], api_key: str) -> str:
        """
        Sends conversation history to Gemini.
        history format: [{"role": "user"/"model", "text": "message"}]
        """
        if not api_key:
            raise ValueError("Gemini API Key is not set.")

        model = "gemini-1.5-flash"
        url = f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent?key={api_key}"
        
        headers = {
            "Content-Type": "application/json"
        }
        
        # Build contents structure with history
        contents = []
        for h in history:
            role = "user" if h["role"] == "user" else "model"
            contents.append({
                "role": role,
                "parts": [{"text": h["text"]}]
            })
            
        # Add the current prompt
        contents.append({
            "role": "user",
            "parts": [{"text": prompt}]
        })
        
        payload = {
            "contents": contents
        }
        
        async with httpx.AsyncClient(timeout=60.0) as client:
            try:
                response = await client.post(url, headers=headers, json=payload)
                response.raise_for_status()
                data = response.json()
                
                candidates = data.get("candidates", [])
                if candidates:
                    content = candidates[0].get("content", {})
                    parts = content.get("parts", [])
                    if parts:
                        return parts[0].get("text", "")
                        
                raise ValueError(f"Unexpected response format from Gemini chat: {data}")
            except httpx.HTTPStatusError as e:
                logger.error(f"Gemini Chat API Error: {e.response.text}")
                raise ValueError(f"Gemini chat request failed: {e.response.text}")
            except Exception as e:
                logger.error(f"Gemini chat service exception: {str(e)}")
                raise
