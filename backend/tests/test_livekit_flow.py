import pytest
import asyncio
from unittest.mock import Mock, patch, AsyncMock
from fastapi.testclient import TestClient
from app.main import app
from app.schemas import TokenRequest, TransferRequest, SummaryRequest
from app.livekit_client import LiveKitClient
from app.llm import LLMService

client = TestClient(app)

class TestLiveKitFlow:
    
    @pytest.fixture
    def mock_livekit_client(self):
        with patch('app.main.livekit_client') as mock:
            mock.create_token.return_value = "mock_token_123"
            mock.get_participants.return_value = []
            yield mock
    
    @pytest.fixture
    def mock_llm_service(self):
        with patch('app.main.llm_service') as mock:
            mock.generate_summary = AsyncMock(return_value="Mock summary")
            yield mock
    
    def test_root_endpoint(self):
        """Test the root endpoint"""
        response = client.get("/")
        assert response.status_code == 200
        assert response.json()["message"] == "Warm Transfer LiveKit LLM API"
    
    def test_generate_token_success(self, mock_livekit_client):
        """Test successful token generation"""
        request_data = {
            "room_name": "test_room",
            "participant_name": "test_user",
            "is_agent": True
        }
        
        response = client.post("/token", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["token"] == "mock_token_123"
        assert data["room_name"] == "test_room"
        mock_livekit_client.create_token.assert_called_once_with(
            room_name="test_room",
            participant_name="test_user",
            is_agent=True
        )
    
    def test_generate_token_invalid_data(self):
        """Test token generation with invalid data"""
        request_data = {
            "room_name": "",  # Empty room name
            "participant_name": "test_user"
        }
        
        response = client.post("/token", json=request_data)
        assert response.status_code == 422  # Validation error
    
    @pytest.mark.asyncio
    async def test_initiate_transfer_success(self, mock_livekit_client):
        """Test successful transfer initiation"""
        mock_livekit_client.create_token.side_effect = [
            "source_token_123",
            "target_token_456"
        ]
        
        request_data = {
            "source_agent": "agent_1",
            "target_agent": "agent_2",
            "transfer_reason": "Technical support needed"
        }
        
        response = client.post("/transfer", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert "transfer_room" in data
        assert data["source_token"] == "source_token_123"
        assert data["target_token"] == "target_token_456"
        assert data["status"] == "initiated"
    
    def test_get_room_participants(self, mock_livekit_client):
        """Test getting room participants"""
        mock_livekit_client.get_participants.return_value = [
            {"identity": "user1", "name": "User 1", "role": "agent"},
            {"identity": "user2", "name": "User 2", "role": "caller"}
        ]
        
        response = client.get("/rooms/test_room/participants")
        assert response.status_code == 200
        
        data = response.json()
        assert data["room_name"] == "test_room"
        assert len(data["participants"]) == 2
        mock_livekit_client.get_participants.assert_called_once_with("test_room")
    
    @pytest.mark.asyncio
    async def test_generate_summary_success(self, mock_llm_service):
        """Test successful summary generation"""
        request_data = {
            "conversation": "Hello, I need help with my account.",
            "context": {"caller_id": "12345"}
        }
        
        response = client.post("/summary", json=request_data)
        assert response.status_code == 200
        
        data = response.json()
        assert data["summary"] == "Mock summary"
        mock_llm_service.generate_summary.assert_called_once_with(
            conversation="Hello, I need help with my account.",
            context={"caller_id": "12345"}
        )
    
    def test_generate_summary_invalid_data(self):
        """Test summary generation with invalid data"""
        request_data = {
            "conversation": "",  # Empty conversation
            "context": {}
        }
        
        response = client.post("/summary", json=request_data)
        assert response.status_code == 422  # Validation error

class TestLiveKitClient:
    
    @pytest.fixture
    def client(self):
        with patch.dict('os.environ', {
            'LIVEKIT_API_KEY': 'test_key',
            'LIVEKIT_API_SECRET': 'test_secret',
            'LIVEKIT_WS_URL': 'ws://localhost:7880'
        }):
            return LiveKitClient()
    
    def test_client_initialization(self):
        """Test LiveKit client initialization"""
        with patch.dict('os.environ', {
            'LIVEKIT_API_KEY': 'test_key',
            'LIVEKIT_API_SECRET': 'test_secret',
            'LIVEKIT_WS_URL': 'ws://localhost:7880'
        }):
            client = LiveKitClient()
            assert client.api_key == 'test_key'
            assert client.api_secret == 'test_secret'
            assert client.ws_url == 'ws://localhost:7880'
    
    def test_client_initialization_missing_credentials(self):
        """Test LiveKit client initialization with missing credentials"""
        with patch.dict('os.environ', {}, clear=True):
            with pytest.raises(ValueError, match="LiveKit credentials not configured"):
                LiveKitClient()
    
    @patch('app.livekit_client.api.AccessToken')
    def test_create_token(self, mock_access_token, client):
        """Test token creation"""
        mock_token = Mock()
        mock_token.to_jwt.return_value = "test_token"
        mock_access_token.return_value = mock_token
        
        token = client.create_token(
            room_name="test_room",
            participant_name="test_user",
            is_agent=True
        )
        
        assert token == "test_token"
        mock_access_token.assert_called_once()

class TestLLMService:
    
    @pytest.fixture
    def service(self):
        with patch.dict('os.environ', {
            'LLM_PROVIDER': 'openai',
            'LLM_MODEL': 'gpt-3.5-turbo',
            'LLM_API_KEY': 'test_api_key'
        }):
            return LLMService()
    
    def test_service_initialization(self):
        """Test LLM service initialization"""
        with patch.dict('os.environ', {
            'LLM_PROVIDER': 'openai',
            'LLM_MODEL': 'gpt-3.5-turbo',
            'LLM_API_KEY': 'test_api_key'
        }):
            service = LLMService()
            assert service.provider == 'openai'
            assert service.model == 'gpt-3.5-turbo'
            assert service.api_key == 'test_api_key'
    
    def test_service_initialization_missing_api_key(self):
        """Test LLM service initialization with missing API key"""
        with patch.dict('os.environ', {}, clear=True):
            with pytest.raises(ValueError, match="LLM API key not configured"):
                LLMService()
    
    @pytest.mark.asyncio
    async def test_generate_summary(self, service):
        """Test summary generation"""
        with patch.object(service.client, 'chat') as mock_chat:
            mock_completion = Mock()
            mock_completion.choices = [Mock()]
            mock_completion.choices[0].message.content = "Test summary"
            mock_chat.completions.create = AsyncMock(return_value=mock_completion)
            
            summary = await service.generate_summary(
                conversation="Test conversation",
                context={"test": "context"}
            )
            
            assert summary == "Test summary"
            mock_chat.completions.create.assert_called_once()

if __name__ == "__main__":
    pytest.main([__file__])
