from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime
from enum import Enum

class ParticipantRole(str, Enum):
    AGENT = "agent"
    CALLER = "caller"
    SUPERVISOR = "supervisor"

class TokenRequest(BaseModel):
    room_name: str = Field(..., description="Name of the LiveKit room")
    participant_name: str = Field(..., description="Name of the participant")
    is_agent: bool = Field(False, description="Whether participant is an agent")

class TokenResponse(BaseModel):
    token: str = Field(..., description="LiveKit access token")
    room_name: str = Field(..., description="Name of the room")

class TransferRequest(BaseModel):
    source_agent: str = Field(..., description="Name of the source agent")
    target_agent: str = Field(..., description="Name of the target agent")
    caller_info: Optional[Dict[str, Any]] = Field(None, description="Caller information")
    transfer_reason: str = Field(..., description="Reason for transfer")
    conversation_summary: Optional[str] = Field(None, description="Summary of conversation")

class TransferResponse(BaseModel):
    transfer_room: str = Field(..., description="Name of the transfer room")
    source_token: str = Field(..., description="Token for source agent")
    target_token: str = Field(..., description="Token for target agent")
    status: str = Field(..., description="Transfer status")

class SummaryRequest(BaseModel):
    conversation: str = Field(..., description="Conversation text to summarize")
    context: Optional[Dict[str, Any]] = Field(None, description="Additional context")

class SummaryResponse(BaseModel):
    summary: str = Field(..., description="Generated summary")

class Participant(BaseModel):
    identity: str = Field(..., description="Participant identity")
    name: str = Field(..., description="Participant display name")
    role: ParticipantRole = Field(..., description="Participant role")
    joined_at: Optional[datetime] = Field(None, description="When participant joined")
    is_speaking: bool = Field(False, description="Whether participant is currently speaking")
    audio_level: float = Field(0.0, description="Audio level")

class RoomInfo(BaseModel):
    room_name: str = Field(..., description="Room name")
    room_sid: Optional[str] = Field(None, description="Room SID")
    created_at: Optional[datetime] = Field(None, description="When room was created")
    participants: List[Participant] = Field(default_factory=list, description="List of participants")
    is_active: bool = Field(True, description="Whether room is active")

class CallStatus(BaseModel):
    call_sid: Optional[str] = Field(None, description="Call SID from Twilio")
    status: str = Field(..., description="Call status")
    duration: Optional[int] = Field(None, description="Call duration in seconds")
    start_time: Optional[datetime] = Field(None, description="Call start time")
    end_time: Optional[datetime] = Field(None, description="Call end time")

class SentimentAnalysis(BaseModel):
    sentiment: str = Field(..., description="Overall sentiment")
    confidence: float = Field(..., ge=0.0, le=1.0, description="Confidence score")
    key_emotions: List[str] = Field(default_factory=list, description="Key emotions detected")
    urgency_level: str = Field(..., description="Urgency level")

class TransferContext(BaseModel):
    conversation_summary: str = Field(..., description="Summary of conversation")
    transfer_reason: str = Field(..., description="Reason for transfer")
    caller_info: Optional[Dict[str, Any]] = Field(None, description="Caller information")
    sentiment_analysis: Optional[SentimentAnalysis] = Field(None, description="Sentiment analysis")
    action_items: List[str] = Field(default_factory=list, description="Action items identified")

class HealthCheck(BaseModel):
    status: str = Field(..., description="Service status")
    timestamp: datetime = Field(default_factory=datetime.now, description="Check timestamp")
    services: Dict[str, str] = Field(default_factory=dict, description="Status of dependent services")

class ErrorResponse(BaseModel):
    error: str = Field(..., description="Error message")
    error_code: str = Field(..., description="Error code")
    timestamp: datetime = Field(default_factory=datetime.now, description="Error timestamp")
    details: Optional[Dict[str, Any]] = Field(None, description="Additional error details")
