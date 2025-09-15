from fastapi import FastAPI, HTTPException, Depends
from fastapi.middleware.cors import CORSMiddleware
from typing import Optional
import os
from datetime import datetime, timedelta
from dotenv import load_dotenv

# Load environment variables from .env file
load_dotenv()

from livekit_client import LiveKitClient
from llm import LLMService
from schemas import (
    TokenRequest, TokenResponse, 
    TransferRequest, TransferResponse,
    SummaryRequest, SummaryResponse
)

app = FastAPI(title="Warm Transfer LiveKit LLM API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Configure for production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize services
livekit_client = LiveKitClient()
llm_service = LLMService()

@app.get("/")
async def root():
    return {"message": "Warm Transfer LiveKit LLM API"}

@app.post("/token", response_model=TokenResponse)
async def generate_token(request: TokenRequest):
    """Generate LiveKit token for room access"""
    try:
        token = livekit_client.create_token(
            room_name=request.room_name,
            participant_name=request.participant_name,
            is_agent=request.is_agent
        )
        return TokenResponse(token=token, room_name=request.room_name)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/transfer", response_model=TransferResponse)
async def initiate_transfer(request: TransferRequest):
    """Initiate warm transfer to another agent"""
    try:
        # Create room for transfer
        transfer_room = f"transfer_{datetime.now().strftime('%Y%m%d_%H%M%S')}"
        
        # Generate tokens for both agents
        source_token = livekit_client.create_token(
            room_name=transfer_room,
            participant_name=request.source_agent,
            is_agent=True
        )
        
        target_token = livekit_client.create_token(
            room_name=transfer_room,
            participant_name=request.target_agent,
            is_agent=True
        )
        
        return TransferResponse(
            transfer_room=transfer_room,
            source_token=source_token,
            target_token=target_token,
            status="initiated"
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/summary", response_model=SummaryResponse)
async def generate_summary(request: SummaryRequest):
    """Generate call summary using LLM"""
    try:
        summary = await llm_service.generate_summary(
            conversation=request.conversation,
            context=request.context
        )
        return SummaryResponse(summary=summary)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/rooms/{room_name}/participants")
async def get_room_participants(room_name: str):
    """Get participants in a room"""
    try:
        participants = livekit_client.get_participants(room_name)
        return {"room_name": room_name, "participants": participants}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
