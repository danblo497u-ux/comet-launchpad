import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { 
  Zap, 
  Shield, 
  Rocket, 
  Code, 
  BarChart3, 
  GitBranch,
  CheckCircle,
  AlertTriangle,
  Clock,
  Users
} from 'lucide-react'

const features = [
  {
    title: 'Pre-deployed Comet Forks',
    description: 'Test with real Comet markets on Base, Arbitrum, and Optimism testnets with seeded accounts and realistic state.',
    icon: <GitBranch className="h-6 w-6" />,
    badge: 'Core',
    color: 'bg-blue-100 text-blue-800'
  },
  {
    title: 'Built-in Fund Faucet',
    description: 'Get testnet tokens instantly with rate-limited faucet supporting ETH, USDC, WETH across all supported chains.',
    icon: <Zap className="h-6 w-6" />,
    badge: 'Essential',
    color: 'bg-green-100 text-green-800'
  },
  {
    title: 'State Visualizer',
    description: 'Real-time visualization of Comet market state, positions, and health factors with interactive charts.',
    icon: <BarChart3 className="h-6 w-6" />,
    badge: 'UX',
    color: 'bg-purple-100 text-purple-800'
  },
  {
    title: 'Transaction Recorder',
    description: 'Record and replay transactions for debugging, testing, and creating reproducible test scenarios.',
    icon: <Code className="h-6 w-6" />,
    badge: 'DevX',
    color: 'bg-orange-100 text-orange-800'
  },
  {
    title: 'Auto-deployment Scripts',
    description: 'Deploy the same integration to mainnet Comet markets with one command after verification.',
    icon: <Rocket className="h-6 w-6" />,
    badge: 'Production',
    color: 'bg-red-100 text-red-800'
  },
  {
    title: 'Audit Pre-checks',
    description: 'OpenZeppelin-compatible security checks that catch common issues before deployment.',
    icon: <Shield className="h-6 w-6" />,
    badge: 'Security',
    color: 'bg-yellow-100 text-yellow-800'
  }
]

const verificationRules = [
  { rule: 'REENTRANCY-001', name: 'Reentrancy Protection', status: 'pass' },
  { rule: 'ORACLE-002', name: 'Oracle Dependence', status: 'pass' },
  { rule: 'ALLOWANCE-003', name: 'Allowance Griefing', status: 'warn' },
  { rule: 'ACCESS-004', name: 'Access Control', status: 'pass' },
  { rule: 'RETURN-005', name: 'Return Value Checks', status: 'pass' }
]

export function Features() {
  return (
    <div className="py-24 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl">
            Everything you need to build with Comet
          </h2>
          <p className="mt-4 text-lg text-gray-600 max-w-2xl mx-auto">
            From local development to production deployment, Comet Launchpad handles all the plumbing 
            so you can focus on building great dapps.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 mb-16">
          {features.map((feature, index) => (
            <Card key={index} className="relative overflow-hidden">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="p-2 bg-gray-100 rounded-lg w-fit">
                    {feature.icon}
                  </div>
                  <Badge className={feature.color}>
                    {feature.badge}
                  </Badge>
                </div>
                <CardTitle className="text-xl">{feature.title}</CardTitle>
                <CardDescription className="text-gray-600">
                  {feature.description}
                </CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>

        {/* Verification Engine Preview */}
        <div className="bg-gray-50 rounded-2xl p-8">
          <div className="text-center mb-8">
            <h3 className="text-2xl font-bold text-gray-900 mb-4">
              Security-First Verification
            </h3>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Our verification engine runs OpenZeppelin-compatible checks to catch security issues 
              before they reach production.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Static Analysis</h4>
              <div className="space-y-3">
                {verificationRules.map((rule, index) => (
                  <div key={index} className="flex items-center space-x-3">
                    {rule.status === 'pass' ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <AlertTriangle className="h-5 w-5 text-yellow-500" />
                    )}
                    <span className="text-sm font-mono text-gray-700">{rule.rule}</span>
                    <span className="text-sm text-gray-600">{rule.name}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-gray-900 mb-4">Runtime Checks</h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-gray-700">Health Factor Monotonicity</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-gray-700">Interest Accrual Consistency</span>
                </div>
                <div className="flex items-center space-x-3">
                  <CheckCircle className="h-5 w-5 text-green-500" />
                  <span className="text-sm text-gray-700">Liquidation Path Safety</span>
                </div>
                <div className="flex items-center space-x-3">
                  <Clock className="h-5 w-5 text-blue-500" />
                  <span className="text-sm text-gray-700">Differential Testing</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
