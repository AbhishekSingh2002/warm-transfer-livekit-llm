from twilio.rest import Client
from twilio.base.exceptions import TwilioRestException
import os
import logging
from typing import Optional, Dict, Any

logger = logging.getLogger(__name__)

class TwilioAdapter:
    def __init__(self):
        self.account_sid = os.getenv("TWILIO_ACCOUNT_SID")
        self.auth_token = os.getenv("TWILIO_AUTH_TOKEN")
        self.twilio_number = os.getenv("TWILIO_PHONE_NUMBER")
        
        if not all([self.account_sid, self.auth_token, self.twilio_number]):
            logger.warning("Twilio credentials not fully configured - Twilio features will be disabled")
            self.client = None
        else:
            self.client = Client(self.account_sid, self.auth_token)
    
    def make_call(self, to_number: str, from_number: str = None, url: str = None) -> Dict[str, Any]:
        """Make an outbound call using Twilio"""
        if not self.client:
            raise ValueError("Twilio client not initialized - check credentials")
        
        try:
            call = self.client.calls.create(
                to=to_number,
                from_=from_number or self.twilio_number,
                url=url or "http://demo.twilio.com/docs/voice.xml"  # Default TwiML
            )
            
            return {
                "call_sid": call.sid,
                "status": call.status,
                "to": call.to,
                "from": call.from_,
                "direction": call.direction
            }
        except TwilioRestException as e:
            logger.error(f"Twilio call error: {e}")
            raise
    
    def send_sms(self, to_number: str, message: str, from_number: str = None) -> Dict[str, Any]:
        """Send SMS using Twilio"""
        if not self.client:
            raise ValueError("Twilio client not initialized - check credentials")
        
        try:
            message = self.client.messages.create(
                body=message,
                to=to_number,
                from_=from_number or self.twilio_number
            )
            
            return {
                "message_sid": message.sid,
                "status": message.status,
                "to": message.to,
                "from": message.from_,
                "body": message.body
            }
        except TwilioRestException as e:
            logger.error(f"Twilio SMS error: {e}")
            raise
    
    def initiate_refer(self, call_sid: str, sip_url: str, refer_reason: str = "Warm transfer") -> Dict[str, Any]:
        """Initiate a SIP REFER for warm transfer"""
        if not self.client:
            raise ValueError("Twilio client not initialized - check credentials")
        
        try:
            # This is a simplified implementation
            # In practice, you'd need to use Twilio's SIP REFER functionality
            # or use Twilio's call redirection capabilities
            
            call = self.client.calls(call_sid).update(
                method='POST',
                url=sip_url
            )
            
            return {
                "call_sid": call.sid,
                "status": call.status,
                "refer_to": sip_url,
                "reason": refer_reason
            }
        except TwilioRestException as e:
            logger.error(f"Twilio REFER error: {e}")
            raise
    
    def get_call_status(self, call_sid: str) -> Dict[str, Any]:
        """Get status of a call"""
        if not self.client:
            raise ValueError("Twilio client not initialized - check credentials")
        
        try:
            call = self.client.calls(call_sid).fetch()
            
            return {
                "call_sid": call.sid,
                "status": call.status,
                "duration": call.duration,
                "start_time": call.start_time,
                "end_time": call.end_time,
                "to": call.to,
                "from": call.from_,
                "direction": call.direction
            }
        except TwilioRestException as e:
            logger.error(f"Twilio call status error: {e}")
            raise
    
    def create_conference(self, friendly_name: str, participant_numbers: list) -> Dict[str, Any]:
        """Create a conference call with multiple participants"""
        if not self.client:
            raise ValueError("Twilio client not initialized - check credentials")
        
        try:
            # Create conference room
            conference = self.client.conferences.create(
                friendly_name=friendly_name,
                status_callback="http://your-callback-url.com/conference-status"
            )
            
            # Add participants to conference
            participants = []
            for number in participant_numbers:
                participant = self.client.conferences(conference.sid).participants.create(
                    from_=self.twilio_number,
                    to=number,
                    early_media=True,
                    end_conference_on_exit=True
                )
                participants.append({
                    "call_sid": participant.call_sid,
                    "status": participant.status,
                    "number": number
                })
            
            return {
                "conference_sid": conference.sid,
                "friendly_name": conference.friendly_name,
                "status": conference.status,
                "participants": participants
            }
        except TwilioRestException as e:
            logger.error(f"Twilio conference error: {e}")
            raise
    
    def is_available(self) -> bool:
        """Check if Twilio adapter is available"""
        return self.client is not None
