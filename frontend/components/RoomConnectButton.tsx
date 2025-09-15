'use client'

import React, { useState } from 'react'

interface RoomConnectButtonProps {
  roomName: string
  participantName: string
  isAgent: boolean
  onConnect: (token: string) => void
  disabled?: boolean
}

export function RoomConnectButton({
  roomName,
  participantName,
  isAgent,
  onConnect,
  disabled = false,
}: RoomConnectButtonProps) {
  const [isConnecting, setIsConnecting] = useState(false)
  const [error, setError] = useState('')

  const handleConnect = async () => {
    if (!roomName.trim() || !participantName.trim()) {
      setError('Room name and participant name are required')
      return
    }

    setIsConnecting(true)
    setError('')

    try {
      const response = await fetch('/api/token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          room_name: roomName,
          participant_name: participantName,
          is_agent: isAgent,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to get token')
      }

      const data = await response.json()
      onConnect(data.token)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to connect')
    } finally {
      setIsConnecting(false)
    }
  }

  return (
    <div className="space-y-4">
      <button
        onClick={handleConnect}
        disabled={disabled || isConnecting}
        className={`w-full py-3 px-6 rounded-xl font-semibold transition-all duration-300 transform hover:scale-102 shadow-lg relative overflow-hidden group ${
          disabled || isConnecting
            ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
            : isAgent
            ? 'bg-gradient-to-r from-purple-600 to-blue-600 text-white hover:from-purple-700 hover:to-blue-700'
            : 'bg-gradient-to-r from-green-600 to-teal-600 text-white hover:from-green-700 hover:to-teal-700'
        }`}
      >
        {/* Animated background effect */}
        <div className="absolute inset-0 bg-gradient-to-r from-white/0 via-white/20 to-white/0 transform -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        
        {/* Button content */}
        <div className="relative flex items-center justify-center space-x-3">
          {isConnecting ? (
            <>
              <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <div className="w-5 h-5 flex items-center justify-center">
                {isAgent ? (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656-.126-1.283-.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                  </svg>
                )}
              </div>
              <span>{isAgent ? 'Join as Agent' : 'Join as Caller'}</span>
            </>
          )}
        </div>
      </button>
      
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center space-x-3">
          <div className="w-4 h-4 bg-red-100 rounded-full flex items-center justify-center flex-shrink-0">
            <svg className="w-2.5 h-2.5 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <p className="text-red-700 text-xs font-medium">{error}</p>
        </div>
      )}
      
      {/* Connection status indicator */}
      <div className="flex items-center justify-center space-x-2 text-sm text-gray-600">
        <div className={`w-2 h-2 rounded-full ${
          disabled || isConnecting ? 'bg-yellow-500 animate-pulse' : 'bg-green-500'
        }`}></div>
        <span>
          {disabled ? 'Please fill in all fields' : 
           isConnecting ? 'Establishing connection...' : 
           'Ready to connect'}
        </span>
      </div>
    </div>
  )
}
