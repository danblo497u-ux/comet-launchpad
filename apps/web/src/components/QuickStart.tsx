'use client'

import { useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { 
  Copy, 
  Check, 
  Terminal, 
  Play, 
  Shield, 
  Rocket,
  ArrowRight,
  Code,
  Database,
  Zap
} from 'lucide-react'

const steps = [
  {
    number: 1,
    title: 'Initialize Project',
    description: 'Create a new Comet integration with templates for Foundry or Hardhat',
    command: 'launchpad init my-integration --template hardhat',
    icon: <Code className="h-5 w-5" />
  },
  {
    number: 2,
    title: 'Start Sandbox',
    description: 'Spin up a local Comet fork with seeded accounts and test tokens',
    command: 'launchpad sandbox up --chain base --market usdc',
    icon: <Database className="h-5 w-5" />
  },
  {
    number: 3,
    title: 'Run Tests',
    description: 'Execute integration tests and scenarios against the forked environment',
    command: 'launchpad test --scenario scenarios/healthcheck.ts',
    icon: <Play className="h-5 w-5" />
  },
  {
    number: 4,
    title: 'Verify Security',
    description: 'Run OpenZeppelin-compatible security checks and best practices',
    command: 'launchpad verify --manifest integration.manifest.json',
    icon: <Shield className="h-5 w-5" />
  },
  {
    number: 5,
    title: 'Deploy to Testnet',
    description: 'Deploy to public testnets with Tenderly simulation and explorer verification',
    command: 'launchpad deploy --target base:usdc --dry-run',
    icon: <Zap className="h-5 w-5" />
  },
  {
    number: 6,
    title: 'Go Live',
    description: 'Deploy to mainnet Comet markets with monitoring and rollback capabilities',
    command: 'launchpad deploy --target base:usdc --confirm',
    icon: <Rocket className="h-5 w-5" />
  }
]

export function QuickStart() {
  const [copiedCommand, setCopiedCommand] = useState<string | null>(null)

  const copyToClipboard = async (command: string) => {
    try {
      await navigator.clipboard.writeText(command)
      setCopiedCommand(command)
      setTimeout(() => setCopiedCommand(null), 2000)
    } catch (err) {
      console.error('Failed to copy command:', err)
    }
  }

  return (
    <div className="py-24 bg-gray-50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            From zero to mainnet in 6 steps
          </h2>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            Get your Comet integration running in minutes, not weeks. 
            Our streamlined workflow handles all the complexity.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Steps */}
          <div className="space-y-6">
            {steps.map((step, index) => (
              <Card key={index} className="relative">
                <CardHeader className="pb-4">
                  <div className="flex items-start space-x-4">
                    <div className="flex-shrink-0">
                      <div className="flex items-center justify-center w-10 h-10 bg-blue-100 text-blue-600 rounded-full">
                        {step.icon}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center space-x-2 mb-2">
                        <CardTitle className="text-lg">{step.title}</CardTitle>
                        <Badge variant="secondary">Step {step.number}</Badge>
                      </div>
                      <CardDescription className="text-gray-600">
                        {step.description}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <div className="bg-gray-900 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center space-x-2">
                        <Terminal className="h-4 w-4 text-green-400" />
                        <span className="text-sm text-gray-400">Terminal</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => copyToClipboard(step.command)}
                        className="text-gray-400 hover:text-white"
                      >
                        {copiedCommand === step.command ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                    <code className="text-sm text-green-400 font-mono">
                      {step.command}
                    </code>
                  </div>
                </CardContent>
                
                {/* Connector line */}
                {index < steps.length - 1 && (
                  <div className="absolute left-9 top-20 w-0.5 h-6 bg-gray-200"></div>
                )}
              </Card>
            ))}
          </div>

          {/* Benefits */}
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Zap className="h-5 w-5 text-yellow-500" />
                  <span>Why Comet Launchpad?</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Production Ready</h4>
                    <p className="text-sm text-gray-600">
                      Built for real deployments with monitoring, rollback, and security checks.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Multi-chain Support</h4>
                    <p className="text-sm text-gray-600">
                      Deploy to Base, Arbitrum, Optimism, and more with the same workflow.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Developer Experience</h4>
                    <p className="text-sm text-gray-600">
                      CLI tools, TypeScript helpers, and comprehensive documentation.
                    </p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 bg-orange-500 rounded-full mt-2"></div>
                  <div>
                    <h4 className="font-semibold text-gray-900">Security First</h4>
                    <p className="text-sm text-gray-600">
                      OpenZeppelin-compatible checks and best practices built-in.
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Ready to get started?</CardTitle>
                <CardDescription>
                  Join thousands of developers building with Comet
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <Button className="w-full" size="lg">
                  Start Building
                  <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
                <div className="text-center">
                  <p className="text-sm text-gray-600">
                    Free to use • Open source • No signup required
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
