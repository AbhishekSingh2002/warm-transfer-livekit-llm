import { NextRequest, NextResponse } from 'next/server'

export async function POST(request: NextRequest) {
  try {
    const { room_name, participant_name, is_agent = false } = await request.json()

    if (!room_name || !participant_name) {
      return NextResponse.json(
        { error: 'Room name and participant name are required' },
        { status: 400 }
      )
    }

    // In a real implementation, you would:
    // 1. Validate the participant_name and room_name
    // 2. Check if the user is authorized to join this room
    // 3. Generate a proper LiveKit token using your API key and secret
    // 4. Set appropriate permissions based on whether they're an agent or caller

    // For demo purposes, we'll create a mock token
    // In production, replace this with actual LiveKit token generation
    const mockToken = `mock_token_${room_name}_${participant_name}_${Date.now()}`

    // Set appropriate grants based on user type
    const grants = {
      room: room_name,
      roomJoin: true,
      canPublish: true,
      canSubscribe: true,
      canPublishData: true,
      hidden: is_agent, // Agents can be hidden from the caller's view
    }

    // In production, you would use the LiveKit SDK to create a real token:
    /*
    const token = new AccessToken(
      process.env.LIVEKIT_API_KEY,
      process.env.LIVEKIT_API_SECRET,
      {
        identity: participant_name,
        ttl: '24h',
      }
    )

    token.addGrant(grants)
    const jwtToken = await token.toJwt()
    */

    return NextResponse.json({
      token: mockToken,
      grants,
      room_name,
      participant_name,
      is_agent,
    })
  } catch (error) {
    console.error('Error generating token:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function GET() {
  return NextResponse.json({
    message: 'Token endpoint is available. Use POST to generate tokens.',
  })
}
