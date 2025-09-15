'use client'

import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { LiveKitRoom, VideoConference } from '@livekit/components-react'
import { CallControls } from './components/CallControls'
import { TransferModal } from './components/TransferModal'

interface Agent {
  id: string
  name: string
  status: 'available' | 'busy' | 'offline'
  expertise: string[]
}

export default function AgentPage() {
  const params = useParams()
  const agentId = params.id as string
  
  const [isConnected, setIsConnected] = useState(false)
  const [token, setToken] = useState('')
  const [roomName, setRoomName] = useState('')
  const [showTransferModal, setShowTransferModal] = useState(false)
  const [availableAgents, setAvailableAgents] = useState<Agent[]>([])
  const [callSummary, setCallSummary] = useState('')
  const [isSpeaking, setIsSpeaking] = useState(false)

  useEffect(() => {
    // Initialize agent connection
    initializeAgent()
    fetchAvailableAgents()
  }, [agentId])

  const initializeAgent = async () => {
    try {
      // Get agent room and token
      const response = await fetch('/api/agent/initialize', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          agent_id: agentId,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to initialize agent')
      }

      const data = await response.json()
      setToken(data.token)
      setRoomName(data.room_name)
      setIsConnected(true)
    } catch (error) {
      console.error('Error initializing agent:', error)
    }
  }

  const fetchAvailableAgents = async () => {
    try {
      const response = await fetch('/api/agents/available')
      if (response.ok) {
        const agents = await response.json()
        setAvailableAgents(agents.filter((agent: Agent) => agent.id !== agentId))
      }
    } catch (error) {
      console.error('Error fetching available agents:', error)
    }
  }

  const handleTransfer = async (targetAgentId: string, reason: string) => {
    try {
      const response = await fetch('/api/transfer/initiate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          source_agent: agentId,
          target_agent: targetAgentId,
          room_name: roomName,
          transfer_reason: reason,
          conversation_summary: callSummary,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to initiate transfer')
      }

      const data = await response.json()
      
      // Join transfer room
      setToken(data.source_token)
      setRoomName(data.transfer_room)
      setShowTransferModal(false)
      
      // Show success message
      alert('Transfer initiated successfully!')
    } catch (error) {
      console.error('Error initiating transfer:', error)
      alert('Failed to initiate transfer')
    }
  }

  const handleGenerateSummary = async () => {
    try {
      const response = await fetch('/api/summary/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          room_name: roomName,
          agent_id: agentId,
        }),
      })

      if (!response.ok) {
        throw new Error('Failed to generate summary')
      }

      const data = await response.json()
      setCallSummary(data.summary)
    } catch (error) {
      console.error('Error generating summary:', error)
    }
  }

  const handleSpeakSummary = () => {
    if ('speechSynthesis' in window && callSummary) {
      const utterance = new SpeechSynthesisUtterance(callSummary)
      utterance.onstart = () => setIsSpeaking(true)
      utterance.onend = () => setIsSpeaking(false)
      speechSynthesis.speak(utterance)
    }
  }

  if (!isConnected || !token) {
    return (
      <div className="min-h-screen bg-gray-100 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Initializing agent workspace...</p>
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
        video={true}
        audio={true}
        className="h-screen flex flex-col"
      >
        {/* Header */}
        <div className="bg-white shadow-sm border-b px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Agent Workspace - {agentId}
              </h1>
              <p className="text-sm text-gray-600">Room: {roomName}</p>
            </div>
            <div className="flex items-center space-x-2">
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                Online
              </span>
            </div>
          </div>
        </div>

        {/* Main Content */}
        <div className="flex-1 flex">
          {/* Video Conference */}
          <div className="flex-1">
            <VideoConference />
          </div>

          {/* Side Panel */}
          <div className="w-80 bg-white border-l p-4 overflow-y-auto">
            <div className="space-y-6">
              {/* Call Controls */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Call Controls</h3>
                <CallControls
                  onTransfer={() => setShowTransferModal(true)}
                  onEndCall={() => {
                    setIsConnected(false)
                    setToken('')
                  }}
                />
              </div>

              {/* Call Summary */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Call Summary</h3>
                <div className="space-y-3">
                  <button
                    onClick={handleGenerateSummary}
                    className="w-full bg-blue-600 text-white py-2 px-4 rounded-md hover:bg-blue-700 transition-colors text-sm"
                  >
                    Generate Summary
                  </button>
                  
                  {callSummary && (
                    <div className="bg-gray-50 rounded-md p-3">
                      <p className="text-sm text-gray-700 mb-2">{callSummary}</p>
                      <button
                        onClick={handleSpeakSummary}
                        disabled={isSpeaking}
                        className="text-blue-600 hover:text-blue-800 text-sm disabled:text-gray-400"
                      >
                        {isSpeaking ? 'Speaking...' : '🔊 Speak Summary'}
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* Available Agents */}
              <div>
                <h3 className="text-lg font-medium text-gray-900 mb-3">Available Agents</h3>
                <div className="space-y-2">
                  {availableAgents.map((agent) => (
                    <div
                      key={agent.id}
                      className="flex items-center justify-between p-2 bg-gray-50 rounded-md"
                    >
                      <div>
                        <p className="text-sm font-medium text-gray-900">{agent.name}</p>
                        <p className="text-xs text-gray-600">
                          {agent.expertise.join(', ')}
                        </p>
                      </div>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        agent.status === 'available' ? 'bg-green-100 text-green-800' :
                        agent.status === 'busy' ? 'bg-yellow-100 text-yellow-800' :
                        'bg-red-100 text-red-800'
                      }`}>
                        {agent.status}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </LiveKitRoom>

      {/* Transfer Modal */}
      {showTransferModal && (
        <TransferModal
          availableAgents={availableAgents}
          onClose={() => setShowTransferModal(false)}
          onTransfer={handleTransfer}
          currentSummary={callSummary}
        />
      )}
    </div>
  )
}
