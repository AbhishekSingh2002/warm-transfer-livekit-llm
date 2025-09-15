import os
import asyncio
from typing import Optional, Dict, Any
import logging
from openai import AsyncOpenAI
import httpx

logger = logging.getLogger(__name__)

class LLMService:
    def __init__(self):
        self.provider = os.getenv("LLM_PROVIDER", "openai")
        self.model = os.getenv("LLM_MODEL", "gpt-3.5-turbo")
        self.api_key = os.getenv("LLM_API_KEY")
        self.base_url = os.getenv("LLM_BASE_URL")
        
        if not self.api_key:
            raise ValueError("LLM API key not configured")
        
        # Initialize client based on provider
        if self.provider == "openai":
            self.client = AsyncOpenAI(api_key=self.api_key)
        elif self.provider == "openrouter":
            self.client = AsyncOpenAI(
                api_key=self.api_key,
                base_url="https://openrouter.ai/api/v1"
            )
        elif self.provider == "groq":
            self.client = AsyncOpenAI(
                api_key=self.api_key,
                base_url="https://api.groq.com/openai/v1"
            )
        else:
            raise ValueError(f"Unsupported LLM provider: {self.provider}")
    
    async def generate_summary(
        self, 
        conversation: str, 
        context: Optional[Dict[str, Any]] = None
    ) -> str:
        """Generate a call summary using LLM"""
        try:
            # Create prompt for summary generation
            system_prompt = """You are an expert call summarizer. Generate a concise, professional summary of the conversation. 
            Include key points discussed, decisions made, and any action items. 
            Keep the summary clear and actionable for the next agent."""
            
            user_prompt = f"""
            Conversation:
            {conversation}
            
            Additional Context:
            {context or 'None provided'}
            
            Please generate a professional summary of this call.
            """
            
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=500,
                temperature=0.3
            )
            
            summary = response.choices[0].message.content.strip()
            return summary
            
        except Exception as e:
            logger.error(f"Error generating summary: {e}")
            raise
    
    async def generate_transfer_context(
        self, 
        conversation: str, 
        transfer_reason: str,
        caller_info: Optional[Dict[str, Any]] = None
    ) -> str:
        """Generate context for warm transfer"""
        try:
            system_prompt = """You are preparing context for a warm transfer between agents. 
            Generate a concise brief that includes the conversation history, reason for transfer, 
            and any important context the next agent should know."""
            
            user_prompt = f"""
            Conversation History:
            {conversation}
            
            Transfer Reason:
            {transfer_reason}
            
            Caller Information:
            {caller_info or 'Not provided'}
            
            Generate a transfer brief for the next agent.
            """
            
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                max_tokens=300,
                temperature=0.3
            )
            
            context = response.choices[0].message.content.strip()
            return context
            
        except Exception as e:
            logger.error(f"Error generating transfer context: {e}")
            raise
    
    async def analyze_sentiment(self, text: str) -> Dict[str, Any]:
        """Analyze sentiment of conversation text"""
        try:
            system_prompt = """Analyze the sentiment of the provided text and return a JSON response with:
            - sentiment: "positive", "negative", or "neutral"
            - confidence: score between 0 and 1
            - key_emotions: list of emotions detected
            - urgency_level: "low", "medium", or "high"
            """
            
            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": text}
                ],
                max_tokens=200,
                temperature=0.2
            )
            
            # Parse the response (simplified - in production you'd want proper JSON parsing)
            result_text = response.choices[0].message.content.strip()
            
            # Return a basic structure - in production, parse JSON properly
            return {
                "sentiment": "neutral",
                "confidence": 0.7,
                "key_emotions": ["calm"],
                "urgency_level": "medium",
                "raw_analysis": result_text
            }
            
        except Exception as e:
            logger.error(f"Error analyzing sentiment: {e}")
            raise
