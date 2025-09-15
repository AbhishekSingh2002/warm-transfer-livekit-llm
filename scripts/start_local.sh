#!/bin/bash

# Warm Transfer LiveKit LLM System - Local Development Startup Script
# This script starts all services for local development

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"

# Default values
COMPOSE_FILE="$PROJECT_ROOT/infra/docker-compose.yml"
ENV_FILE="$PROJECT_ROOT/.env"
BUILD=false
DETACHED=false
SERVICES=""

# Help function
show_help() {
    echo -e "${BLUE}Warm Transfer LiveKit LLM System - Local Development${NC}"
    echo ""
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -b, --build              Build images before starting"
    echo "  -d, --detached           Run containers in detached mode"
    echo "  -e, --env-file FILE      Environment file (default: .env)"
    echo "  -f, --compose-file FILE  Docker Compose file (default: infra/docker-compose.yml)"
    echo "  -s, --services SERVICES  Specific services to start (comma-separated)"
    echo "  -h, --help               Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0                       # Start all services"
    echo "  $0 -b                    # Build and start all services"
    echo "  $0 -d                    # Start all services in detached mode"
    echo "  $0 -s livekit,backend   # Start only LiveKit and backend"
    echo "  $0 -b -s frontend        # Build and start only frontend"
    echo ""
    echo "Services:"
    echo "  livekit      - LiveKit WebRTC server"
    echo "  backend      - FastAPI backend service"
    echo "  frontend     - Next.js frontend application"
    echo "  redis        - Redis cache service"
    echo "  postgres     - PostgreSQL database"
    echo "  nginx        - Nginx reverse proxy"
    echo "  prometheus   - Prometheus monitoring"
    echo "  grafana      - Grafana visualization"
    echo ""
    echo "Environment Variables:"
    echo "  The script will load environment variables from .env file"
    echo "  Required variables: LIVEKIT_KEYS, LLM_API_KEY"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -b|--build)
            BUILD=true
            shift
            ;;
        -d|--detached)
            DETACHED=true
            shift
            ;;
        -e|--env-file)
            ENV_FILE="$2"
            shift 2
            ;;
        -f|--compose-file)
            COMPOSE_FILE="$2"
            shift 2
            ;;
        -s|--services)
            SERVICES="$2"
            shift 2
            ;;
        -h|--help)
            show_help
            exit 0
            ;;
        *)
            echo -e "${RED}Error: Unknown option $1${NC}"
            show_help
            exit 1
            ;;
    esac
done

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    echo -e "${RED}Error: Docker is not installed${NC}"
    echo "Please install Docker from https://docker.com"
    exit 1
fi

# Check if Docker Compose is installed
if ! command -v docker-compose &> /dev/null && ! docker compose version &> /dev/null; then
    echo -e "${RED}Error: Docker Compose is not installed${NC}"
    echo "Please install Docker Compose"
    exit 1
fi

# Check if environment file exists
if [[ ! -f "$ENV_FILE" ]]; then
    echo -e "${YELLOW}Warning: Environment file $ENV_FILE not found${NC}"
    echo "Creating template .env file..."
    cat > "$ENV_FILE" << EOF
# LiveKit Configuration
LIVEKIT_KEYS=devkey:devsecret
LIVEKIT_WS_URL=ws://localhost:7880

# LLM Configuration
LLM_PROVIDER=openai
LLM_MODEL=gpt-3.5-turbo
LLM_API_KEY=your_llm_api_key_here

# Twilio Configuration (Optional)
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

# Backend Configuration
SECRET_KEY=your_secret_key_here

# Frontend Configuration
NEXT_PUBLIC_LIVEKIT_URL=ws://localhost:7880
NEXT_PUBLIC_API_URL=http://localhost:8000
NODE_ENV=development

# Database Configuration
POSTGRES_DB=warm_transfer
POSTGRES_USER=warm_transfer_user
POSTGRES_PASSWORD=warm_transfer_password

# Redis Configuration
REDIS_PASSWORD=redis_password

# External IP for TURN
EXTERNAL_IP=your_external_ip
EOF
    echo -e "${GREEN}Template .env file created at $ENV_FILE${NC}"
    echo -e "${YELLOW}Please edit the file with your actual credentials before starting services${NC}"
    echo ""
fi

# Load environment variables
set -a
source "$ENV_FILE"
set +a

# Validate required environment variables
if [[ -z "$LIVEKIT_KEYS" ]]; then
    echo -e "${RED}Error: LIVEKIT_KEYS is required${NC}"
    echo "Please set it in $ENV_FILE"
    exit 1
fi

if [[ -z "$LLM_API_KEY" ]]; then
    echo -e "${YELLOW}Warning: LLM_API_KEY is not set${NC}"
    echo "AI summarization features will not work without it"
    echo "Please set it in $ENV_FILE"
    echo ""
fi

# Change to project root
cd "$PROJECT_ROOT"

echo -e "${BLUE}Starting Warm Transfer LiveKit LLM System...${NC}"
echo ""

# Prepare Docker Compose command
if command -v docker-compose &> /dev/null; then
    COMPOSE_CMD="docker-compose"
