'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Plus, 
  Play, 
  Pause, 
  RefreshCw, 
  ExternalLink,
  Settings,
  Bell,
  Download,
  Share2
} from 'lucide-react'
import { Button } from '@comet-launchpad/ui'
import { Card, CardContent, CardHeader, CardTitle } from '@comet-launchpad/ui'
import { Badge } from '@comet-launchpad/ui'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@comet-launchpad/ui'
import { GreenPathWizard } from '@comet-launchpad/ui'
import { ForkFromTx } from '@comet-launchpad/ui'
import { RecipeGallery } from '@comet-launchpad/ui'
import { RunDrawer } from '@comet-launchpad/ui'

interface Project {
  id: string
  name: string
  description: string
  status: 'sandbox' | 'verified' | 'simulated' | 'deployed'
  chain: string
  market: string
  lastRun: string
  healthFactor?: number
  progress: number
}

const mockProjects: Project[] = [
  {
    id: '1',
    name: 'My Comet Integration',
    description: 'A simple USDC lending integration on Base',
    status: 'deployed',
    chain: 'Base',
    market: 'USDC',
    lastRun: '2 hours ago',
    healthFactor: 1.85,
    progress: 100
  },
  {
    id: '2',
    name: 'Leverage Bot',
    description: 'Automated leverage management for WETH positions',
    status: 'verified',
    chain: 'Arbitrum',
    market: 'WETH',
    lastRun: '1 day ago',
    healthFactor: 2.1,
    progress: 75
  },
  {
    id: '3',
    name: 'Migration Tool',
    description: 'Migrate from Aave to Comet with optimal health factors',
    status: 'simulated',
    chain: 'Optimism',
    market: 'USDC',
    lastRun: '3 days ago',
    progress: 50
  }
]

