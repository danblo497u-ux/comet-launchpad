import { Card, CardContent } from '@/components/ui/card'
import { TrendingUp, Users, Code, Shield } from 'lucide-react'

const stats = [
  {
    name: 'Integrations Deployed',
    value: '2,847',
    change: '+12%',
    changeType: 'positive',
    icon: <Code className="h-6 w-6" />
  },
  {
    name: 'Active Developers',
    value: '1,234',
    change: '+8%',
    changeType: 'positive',
    icon: <Users className="h-6 w-6" />
  },
  {
    name: 'Security Issues Caught',
    value: '156',
    change: '+23%',
    changeType: 'positive',
    icon: <Shield className="h-6 w-6" />
  },
  {
    name: 'Average Deploy Time',
    value: '4.2 min',
    change: '-15%',
    changeType: 'positive',
    icon: <TrendingUp className="h-6 w-6" />
  }
]

export function Stats() {
  return (
    <div className="py-16 bg-white border-b">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">
            Trusted by developers worldwide
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Join thousands of developers building production-ready Comet integrations
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="text-center">
              <CardContent className="pt-6">
                <div className="flex items-center justify-center mb-4">
                  <div className="p-3 bg-blue-100 text-blue-600 rounded-full">
                    {stat.icon}
                  </div>
                </div>
                <div className="text-3xl font-bold text-gray-900 mb-2">
                  {stat.value}
                </div>
                <div className="text-sm text-gray-600 mb-2">
                  {stat.name}
                </div>
                <div className={`text-sm font-medium ${
                  stat.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change} from last month
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </div>
  )
}
