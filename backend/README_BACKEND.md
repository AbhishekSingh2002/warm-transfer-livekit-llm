# Backend API Documentation

## Overview
This is the FastAPI backend for the Warm Transfer LiveKit LLM system. It provides REST APIs for managing LiveKit rooms, generating tokens, handling transfers, and integrating with LLM services.

## Features
- LiveKit room and token management
- Warm transfer coordination between agents
- LLM-powered call summarization
- Optional Twilio integration for SIP calls
- Authentication and authorization
- Health monitoring

## Setup

### Prerequisites
- Python 3.11+
- LiveKit server (self-hosted or cloud)
- LLM provider API key (OpenAI, OpenRouter, or Groq)

### Environment Variables
Create a `.env` file in the backend directory:

```env
# LiveKit Configuration
LIVEKIT_API_KEY=your_livekit_api_key
LIVEKIT_API_SECRET=your_livekit_api_secret
LIVEKIT_WS_URL=ws://localhost:7880

# LLM Configuration
LLM_PROVIDER=openai  # openai, openrouter, or groq
LLM_MODEL=gpt-3.5-turbo
LLM_API_KEY=your_llm_api_key
LLM_BASE_URL=  # Optional: for custom endpoints

# Optional: Twilio Configuration
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890

# Application Configuration
SECRET_KEY=your_secret_key
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=30
```

### Installation
```bash
# Install dependencies
pip install -r requirements.txt

# Run the application
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Docker
```bash
# Build the image
docker build -t warm-transfer-backend .

# Run the container
docker run -p 8000:8000 --env-file .env warm-transfer-backend
```

## API Endpoints

### Authentication & Token Management
- `POST /token` - Generate LiveKit access token
- `GET /health` - Health check endpoint

### Room Management
- `GET /rooms/{room_name}/participants` - Get room participants

### Transfer Operations
- `POST /transfer` - Initiate warm transfer
- `POST /summary` - Generate call summary

### LLM Services
- `POST /summary` - Generate conversation summary
- `POST /analyze-sentiment` - Analyze conversation sentiment

## Testing
```bash
# Run tests
pytest

# Run with coverage
pytest --cov=app

# Run specific test file
pytest tests/test_livekit_flow.py
```

## Architecture

### Core Components
- `main.py` - FastAPI application and route definitions
- `livekit_client.py` - LiveKit SDK wrapper for room/token management
- `llm.py` - LLM integration for summarization and analysis
- `twilio_adapter.py` - Optional Twilio integration for SIP calls
- `schemas.py` - Pydantic models for request/response validation

### Service Dependencies
- **LiveKit Server**: Real-time communication platform
- **LLM Provider**: OpenAI, OpenRouter, or Groq for AI services
- **Twilio**: Optional for PSTN/SIP integration

## Security
- JWT-based authentication
- CORS configuration
- Input validation with Pydantic
- Environment variable management

## Monitoring
- Health check endpoints
- Structured logging
- Prometheus metrics (optional)

## Development

### Adding New Endpoints
1. Define request/response models in `schemas.py`
2. Add endpoint logic in `main.py`
3. Write tests in `tests/`
4. Update documentation

### Code Style
- Follow PEP 8
- Use type hints
- Write docstrings
- Include error handling

## Deployment
- Docker containerization
- Environment-based configuration
- Health checks for orchestration
- Scalable architecture design

## Troubleshooting
- Check environment variables
- Verify LiveKit server connectivity
- Validate LLM API credentials
- Review logs for detailed error information
