# Warm Transfer LiveKit LLM System

## Overview

The Warm Transfer LiveKit LLM System is a comprehensive solution for implementing warm transfers in call centers using WebRTC technology, LiveKit for real-time communication, and LLM integration for intelligent call summarization and context preservation.

## Architecture

### System Components

1. **Backend API** (FastAPI)
   - LiveKit integration for room and participant management
   - LLM integration for call summarization
   - Twilio integration for SIP/PSTN connectivity
   - RESTful API endpoints for all operations

2. **Frontend** (Next.js + React)
   - Agent workspace with call controls
   - Caller interface for joining calls
   - Real-time video/audio communication
   - Transfer modal with AI-powered context

3. **LiveKit Server**
   - WebRTC media server
   - Room management
   - Participant authentication
   - TURN/STUN for NAT traversal

4. **Infrastructure**
   - Docker containerization
   - Kubernetes deployment
   - Monitoring with Prometheus/Grafana
   - Load balancing with Nginx

### Data Flow

```
Caller → Frontend → LiveKit ←→ Agent
                ↓
            Backend API
                ↓
            LLM Service
                ↓
            Call Summary
```

## Features

### Core Features
- **Real-time Video/Audio Calls**: High-quality WebRTC communication
- **Warm Transfer**: Seamless transfer between agents with context preservation
- **AI-Powered Summarization**: Automatic call summary generation using LLM
- **Multi-Agent Support**: Coordinate transfers between multiple agents
- **PSTN Integration**: Connect external callers via Twilio
- **Scalable Architecture**: Deploy on-premise or cloud

### Advanced Features
- **Sentiment Analysis**: Analyze caller sentiment during calls
- **Call Recording**: Optional call recording for quality assurance
- **Analytics Dashboard**: Monitor call metrics and agent performance
- **Custom Workflows**: Configure transfer rules and routing
- **Multi-Language Support**: Support for different languages and regions

## Quick Start

### Prerequisites
- Docker and Docker Compose
- Node.js 18+ (for development)
- Python 3.11+ (for development)
- LiveKit API credentials
- LLM API key (OpenAI, OpenRouter, or Groq)

### Local Development

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/warm-transfer-livekit-llm.git
   cd warm-transfer-livekit-llm
   ```

2. **Set up environment variables**
   ```bash
   cp .env.example .env
   # Edit .env with your credentials
   ```

3. **Start the development environment**
   ```bash
   ./scripts/start_local.sh
   ```

4. **Access the applications**
   - Frontend: http://localhost:3000
   - Backend API: http://localhost:8000
   - LiveKit: http://localhost:7880

### Production Deployment

#### Using Docker Compose
```bash
docker-compose up -d
```

#### Using Kubernetes
```bash
kubectl apply -f infra/k8s/namespace.yaml
kubectl apply -f infra/k8s/configmap.yaml
kubectl apply -f infra/k8s/secrets.yaml
kubectl apply -f infra/k8s/
```

## Configuration

### Environment Variables

#### Backend (.env)
```env
# LiveKit Configuration
LIVEKIT_API_KEY=your_api_key
LIVEKIT_API_SECRET=your_api_secret
LIVEKIT_WS_URL=ws://localhost:7880

# LLM Configuration
LLM_PROVIDER=openai
LLM_MODEL=gpt-3.5-turbo
LLM_API_KEY=your_llm_api_key

# Twilio Configuration (Optional)
TWILIO_ACCOUNT_SID=your_twilio_sid
TWILIO_AUTH_TOKEN=your_twilio_token
TWILIO_PHONE_NUMBER=+1234567890