else
    COMPOSE_CMD="docker compose"
fi

COMPOSE_CMD="$COMPOSE_CMD -f $COMPOSE_FILE"

# Build services if requested
if [[ "$BUILD" == true ]]; then
    echo -e "${YELLOW}Building Docker images...${NC}"
    if [[ -n "$SERVICES" ]]; then
        $COMPOSE_CMD build $SERVICES
    else
        $COMPOSE_CMD build
    fi
    echo ""
fi

# Start services
echo -e "${YELLOW}Starting services...${NC}"
START_CMD="$COMPOSE_CMD up"

if [[ "$DETACHED" == true ]]; then
    START_CMD="$START_CMD -d"
fi

if [[ -n "$SERVICES" ]]; then
    # Convert comma-separated services to space-separated
    SERVICES_SPACE=$(echo "$SERVICES" | tr ',' ' ')
    START_CMD="$START_CMD $SERVICES_SPACE"
fi

# Execute start command
if [[ "$DETACHED" == true ]]; then
    $START_CMD
    echo ""
    echo -e "${GREEN}Services started in detached mode${NC}"
else
    echo -e "${YELLOW}Starting services in foreground...${NC}"
    echo "Press Ctrl+C to stop all services"
    echo ""
    $START_CMD
fi

# Show service URLs if detached
if [[ "$DETACHED" == true ]]; then
    echo ""
    echo -e "${BLUE}Service URLs:${NC}"
    echo "  Frontend:     http://localhost:3000"
    echo "  Backend API:  http://localhost:8000"
    echo "  Backend Docs: http://localhost:8000/docs"
    echo "  LiveKit:      http://localhost:7880"
    echo "  Redis:        localhost:6379"
    echo "  PostgreSQL:   localhost:5432"
    echo "  Prometheus:   http://localhost:9090"
    echo "  Grafana:      http://localhost:3001 (admin/admin)"
    echo ""
    
    # Show service status
    echo -e "${BLUE}Service Status:${NC}"
    $COMPOSE_CMD ps
    echo ""
    
    echo -e "${GREEN}System started successfully!${NC}"
    echo ""
    echo "To stop the system, run:"
    echo "  $0 --stop"
    echo ""
    echo "To view logs, run:"
    echo "  $COMPOSE_CMD logs -f [service-name]"
    echo ""
    echo "To restart a service, run:"
    echo "  $COMPOSE_CMD restart [service-name]"
fi

# Function to stop services (for --stop option)
if [[ "$1" == "--stop" ]]; then
    echo -e "${YELLOW}Stopping services...${NC}"
    $COMPOSE_CMD down
    echo -e "${GREEN}Services stopped${NC}"
    exit 0
fi

# Function to show logs (for --logs option)
if [[ "$1" == "--logs" ]]; then
    SERVICE="${2:-}"
    echo -e "${YELLOW}Showing logs...${NC}"
    if [[ -n "$SERVICE" ]]; then
        $COMPOSE_CMD logs -f "$SERVICE"
    else
        $COMPOSE_CMD logs -f
    fi
    exit 0
fi

# Function to restart services (for --restart option)
if [[ "$1" == "--restart" ]]; then
    SERVICE="${2:-}"
    echo -e "${YELLOW}Restarting services...${NC}"
    if [[ -n "$SERVICE" ]]; then
        $COMPOSE_CMD restart "$SERVICE"
    else
        $COMPOSE_CMD restart
    fi
    echo -e "${GREEN}Services restarted${NC}"
    exit 0
fi

# Health check function
health_check() {
    echo -e "${YELLOW}Performing health checks...${NC}"
    
    # Check frontend
    if curl -s http://localhost:3000 > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Frontend is healthy${NC}"
    else
        echo -e "${RED}✗ Frontend is not responding${NC}"
    fi
    
    # Check backend
    if curl -s http://localhost:8000/health > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Backend is healthy${NC}"
    else
        echo -e "${RED}✗ Backend is not responding${NC}"
    fi
    
    # Check LiveKit
    if curl -s http://localhost:7880/health > /dev/null 2>&1; then
        echo -e "${GREEN}✓ LiveKit is healthy${NC}"
    else
        echo -e "${RED}✗ LiveKit is not responding${NC}"
    fi
    
    # Check Redis
    if redis-cli -h localhost -p 6379 ping > /dev/null 2>&1; then
        echo -e "${GREEN}✓ Redis is healthy${NC}"
    else
        echo -e "${RED}✗ Redis is not responding${NC}"
    fi
    
    # Check PostgreSQL
    if PGPASSWORD=warm_transfer_password psql -h localhost -U warm_transfer_user -d warm_transfer -c "SELECT 1;" > /dev/null 2>&1; then
        echo -e "${GREEN}✓ PostgreSQL is healthy${NC}"
    else
        echo -e "${RED}✗ PostgreSQL is not responding${NC}"
    fi
}

# Perform health check if detached
if [[ "$DETACHED" == true ]]; then
    echo ""
    sleep 10  # Wait for services to start
    health_check
fi

echo ""
echo -e "${GREEN}Done!${NC}"
