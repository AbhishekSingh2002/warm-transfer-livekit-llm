'use client'

import { useState } from 'react'

interface Agent {
  id: string
  name: string
  status: 'available' | 'busy' | 'offline'
  expertise: string[]
}

interface TransferModalProps {
  availableAgents: Agent[]
  onClose: () => void
  onTransfer: (targetAgentId: string, reason: string) => void
  currentSummary: string
}

export function TransferModal({
  availableAgents,
  onClose,
  onTransfer,
  currentSummary,
}: TransferModalProps) {
  const [selectedAgent, setSelectedAgent] = useState<string>('')
  const [transferReason, setTransferReason] = useState('')
  const [customReason, setCustomReason] = useState('')
  const [includeSummary, setIncludeSummary] = useState(true)
  const [isTransferring, setIsTransferring] = useState(false)

  const predefinedReasons = [
    'Technical support required',
    'Billing inquiry',
    'Sales consultation needed',
    'Supervisor assistance requested',
    'Language barrier',
    'Customer escalation',
    'Specialized expertise needed',
    'Other'
  ]

  const availableAgentsList = availableAgents.filter(agent => agent.status === 'available')

  const handleTransfer = async () => {
    if (!selectedAgent) {
      alert('Please select an agent to transfer to')
      return
    }

    const reason = transferReason === 'Other' ? customReason : transferReason
    if (!reason.trim()) {
      alert('Please provide a transfer reason')
      return
    }

    setIsTransferring(true)
    try {
      await onTransfer(selectedAgent, reason)
    } catch (error) {
      console.error('Transfer failed:', error)
      alert('Transfer failed. Please try again.')
    } finally {
      setIsTransferring(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full mx-4 max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-semibold text-gray-900">Initiate Warm Transfer</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="px-6 py-4 space-y-6">
          {/* Agent Selection */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Select Agent to Transfer To
            </label>
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {availableAgentsList.length === 0 ? (
                <p className="text-sm text-gray-500 text-center py-4">
                  No available agents at the moment
                </p>
              ) : (
                availableAgentsList.map((agent) => (
                  <label
                    key={agent.id}
                    className="flex items-center p-3 border border-gray-200 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors"
                  >
                    <input
                      type="radio"
                      name="agent"
                      value={agent.id}
                      checked={selectedAgent === agent.id}
                      onChange={(e) => setSelectedAgent(e.target.value)}
                      className="mr-3"
                    />
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <span className="font-medium text-gray-900">{agent.name}</span>
                        <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                          Available
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mt-1">
                        Expertise: {agent.expertise.join(', ')}
                      </p>
                    </div>
                  </label>
                ))
              )}
            </div>
          </div>

          {/* Transfer Reason */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-3">
              Transfer Reason
            </label>
            <div className="grid grid-cols-2 gap-2 mb-3">
              {predefinedReasons.map((reason) => (
                <label
                  key={reason}
                  className="flex items-center p-2 border border-gray-200 rounded cursor-pointer hover:bg-gray-50 transition-colors"
                >
                  <input
                    type="radio"
                    name="reason"
                    value={reason}
                    checked={transferReason === reason}
                    onChange={(e) => setTransferReason(e.target.value)}
                    className="mr-2"
                  />
                  <span className="text-sm">{reason}</span>
                </label>
              ))}
            </div>
            
            {transferReason === 'Other' && (
              <textarea
                value={customReason}
                onChange={(e) => setCustomReason(e.target.value)}
                placeholder="Please specify the transfer reason..."
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
              />
            )}
          </div>

          {/* Current Summary */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Current Call Summary
              </label>
              <label className="flex items-center">
                <input
                  type="checkbox"
                  checked={includeSummary}
                  onChange={(e) => setIncludeSummary(e.target.checked)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-600">Include in transfer</span>
              </label>
            </div>
            
            {currentSummary ? (
              <div className="bg-gray-50 border border-gray-200 rounded-md p-3">
                <p className="text-sm text-gray-700">{currentSummary}</p>
              </div>
            ) : (
              <div className="bg-yellow-50 border border-yellow-200 rounded-md p-3">
                <p className="text-sm text-yellow-800">
                  No call summary available. Generate a summary before transferring for better context.
                </p>
              </div>
            )}
          </div>

          {/* Transfer Preview */}
          {selectedAgent && (transferReason || customReason) && (
            <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
              <h4 className="text-sm font-medium text-blue-900 mb-2">Transfer Preview</h4>
              <div className="space-y-1 text-sm text-blue-800">
                <p><strong>To:</strong> {availableAgentsList.find(a => a.id === selectedAgent)?.name}</p>
                <p><strong>Reason:</strong> {transferReason === 'Other' ? customReason : transferReason}</p>
                {includeSummary && currentSummary && (
                  <p><strong>Summary:</strong> {currentSummary.substring(0, 100)}...</p>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-200 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 text-gray-700 bg-gray-200 rounded-md hover:bg-gray-300 transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleTransfer}
            disabled={!selectedAgent || !transferReason || isTransferring}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
          >
            {isTransferring ? 'Transferring...' : 'Initiate Transfer'}
          </button>
        </div>
      </div>
    </div>
  )
}
