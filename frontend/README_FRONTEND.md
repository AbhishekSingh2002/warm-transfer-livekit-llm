# Frontend Documentation

## Overview
This is the Next.js frontend for the Warm Transfer LiveKit LLM system. It provides a modern, responsive web interface for agents and callers to participate in video calls with warm transfer capabilities.

## Features
- **Agent Workspace**: Dedicated interface for agents with call controls, transfer functionality, and AI-powered summarization
- **Caller Interface**: Simple interface for callers to join calls and wait for agents
- **Real-time Communication**: Built on LiveKit for high-quality video/audio calls
- **Warm Transfer**: Seamless transfer between agents with context preservation
- **AI Integration**: LLM-powered call summarization and analysis
- **Responsive Design**: Works on desktop and mobile devices

## Tech Stack
- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Real-time**: LiveKit SDK and Components
- **State Management**: React Hooks
- **Deployment**: Vercel-ready

## Setup

### Prerequisites
- Node.js 18.0.0 or higher
- npm or yarn
- LiveKit server URL
- Backend API URL

### Environment Variables
Create a `.env.local` file in the frontend directory:

```env
# LiveKit Configuration
NEXT_PUBLIC_LIVEKIT_URL=ws://localhost:7880

# Backend API Configuration
NEXT_PUBLIC_API_URL=http://localhost:8000

# Optional: Analytics
NEXT_PUBLIC_GA_ID=your_google_analytics_id
```

### Installation
```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Start production server
npm start
```

## Project Structure

```
frontend/
├── app/                    # Next.js App Router
│   ├── page.tsx           # Home page with role selection
│   ├── agent/             # Agent-specific pages
│   │   └── [id]/          # Dynamic agent workspace
│   │       ├── page.tsx   # Agent main interface
│   │       └── components/ # Agent components
│   │           ├── CallControls.tsx
│   │           └── TransferModal.tsx
│   └── caller/            # Caller-specific pages
│       └── page.tsx       # Caller interface
├── public/                # Static assets
├── styles/                # Global styles
├── next.config.js         # Next.js configuration
├── package.json           # Dependencies and scripts
└── README_FRONTEND.md     # This file
```

## Key Components

### Agent Workspace (`app/agent/[id]/page.tsx`)
- Video conference interface
- Call controls (transfer, end call, mute, hold)
- AI-powered call summarization
- Available agents list
- Transfer modal with reason selection

### CallControls Component
- Transfer button
- End call button
- Mute/unmute functionality
- Hold/unhold functionality
- Additional controls (record, note, settings)

### TransferModal Component
- Agent selection interface
- Transfer reason selection
- Current call summary preview
- Transfer confirmation

### Caller Interface (`app/caller/page.tsx`)
- Simplified call interface
- Connection status indicators
- Basic audio/video controls
- Transfer status notifications

## API Integration

### Backend API Routes
- `/api/token` - Generate LiveKit tokens
- `/api/transfer/initiate` - Start warm transfer
- `/api/summary/generate` - Generate call summary
- `/api/agents/available` - Get available agents

### LiveKit Integration
- Room creation and management
- Token generation
- Real-time communication
- Participant management

## Styling

### Tailwind CSS Configuration
- Custom color scheme for branding
- Responsive design utilities
- Component-specific styles
- Dark mode support (optional)

### Design System
- Primary colors: Blue (primary), Green (success), Red (danger)
- Secondary colors: Gray (neutral), Yellow (warning)
- Spacing: Consistent 4px grid
- Typography: Clean, readable fonts

## Development

### Adding New Features
1. Create new pages in the `app/` directory
2. Build reusable components
3. Use TypeScript for type safety
4. Follow accessibility guidelines
5. Test across different devices

### Code Style
- Use functional components with hooks
- Implement proper error boundaries
- Add loading states for async operations
- Use semantic HTML elements
- Follow React best practices

### Testing
```bash
# Run linting
npm run lint

# Type checking
npm run type-check

# Build verification
npm run build
```

## Deployment

### Vercel (Recommended)
1. Connect repository to Vercel
2. Configure environment variables
3. Deploy automatically on push

### Docker
```bash
# Build Docker image
docker build -t warm-transfer-frontend .

# Run container
docker run -p 3000:3000 warm-transfer-frontend
```

### Static Export
```bash
# Generate static export
npm run build && npm run export
```

## Performance Optimization

### Next.js Optimizations
- Image optimization
- Code splitting
- Static site generation where possible
- Server-side rendering for dynamic content

### LiveKit Optimizations
- Proper connection management
- Efficient video/audio settings
- Bandwidth optimization
- Connection quality monitoring

## Security

### Best Practices
- Environment variable protection
- Input validation
- XSS prevention
- CSRF protection
- Secure headers configuration

### LiveKit Security
- Token-based authentication
- Room access control
- Participant role management
- Secure WebSocket connections

## Troubleshooting

### Common Issues
- **Connection Problems**: Check LiveKit server URL and network connectivity
- **Token Issues**: Verify backend API is running and accessible
- **Build Errors**: Check TypeScript types and dependencies
- **Styling Issues**: Verify Tailwind CSS configuration

### Debug Tools
- Next.js dev tools
- React Developer Tools
- LiveKit debugging logs
- Browser network tab for API calls

## Browser Support
- Chrome 90+
- Firefox 88+
- Safari 14+
- Edge 90+

## Contributing
1. Follow the established code style
2. Write tests for new features
3. Update documentation
4. Use semantic commits
5. Test across different browsers
