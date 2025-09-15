'use client'

import { useState, useEffect } from 'react'
import { LiveKitRoom, VideoConference } from '@livekit/components-react'
import { useRouter, useSearchParams } from 'next/navigation'

interface CallInfo {
  roomName: string
  agentName: string
  callerName: string
  estimatedWaitTime: number
}

export default function CallerPage() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const roomName = searchParams.get('room') || ''
  const callerName = searchParams.get('name') || 'Caller'
  
  const [isConnected, setIsConnected] = useState(false)
  const [token, setToken] = useState('')
  const [callInfo, setCallInfo] = useState<CallInfo | null>(null)
  const [callStatus, setCallStatus] = useState<'connecting' | 'waiting' | 'connected' | 'transferring' | 'ended'>('connecting')
  const [connectionError, setConnectionError] = useState('')
  const [audioEnabled, setAudioEnabled] = useState(true)
  const [videoEnabled, setVideoEnabled] = useState(false)

  useEffect(() => {
    if (roomName) {
      initializeCall()
    } else {
      // If no room specified, redirect to home
      router.push('/')
    }
  }, [roomName, router])

  const initializeCall = async () => {
    try {
      setCallStatus('connecting')
      
      // Get caller token
      const response = await fetch('/api/caller/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          room_name: roomName,
          caller_name: callerName,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get call token')
      }

      const data = await response.json()
      setToken(data.token)
      setCallInfo(data.call_info)
      setIsConnected(true)
      setCallStatus('waiting')
    } catch (error) {
      console.error('Error initializing call:', error)
      setConnectionError('Failed to connect to the call. Please try again.')
      setCallStatus('ended')
    }
  }

  const handleConnected = () => {
    setCallStatus('connected')
  }

  const handleTransferStart = () => {
    setCallStatus('transferring')
  }

  const handleTransferComplete = () => {
    setCallStatus('connected')
  }

  const handleCallEnd = () => {
    setCallStatus('ended')
    setIsConnected(false)
    setToken('')
    
    // Redirect to home after a short delay
    setTimeout(() => {
      router.push('/')
    }, 3000)
  }

  const toggleAudio = () => {
    setAudioEnabled(!audioEnabled)
  }

  const toggleVideo = () => {
    setVideoEnabled(!videoEnabled)
  }

  const leaveCall = () => {
    handleCallEnd()
  }

  if (connectionError) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto p-6 bg-white rounded-lg shadow-lg">
          <div className="text-red-600 mb-4">
            <svg className="w-16 h-16 mx-auto" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Connection Error</h2>
          <p className="text-gray-600 mb-4">{connectionError}</p>
          <button
            onClick={() => router.push('/')}
            className="bg-blue-600 text-white py-2 px-6 rounded-md hover:bg-blue-700 transition-colors"
          >
            Return to Home
          </button>
        </div>
      </div>
    )
  }

  if (!isConnected || !token) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Connecting to call...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-100">
      <LiveKitRoom
        token={token}
        serverUrl={process.env.NEXT_PUBLIC_LIVEKIT_URL}
        connect={true}
        video={videoEnabled}
        audio={audioEnabled}
        onConnected={handleConnected}
        onDisconnected={handleCallEnd}
        className="h-screen flex flex-col"
      >
        {/* Status Header */}
        <div className={`px-6 py-4 border-b ${
          callStatus === 'transferring' ? 'bg-yellow-50 border-yellow-200' :
          callStatus === 'connected' ? 'bg-green-50 border-green-200' :
          'bg-blue-50 border-blue-200'
        }`}>
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-lg font-semibold text-gray-900">
                {callInfo?.callerName || 'Caller'}
              </h1>
              <p className="text-sm text-gray-600">
                Room: {callInfo?.roomName || roomName}
              </p>
            </div>
            <div className="flex items-center space-x-2">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
                callStatus === 'connecting' ? 'bg-blue-100 text-blue-800' :
                callStatus === 'waiting' ? 'bg-yellow-100 text-yellow-800' :
                callStatus === 'connected' ? 'bg-green-100 text-green-800' :
                callStatus === 'transferring' ? 'bg-orange-100 text-orange-800' :
                'bg-red-100 text-red-800'
              }`}>
                {callStatus === 'connecting' && 'Connecting...'}
                {callStatus === 'waiting' && 'Waiting for Agent'}
                {callStatus === 'connected' && 'Connected'}
                {callStatus === 'transferring' && 'Transferring...'}
                {callStatus === 'ended' && 'Call Ended'}
              </span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex flex-col">
          {/* Video Conference Area */}
          <div className="flex-1 relative">
            <VideoConference />
            
            {/* Status Overlay */}
            {callStatus === 'waiting' && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                  <p className="text-lg">Please wait while we connect you to an agent...</p>
                  {callInfo?.estimatedWaitTime && (
                    <p className="text-sm mt-2">
                      Estimated wait time: {callInfo.estimatedWaitTime} minutes
                    </p>
                  )}
                </div>
              </div>
            )}

            {callStatus === 'transferring' && (
              <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                <div className="text-center text-white">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-white mx-auto mb-4"></div>
                  <p className="text-lg">Transferring you to another agent...</p>
                  <p className="text-sm mt-2">Please stay on the line</p>
                </div>
              </div>
            )}
          </div>

          {/* Call Controls */}
          <div className="bg-white border-t px-6 py-4">
            <div className="flex items-center justify-center space-x-4">
              {/* Audio Toggle */}
              <button
                onClick={toggleAudio}
                className={`p-3 rounded-full transition-colors ${
                  audioEnabled
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-red-200 text-red-700 hover:bg-red-300'
                }`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  {audioEnabled ? (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                  ) : (
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  )}
                </svg>
              </button>

              {/* Video Toggle */}
              <button
                onClick={toggleVideo}
                className={`p-3 rounded-full transition-colors ${
                  videoEnabled
                    ? 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                    : 'bg-gray-400 text-gray-700 hover:bg-gray-500'
                }`}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                </svg>
              </button>

              {/* End Call */}
              <button
                onClick={leaveCall}
                className="p-4 bg-red-600 text-white rounded-full hover:bg-red-700 transition-colors"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </LiveKitRoom>
    </div>
  )
}
