'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  CheckCircle, 
  Clock, 
  Lock, 
  Play, 
  Shield, 
  Rocket, 
  Eye,
  AlertCircle
} from 'lucide-react'
import { Button } from './button'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Badge } from './badge'
import { Progress } from './progress'

interface WizardStep {
  id: string
  name: string
  description: string
  icon: React.ReactNode
  status: 'locked' | 'available' | 'in-progress' | 'completed' | 'failed'
  required?: boolean
  estimatedTime?: string
  nextAction?: string
}

interface GreenPathWizardProps {
  currentStep: string
  onStepClick?: (stepId: string) => void
  onNextAction?: (stepId: string) => void
}

const wizardSteps: WizardStep[] = [
  {
    id: 'sandbox',
    name: 'Sandbox',
    description: 'Start local Comet fork with seeded accounts',
    icon: <Play className="h-5 w-5" />,
    status: 'available',
    required: true,
    estimatedTime: '30s',
    nextAction: 'Start Fork'
  },
  {
    id: 'tests',
    name: 'Tests',
    description: 'Run integration scenarios and health checks',
    icon: <CheckCircle className="h-5 w-5" />,
    status: 'locked',
    required: true,
    estimatedTime: '2m',
    nextAction: 'Run Tests'
  },
  {
    id: 'verify',
    name: 'Verify',
    description: 'Security checks and best practices validation',
    icon: <Shield className="h-5 w-5" />,
    status: 'locked',
    required: true,
    estimatedTime: '1m',
    nextAction: 'Verify Security'
  },
  {
    id: 'simulate',
    name: 'Simulate',
    description: 'Dry-run deployment on target markets',
    icon: <Eye className="h-5 w-5" />,
    status: 'locked',
    required: false,
    estimatedTime: '30s',
    nextAction: 'Simulate Deploy'
  },
  {
    id: 'deploy',
    name: 'Deploy',
    description: 'Deploy to testnet or mainnet',
    icon: <Rocket className="h-5 w-5" />,
    status: 'locked',
    required: true,
    estimatedTime: '3m',
    nextAction: 'Deploy'
  }
]

export function GreenPathWizard({ currentStep, onStepClick, onNextAction }: GreenPathWizardProps) {
  const [steps, setSteps] = useState<WizardStep[]>(wizardSteps)
  const [completedSteps, setCompletedSteps] = useState<string[]>([])

  useEffect(() => {
    // Update step statuses based on current step
    const updatedSteps = steps.map(step => {
      if (completedSteps.includes(step.id)) {
        return { ...step, status: 'completed' as const }
      } else if (step.id === currentStep) {
        return { ...step, status: 'in-progress' as const }
      } else if (completedSteps.length > 0 && steps.indexOf(step) <= steps.findIndex(s => s.id === currentStep)) {
        return { ...step, status: 'available' as const }
      } else {
        return { ...step, status: 'locked' as const }
      }
    })
    setSteps(updatedSteps)
  }, [currentStep, completedSteps])

  const getStepIcon = (step: WizardStep) => {
    switch (step.status) {
      case 'completed':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'in-progress':
        return <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
        >
          <Clock className="h-5 w-5 text-blue-500" />
        </motion.div>
      case 'failed':
        return <AlertCircle className="h-5 w-5 text-red-500" />
      case 'available':
        return step.icon
      default:
        return <Lock className="h-5 w-5 text-gray-400" />
    }
  }

  const getStepStatus = (step: WizardStep) => {
    switch (step.status) {
      case 'completed':
        return <Badge variant="default" className="bg-green-100 text-green-800">Completed</Badge>
      case 'in-progress':
        return <Badge variant="secondary" className="bg-blue-100 text-blue-800">In Progress</Badge>
      case 'failed':
        return <Badge variant="destructive">Failed</Badge>
      case 'available':
        return <Badge variant="outline">Ready</Badge>
      default:
        return <Badge variant="outline" className="text-gray-400">Locked</Badge>
    }
  }

  const getStepColor = (step: WizardStep) => {
    switch (step.status) {
      case 'completed':
        return 'border-green-200 bg-green-50'
      case 'in-progress':
        return 'border-blue-200 bg-blue-50'
      case 'failed':
        return 'border-red-200 bg-red-50'
      case 'available':
        return 'border-gray-200 bg-white hover:bg-gray-50'
      default:
        return 'border-gray-200 bg-gray-50'
    }
  }

  const handleStepClick = (step: WizardStep) => {
    if (step.status === 'available' || step.status === 'completed') {
      onStepClick?.(step.id)
    }
  }

  const handleNextAction = (step: WizardStep) => {
    if (step.status === 'available' || step.status === 'in-progress') {
      onNextAction?.(step.id)
    }
  }

  const progress = (completedSteps.length / steps.filter(s => s.required).length) * 100

  return (
    <div className="space-y-6">
      {/* Progress Header */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Integration Pipeline</CardTitle>
            <Badge variant="outline">
              {completedSteps.length}/{steps.filter(s => s.required).length} Complete
            </Badge>
          </div>
          <Progress value={progress} className="h-2" />
        </CardHeader>
      </Card>

      {/* Steps */}
      <div className="space-y-3">
        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card 
              className={`cursor-pointer transition-all duration-200 ${getStepColor(step)}`}
              onClick={() => handleStepClick(step)}
            >
              <CardContent className="p-4">
                <div className="flex items-center space-x-4">
                  <div className="flex-shrink-0">
                    {getStepIcon(step)}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <h3 className="text-sm font-medium text-gray-900">
                        {step.name}
                      </h3>
                      <div className="flex items-center space-x-2">
                        {step.estimatedTime && (
                          <span className="text-xs text-gray-500">
                            {step.estimatedTime}
                          </span>
                        )}
                        {getStepStatus(step)}
                      </div>
                    </div>
                    
                    <p className="text-sm text-gray-600 mb-2">
                      {step.description}
                    </p>
                    
                    {step.status === 'available' && step.nextAction && (
                      <Button
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation()
                          handleNextAction(step)
                        }}
                        className="text-xs"
                      >
                        {step.nextAction}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="text-sm">Pipeline Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <span className="font-medium">Required Steps:</span>
              <p className="text-gray-600">
                {steps.filter(s => s.required).length} steps
              </p>
            </div>
            <div>
              <span className="font-medium">Optional Steps:</span>
              <p className="text-gray-600">
                {steps.filter(s => !s.required).length} steps
              </p>
            </div>
            <div>
              <span className="font-medium">Total Time:</span>
              <p className="text-gray-600">
                ~{steps.reduce((acc, step) => {
                  const time = step.estimatedTime?.replace(/[^\d]/g, '') || '0'
                  return acc + parseInt(time)
                }, 0)} minutes
              </p>
            </div>
            <div>
              <span className="font-medium">Current Step:</span>
              <p className="text-gray-600 capitalize">
                {steps.find(s => s.id === currentStep)?.name || 'Not started'}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