# Application Configuration
SECRET_KEY=your_secret_key
```

#### Frontend (.env.local)
```env
NEXT_PUBLIC_LIVEKIT_URL=ws://localhost:7880
NEXT_PUBLIC_API_URL=http://localhost:8000
```

### LiveKit Configuration

1. **Generate API Key and Secret**
   ```bash
   docker run --rm livekit/livekit-server generate-keys
   ```

2. **Configure TURN/STUN**
   - Use public STUN servers for development
   - Deploy TURN server for production NAT traversal

### LLM Configuration

Supported providers:
- **OpenAI**: GPT-3.5, GPT-4
- **OpenRouter**: Various models
- **Groq**: Fast inference

## API Documentation

### Authentication
All API endpoints require Bearer token authentication. Tokens are generated using the `/api/token` endpoint.

### Endpoints

#### Token Generation
```http
POST /api/token
Content-Type: application/json

{
  "room_name": "room-123",
  "participant_name": "John Doe",
  "participant_role": "agent"
}
```

#### Transfer Initiation
```http
POST /api/transfer/initiate
Content-Type: application/json
Authorization: Bearer <token>

{
  "source_room": "room-123",
  "target_agent_id": "agent-456",
  "transfer_reason": "Technical support required",
  "include_summary": true
}
```

#### Call Summary Generation
```http
POST /api/summary/generate
Content-Type: application/json
Authorization: Bearer <token>

{
  "room_name": "room-123",
  "call_duration": 300,
  "conversation_text": "Call transcript here..."
}
```

#### Room Participants
```http
GET /api/rooms/{room_name}/participants
Authorization: Bearer <token>
```

## Development

### Backend Development
```bash
cd backend
pip install -r requirements.txt
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### Frontend Development
```bash
cd frontend
npm install
npm run dev
```

### Testing
```bash
# Backend tests
cd backend
pytest

# Frontend tests
cd frontend
npm run test
```

## Monitoring

### Prometheus Metrics
- API response times
- LiveKit room/participant counts
- Transfer success rates
- Error rates

### Grafana Dashboards
- System health overview
- Call metrics dashboard
- Performance monitoring
- Error tracking

## Security

### Best Practices
- Use HTTPS in production
- Implement proper authentication
- Validate all inputs
- Use environment variables for secrets
- Regular security updates

### Network Security
- Firewall configuration
- VPN access for internal services
- Rate limiting
- DDoS protection

## Troubleshooting

### Common Issues

#### Connection Problems
- Check LiveKit server status
- Verify WebSocket connectivity
- Ensure proper port forwarding

#### Audio/Video Issues
- Check browser permissions
- Verify TURN/STUN configuration
- Test with different browsers

#### Transfer Failures
- Verify agent availability
- Check room permissions
- Review transfer logs

### Debug Tools
- LiveKit debugging logs
- Browser developer tools
- API request/response logging
- Network connectivity tests

## Performance Optimization

### Backend
- Database connection pooling
- Caching with Redis
- Async processing for LLM calls
- Load balancing

### Frontend
- Code splitting
- Image optimization
- Lazy loading
- Service worker caching

### LiveKit
- Proper server sizing
- Network optimization
- TURN server deployment
- Quality of Service settings

## Deployment

### Cloud Providers
- **AWS**: EKS, RDS, ElastiCache
- **GCP**: GKE, Cloud SQL, Memorystore
- **Azure**: AKS, Database for PostgreSQL, Cache for Redis

### On-Premise
- Kubernetes cluster
- Load balancers
- Monitoring stack
- Backup solutions

## Support

### Documentation
- [Backend API Documentation](../backend/README_BACKEND.md)
- [Frontend Documentation](../frontend/README_FRONTEND.md)
- [Warm Transfer Flow](WARM_TRANSFER_FLOW.md)
- [Demo Script](DEMO_SCRIPT.md)

### Community
- GitHub Issues
- Discussion forums
- Email support
- Live chat

### Contributing
1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

This project is licensed under the MIT License - see the [LICENSE](../LICENSE) file for details.

## Changelog

### v1.0.0
- Initial release
- Basic warm transfer functionality
- LiveKit integration
- LLM summarization
- Web UI for agents and callers

### Roadmap
- [ ] Advanced analytics dashboard
- [ ] Call recording and playback
- [ ] Multi-language support
- [ ] Mobile apps
- [ ] CRM integration
- [ ] Advanced AI features