export default function Dashboard() {
  const [projects, setProjects] = useState<Project[]>(mockProjects)
  const [selectedProject, setSelectedProject] = useState<Project | null>(null)
  const [isRunDrawerOpen, setIsRunDrawerOpen] = useState(false)
  const [currentStep, setCurrentStep] = useState('sandbox')

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'deployed':
        return 'bg-green-100 text-green-800'
      case 'verified':
        return 'bg-blue-100 text-blue-800'
      case 'simulated':
        return 'bg-yellow-100 text-yellow-800'
      case 'sandbox':
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'deployed':
        return '🚀'
      case 'verified':
        return '✅'
      case 'simulated':
        return '👁️'
      case 'sandbox':
        return '🧪'
      default:
        return '⏳'
    }
  }

  const handleResumeFlow = (project: Project) => {
    setSelectedProject(project)
    setIsRunDrawerOpen(true)
  }

  const handleStepClick = (stepId: string) => {
    setCurrentStep(stepId)
  }

  const handleNextAction = (stepId: string) => {
    console.log('Next action for step:', stepId)
  }

  const handleReproduceLocally = (error: string) => {
    console.log('Reproduce locally:', error)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <h1 className="text-xl font-semibold text-gray-900">Comet Launchpad</h1>
              <Badge variant="outline">Dashboard</Badge>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Settings
              </Button>
              <Button variant="outline" size="sm">
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </Button>
              <Button size="sm">
                <Plus className="h-4 w-4 mr-2" />
                New Project
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Projects List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">Your Projects</h2>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Export
                </Button>
                <Button variant="outline" size="sm">
                  <Share2 className="h-4 w-4 mr-2" />
                  Share
                </Button>
              </div>
            </div>

            <div className="space-y-4">
              {projects.map((project) => (
                <motion.div
                  key={project.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  whileHover={{ y: -2 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="cursor-pointer" onClick={() => setSelectedProject(project)}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-3 mb-2">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {project.name}
                            </h3>
                            <Badge className={getStatusColor(project.status)}>
                              {getStatusIcon(project.status)} {project.status}
                            </Badge>
                          </div>
                          
                          <p className="text-gray-600 mb-3">{project.description}</p>
                          
                          <div className="flex items-center space-x-4 text-sm text-gray-500">
                            <span>Chain: {project.chain}</span>
                            <span>Market: {project.market}</span>
                            <span>Last run: {project.lastRun}</span>
                            {project.healthFactor && (
                              <span>HF: {project.healthFactor}</span>
                            )}
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation()
                              handleResumeFlow(project)
                            }}
                          >
                            Resume Flow
                          </Button>
                          <Button variant="ghost" size="sm">
                            <ExternalLink className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {/* Progress Bar */}
                      <div className="mt-4">
                        <div className="flex items-center justify-between text-sm text-gray-500 mb-1">
                          <span>Progress</span>
                          <span>{project.progress}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <motion.div
                            className="bg-blue-600 h-2 rounded-full"
                            initial={{ width: 0 }}
                            animate={{ width: `${project.progress}%` }}
                            transition={{ duration: 0.5 }}
                          />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Green Path Wizard */}
            <GreenPathWizard
              currentStep={currentStep}
              onStepClick={handleStepClick}
              onNextAction={handleNextAction}
            />

            {/* Quick Actions */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button className="w-full" size="sm">
                  <Play className="h-4 w-4 mr-2" />
                  Start New Sandbox
                </Button>
                <Button variant="outline" className="w-full" size="sm">
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Run All Tests
                </Button>
                <Button variant="outline" className="w-full" size="sm">
                  <Download className="h-4 w-4 mr-2" />
                  Download CLI
                </Button>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Recent Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Deployment completed</p>
                      <p className="text-xs text-gray-500">2 hours ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Verification passed</p>
                      <p className="text-xs text-gray-500">1 day ago</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">Simulation completed</p>
                      <p className="text-xs text-gray-500">3 days ago</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Project Detail Tabs */}
        {selectedProject && (
          <div className="mt-8">
            <Tabs defaultValue="sandbox" className="w-full">
              <TabsList className="grid w-full grid-cols-5">
                <TabsTrigger value="sandbox">Sandbox</TabsTrigger>
                <TabsTrigger value="tests">Tests</TabsTrigger>
                <TabsTrigger value="verify">Verify</TabsTrigger>
                <TabsTrigger value="simulate">Simulate</TabsTrigger>
                <TabsTrigger value="deploy">Deploy</TabsTrigger>
              </TabsList>

              <TabsContent value="sandbox" className="mt-6">
                <ForkFromTx onForkCreated={(url, txHash) => {
                  console.log('Fork created:', url, txHash)
                }} />
              </TabsContent>

              <TabsContent value="tests" className="mt-6">
                <RecipeGallery />
              </TabsContent>

              <TabsContent value="verify" className="mt-6">
                <div className="text-center py-12">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Verification Results</h3>
                  <p className="text-gray-600">Run verification to see security check results</p>
                  <Button className="mt-4">Run Verification</Button>
                </div>
              </TabsContent>

              <TabsContent value="simulate" className="mt-6">
                <div className="text-center py-12">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Simulation</h3>
                  <p className="text-gray-600">Simulate deployment on target markets</p>
                  <Button className="mt-4">Start Simulation</Button>
                </div>
              </TabsContent>

              <TabsContent value="deploy" className="mt-6">
                <div className="text-center py-12">
                  <h3 className="text-lg font-semibold text-gray-900 mb-2">Deployment</h3>
                  <p className="text-gray-600">Deploy to testnet or mainnet</p>
                  <Button className="mt-4">Deploy</Button>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </div>

      {/* Run Drawer */}
      <RunDrawer
        isOpen={isRunDrawerOpen}
        onClose={() => setIsRunDrawerOpen(false)}
        runId="run-123"
        steps={[
          { id: '1', name: 'Build', status: 'completed', duration: 1500 },
          { id: '2', name: 'Verify', status: 'completed', duration: 2000 },
          { id: '3', name: 'Simulate', status: 'running' },
          { id: '4', name: 'Deploy', status: 'pending' }
        ]}
        onReproduceLocally={handleReproduceLocally}
      />
    </div>
  )
}
