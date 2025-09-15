#!/bin/bash

# LiveKit Token Generation Script
# This script generates LiveKit tokens for testing and development

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default values
API_KEY=""
API_SECRET=""
ROOM_NAME="test-room"
PARTICIPANT_NAME="test-user"
PARTICIPANT_ROLE="guest"
VALIDITY_HOURS=24
OUTPUT_FILE=""

# Help function
show_help() {
    echo -e "${BLUE}LiveKit Token Generation Script${NC}"
    echo ""
    echo "Usage: $0 [OPTIONS]"
    echo ""
    echo "Options:"
    echo "  -k, --api-key KEY        LiveKit API Key (required)"
    echo "  -s, --api-secret SECRET  LiveKit API Secret (required)"
    echo "  -r, --room-name ROOM     Room name (default: test-room)"
    echo "  -n, --name NAME          Participant name (default: test-user)"
    echo "  -o, --role ROLE          Participant role: guest, agent, admin (default: guest)"
    echo "  -v, --validity HOURS     Token validity in hours (default: 24)"
    echo "  -f, --output FILE        Output file to save token (optional)"
    echo "  -h, --help               Show this help message"
    echo ""
    echo "Examples:"
    echo "  $0 -k devkey -s devsecret -r meeting-123 -n Alice -o agent"
    echo "  $0 -k devkey -s devsecret -r support-456 -n Bob -o guest -f token.txt"
    echo ""
    echo "Environment Variables:"
    echo "  LIVEKIT_API_KEY          Default API key if not provided"
    echo "  LIVEKIT_API_SECRET       Default API secret if not provided"
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        -k|--api-key)
            API_KEY="$2"
            shift 2
            ;;
        -s|--api-secret)
            API_SECRET="$2"
            shift 2
            ;;
        -r|--room-name)
            ROOM_NAME="$2"
            shift 2
            ;;
        -n|--name)
            PARTICIPANT_NAME="$2"
            shift 2
            ;;
        -o|--role)
            PARTICIPANT_ROLE="$2"
            shift 2
            ;;
        -v|--validity)
            VALIDITY_HOURS="$2"
            shift 2
            ;;
        -f|--output)
            OUTPUT_FILE="$2"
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

# Use environment variables if not provided
if [[ -z "$API_KEY" ]]; then
    API_KEY="${LIVEKIT_API_KEY:-}"
fi

if [[ -z "$API_SECRET" ]]; then
    API_SECRET="${LIVEKIT_API_SECRET:-}"
fi

# Validate required parameters
if [[ -z "$API_KEY" ]]; then
    echo -e "${RED}Error: API key is required${NC}"
    echo "Use -k option or set LIVEKIT_API_KEY environment variable"
    exit 1
fi

if [[ -z "$API_SECRET" ]]; then
    echo -e "${RED}Error: API secret is required${NC}"
    echo "Use -s option or set LIVEKIT_API_SECRET environment variable"
    exit 1
fi

# Validate participant role
case $PARTICIPANT_ROLE in
    guest|agent|admin)
        ;;
    *)
        echo -e "${RED}Error: Invalid participant role '$PARTICIPANT_ROLE'${NC}"
        echo "Valid roles: guest, agent, admin"
        exit 1
        ;;
esac

# Validate validity hours
if ! [[ "$VALIDITY_HOURS" =~ ^[0-9]+$ ]]; then
    echo -e "${RED}Error: Validity hours must be a positive integer${NC}"
    exit 1
fi

# Calculate expiration time
EXPIRATION=$(($(date +%s) + VALIDITY_HOURS * 3600))

echo -e "${YELLOW}Generating LiveKit token...${NC}"
echo "Room Name: $ROOM_NAME"
echo "Participant Name: $PARTICIPANT_NAME"
echo "Participant Role: $PARTICIPANT_ROLE"
echo "Validity: $VALIDITY_HOURS hours"
echo "Expiration: $(date -d @$EXPIRATION)"
echo ""

# Create token grants based on role
case $PARTICIPANT_ROLE in
    guest)
        GRANTS='{"canPublish": true, "canSubscribe": true, "canPublishData": true}'
        ;;
    agent)
        GRANTS='{"canPublish": true, "canSubscribe": true, "canPublishData": true, "hidden": false}'
        ;;
    admin)
        GRANTS='{"canPublish": true, "canSubscribe": true, "canPublishData": true, "hidden": false, "recorder": true}'
        ;;
esac

# Create JWT payload
PAYLOAD=$(cat <<EOF
{
  "sub": "$PARTICIPANT_NAME",
  "iss": "$API_KEY",
  "nbf": $(date +%s),
  "exp": $EXPIRATION,
  "video": {
    "room": "$ROOM_NAME",
    "roomJoin": true,
    "canPublish": true,
    "canSubscribe": true,
    "canPublishData": true,
    "name": "$PARTICIPANT_NAME"
  }
}
EOF
)

