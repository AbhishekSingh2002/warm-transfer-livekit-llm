from livekit import api
import os
from typing import List, Dict, Any
import logging

logger = logging.getLogger(__name__)

class LiveKitClient:
    def __init__(self):
        self.api_key = os.getenv("LIVEKIT_API_KEY")
        self.api_secret = os.getenv("LIVEKIT_API_SECRET")
        self.ws_url = os.getenv("LIVEKIT_URL")
        
        if not all([self.api_key, self.api_secret, self.ws_url]):
            raise ValueError("LiveKit credentials not configured")
        
        self._livekit_api = None
    
    @property
    def livekit_api(self):
        if self._livekit_api is None:
            self._livekit_api = api.LiveKitAPI(
                api_key=self.api_key,
                api_secret=self.api_secret
            )
        return self._livekit_api
    
    def create_token(self, room_name: str, participant_name: str, is_agent: bool = False) -> str:
        """Create a LiveKit token for room access"""
        try:
            grant = api.VideoGrant(
                room_join=True,
                room=room_name,
                can_publish=True,
                can_subscribe=True,
                can_publish_data=True
            )
            
            if is_agent:
                grant.room_admin = True
            
            token = api.AccessToken(
                api_key=self.api_key,
                api_secret=self.api_secret,
                identity=participant_name,
                name=participant_name,
                grants=[grant]
            )
            
            # Set token expiration (2 hours)
            token.ttl = 7200
            
            return token.to_jwt()
        except Exception as e:
            logger.error(f"Error creating token: {e}")
            raise
    
    def get_participants(self, room_name: str) -> List[Dict[str, Any]]:
        """Get list of participants in a room"""
        try:
            room = self.livekit_api.room.create_room(room_name)
            participants = []
            
            # This is a simplified implementation
            # In production, you'd use the LiveKit API to get actual participants
            return participants
        except Exception as e:
            logger.error(f"Error getting participants: {e}")
            raise
    
    def create_room(self, room_name: str, empty_timeout: int = 300) -> Dict[str, Any]:
        """Create a new room"""
        try:
            room = self.livekit_api.room.create_room(
                name=room_name,
                empty_timeout=empty_timeout,
                max_participants=10
            )
            return {
                "room_name": room.name,
                "sid": room.sid,
                "created_at": room.creation_time
            }
        except Exception as e:
            logger.error(f"Error creating room: {e}")
            raise
    
    def delete_room(self, room_name: str) -> bool:
        """Delete a room"""
        try:
            self.livekit_api.room.delete_room(room_name)
            return True
        except Exception as e:
            logger.error(f"Error deleting room: {e}")
            return False
    
    async def send_data_to_room(self, room_name: str, data: Dict[str, Any], participant_identity: str = None):
        """Send data to room participants"""
        try:
            # This would use the LiveKit Data API
            # Implementation depends on specific use case
            pass
        except Exception as e:
            logger.error(f"Error sending data to room: {e}")
            raise
