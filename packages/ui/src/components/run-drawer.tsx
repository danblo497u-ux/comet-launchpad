'use client'

import { useState, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { X, CheckCircle, AlertCircle, Clock, Loader2 } from 'lucide-react'
import { Button } from './button'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Progress } from './progress'
import { Badge } from './badge'

interface RunStep {
  id: string
  name: string
  status: 'pending' | 'running' | 'completed' | 'failed'
  duration?: number
  error?: string
  details?: string
}

interface RunDrawerProps {
  isOpen: boolean
  onClose: () => void
  runId: string
  steps: RunStep[]
  onReproduceLocally?: (error: string) => void
}

export function RunDrawer({ isOpen, onClose, runId, steps, onReproduceLocally }: RunDrawerProps) {
  const [currentStep, setCurrentStep] = useState(0)
  const [logs, setLogs] = useState<string[]>([])

  useEffect(() => {
    if (!isOpen) return

    // Simulate streaming logs
    const logInterval = setInterval(() => {
      setLogs(prev => [...prev, `[${new Date().toISOString()}] Processing step ${currentStep + 1}...`])
    }, 1000)

    return () => clearInterval(logInterval)
  }, [isOpen, currentStep])

  const getStepIcon = (step: RunStep) => {
    switch (step.status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />
      case 'running':
        return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />
      default:
        return <Clock className="h-4 w-4 text-gray-400" />
    }
  }

  const getStepStatus = (step: RunStep) => {
    switch (step.status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-100 text-green-800">Completed</Badge>
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>
      case 'running':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">Running</Badge>
      default:
        return <Badge variant="outline">Pending</Badge>
    }
  }

  const overallProgress = steps.filter(s => s.status === 'completed').length / steps.length * 100

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-black/50"
          onClick={onClose}
        >
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            className="absolute right-0 top-0 h-full w-96 bg-white shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex h-full flex-col">
              {/* Header */}
              <div className="flex items-center justify-between border-b p-4">
                <div>
                  <h2 className="text-lg font-semibold">Run Progress</h2>
                  <p className="text-sm text-gray-500">ID: {runId}</p>
                </div>
                <Button variant="ghost" size="sm" onClick={onClose}>
                  <X className="h-4 w-4" />
                </Button>
              </div>

              {/* Progress */}
              <div className="p-4 border-b">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium">Overall Progress</span>
                  <span className="text-sm text-gray-500">{Math.round(overallProgress)}%</span>
                </div>
                <Progress value={overallProgress} className="h-2" />
              </div>

              {/* Steps */}
              <div className="flex-1 overflow-y-auto p-4">
                <div className="space-y-4">
                  {steps.map((step, index) => (
                    <Card key={step.id} className="relative">
                      <CardHeader className="pb-3">
                        <div className="flex items-center space-x-3">
                          {getStepIcon(step)}
                          <div className="flex-1">
                            <CardTitle className="text-sm">{step.name}</CardTitle>
                            {step.duration && (
                              <p className="text-xs text-gray-500">
                                Duration: {step.duration}ms
                              </p>
                            )}
                          </div>
                          {getStepStatus(step)}
                        </div>
                      </CardHeader>
                      
                      {step.error && (
                        <CardContent className="pt-0">
                          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
                            <p className="text-sm text-red-800 mb-2">{step.error}</p>
                            {onReproduceLocally && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => onReproduceLocally(step.error!)}
                                className="text-red-700 border-red-300 hover:bg-red-100"
                              >
                                Reproduce Locally
                              </Button>
                            )}
                          </div>
                        </CardContent>
                      )}

                      {step.details && (
                        <CardContent className="pt-0">
                          <p className="text-xs text-gray-600">{step.details}</p>
                        </CardContent>
                      )}
                    </Card>
                  ))}
                </div>
              </div>

              {/* Logs */}
              <div className="border-t p-4">
                <h3 className="text-sm font-medium mb-2">Live Logs</h3>
                <div className="bg-gray-900 text-green-400 p-3 rounded-lg h-32 overflow-y-auto font-mono text-xs">
                  {logs.map((log, index) => (
                    <div key={index}>{log}</div>
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