# For guest role, we need to adjust the grants
if [[ "$PARTICIPANT_ROLE" == "guest" ]]; then
    PAYLOAD=$(cat <<EOF
{
  "sub": "$PARTICIPANT_NAME",
  "iss": "$API_KEY",
  "nbf": $(date +%s),
  "exp": $EXPIRATION,
  "video": {
    "room": "$ROOM_NAME",
    "roomJoin": true,
    "canPublish": true,
    "canSubscribe": true,
    "canPublishData": true,
    "name": "$PARTICIPANT_NAME"
  }
}
EOF
)
fi

# For agent role, add additional permissions
if [[ "$PARTICIPANT_ROLE" == "agent" ]]; then
    PAYLOAD=$(cat <<EOF
{
  "sub": "$PARTICIPANT_NAME",
  "iss": "$API_KEY",
  "nbf": $(date +%s),
  "exp": $EXPIRATION,
  "video": {
    "room": "$ROOM_NAME",
    "roomJoin": true,
    "canPublish": true,
    "canSubscribe": true,
    "canPublishData": true,
    "name": "$PARTICIPANT_NAME",
    "hidden": false
  }
}
EOF
)
fi

# For admin role, add recorder permission
if [[ "$PARTICIPANT_ROLE" == "admin" ]]; then
    PAYLOAD=$(cat <<EOF
{
  "sub": "$PARTICIPANT_NAME",
  "iss": "$API_KEY",
  "nbf": $(date +%s),
  "exp": $EXPIRATION,
  "video": {
    "room": "$ROOM_NAME",
    "roomJoin": true,
    "canPublish": true,
    "canSubscribe": true,
    "canPublishData": true,
    "name": "$PARTICIPANT_NAME",
    "hidden": false,
    "recorder": true
  }
}
EOF
)
fi

# Check if Python is available for JWT generation
if command -v python3 &> /dev/null; then
    # Use Python to generate JWT
    TOKEN=$(python3 -c "
import jwt
import json
import sys

payload = json.loads('''$PAYLOAD''')
secret = '$API_SECRET'

try:
    token = jwt.encode(payload, secret, algorithm='HS256')
    print(token)
except Exception as e:
    print(f'Error generating token: {e}', file=sys.stderr)
    sys.exit(1)
")
elif command -v node &> /dev/null; then
    # Use Node.js to generate JWT
    TOKEN=$(node -e "
const jwt = require('jsonwebtoken');
const payload = $PAYLOAD;
const secret = '$API_SECRET';

try {
    const token = jwt.sign(payload, secret, { algorithm: 'HS256' });
    console.log(token);
} catch (error) {
    console.error('Error generating token:', error.message);
    process.exit(1);
}
")
else
    echo -e "${RED}Error: Neither Python3 nor Node.js found${NC}"
    echo "Please install Python3 with PyJWT or Node.js with jsonwebtoken"
    exit 1
fi

# Check if token was generated successfully
if [[ -z "$TOKEN" ]]; then
    echo -e "${RED}Error: Failed to generate token${NC}"
    exit 1
fi

# Output token
echo -e "${GREEN}Token generated successfully!${NC}"
echo ""
echo "Token: $TOKEN"
echo ""

# Save to file if specified
if [[ -n "$OUTPUT_FILE" ]]; then
    echo "$TOKEN" > "$OUTPUT_FILE"
    echo -e "${GREEN}Token saved to: $OUTPUT_FILE${NC}"
fi

# Display token information
echo "Token Information:"
echo "  Room: $ROOM_NAME"
echo "  Participant: $PARTICIPANT_NAME"
echo "  Role: $PARTICIPANT_ROLE"
echo "  Valid Until: $(date -d @$EXPIRATION)"
echo "  API Key: $API_KEY"
echo ""

# Show usage examples
echo -e "${BLUE}Usage Examples:${NC}"
echo ""
echo "1. Use with LiveKit CLI:"
echo "   livekit-cli join --room $ROOM_NAME --token $TOKEN"
echo ""
echo "2. Use with curl:"
echo "   curl -H 'Authorization: Bearer $TOKEN' http://localhost:7880/rtc/rooms"
echo ""
echo "3. Use in frontend application:"
echo "   const token = '$TOKEN';"
echo "   const room = await connectToRoom('$ROOM_NAME', token);"
echo ""

# Test token validity
echo -e "${YELLOW}Testing token validity...${NC}"
if command -v curl &> /dev/null; then
    RESPONSE=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $TOKEN" "http://localhost:7880/rtc/rooms" 2>/dev/null || echo "000")
    
    if [[ "$RESPONSE" == "200" ]]; then
        echo -e "${GREEN}✓ Token is valid${NC}"
    elif [[ "$RESPONSE" == "000" ]]; then
        echo -e "${YELLOW}⚠ Could not test token (LiveKit server not running)${NC}"
    else
        echo -e "${RED}✗ Token validation failed (HTTP $RESPONSE)${NC}"
    fi
else
    echo -e "${YELLOW}⚠ curl not available, skipping token validation${NC}"
fi

echo ""
echo -e "${GREEN}Done!${NC}"
