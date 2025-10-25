'use client'

import { useState, useEffect } from 'react'
import { motion } from 'framer-motion'
import { 
  Activity, 
  AlertTriangle, 
  CheckCircle, 
  Clock, 
  TrendingUp,
  TrendingDown,
  Zap,
  Shield,
  Eye,
  Settings
} from 'lucide-react'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Badge } from './badge'
import { Button } from './button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts'

interface Metric {
  name: string
  value: number
  change: number
  status: 'healthy' | 'warning' | 'critical'
  trend: 'up' | 'down' | 'stable'
}

interface Alert {
  id: string
  type: 'health_factor' | 'gas_price' | 'liquidation' | 'oracle'
  severity: 'low' | 'medium' | 'high' | 'critical'
  message: string
  timestamp: string
  resolved: boolean
}

interface MonitoringData {
  healthFactor: number
  utilization: number
  gasPrice: number
  liquidations: number
  oracleDeviation: number
  activePositions: number
  totalValue: number
}

const mockMetrics: Metric[] = [
  {
    name: 'Health Factor',
    value: 1.85,
    change: 0.05,
    status: 'healthy',
    trend: 'up'
  },
  {
    name: 'Market Utilization',
    value: 0.65,
    change: -0.02,
    status: 'healthy',
    trend: 'down'
  },
  {
    name: 'Gas Price',
    value: 25,
    change: 5,
    status: 'warning',
    trend: 'up'
  },
  {
    name: 'Liquidations (24h)',
    value: 3,
    change: -1,
    status: 'healthy',
    trend: 'down'
  },
  {
    name: 'Oracle Deviation',
    value: 0.02,
    change: 0.01,
    status: 'healthy',
    trend: 'up'
  },
  {
    name: 'Active Positions',
    value: 1247,
    change: 23,
    status: 'healthy',
    trend: 'up'
  }
]

const mockAlerts: Alert[] = [
  {
    id: '1',
    type: 'gas_price',
    severity: 'medium',
    message: 'Gas price above 30 gwei threshold',
    timestamp: '2024-01-15T10:30:00Z',
    resolved: false
  },
  {
    id: '2',
    type: 'health_factor',
    severity: 'low',
    message: 'Position health factor below 1.5',
    timestamp: '2024-01-15T09:15:00Z',
    resolved: true
  },
  {
    id: '3',
    type: 'liquidation',
    severity: 'high',
    message: 'Liquidation event detected',
    timestamp: '2024-01-15T08:45:00Z',
    resolved: true
  }
]

const mockChartData = [
  { time: '00:00', healthFactor: 1.8, utilization: 0.6, gasPrice: 20 },
  { time: '04:00', healthFactor: 1.85, utilization: 0.62, gasPrice: 22 },
  { time: '08:00', healthFactor: 1.82, utilization: 0.65, gasPrice: 25 },
  { time: '12:00', healthFactor: 1.88, utilization: 0.63, gasPrice: 23 },
  { time: '16:00', healthFactor: 1.85, utilization: 0.61, gasPrice: 21 },
  { time: '20:00', healthFactor: 1.87, utilization: 0.64, gasPrice: 24 }
]

export function MonitoringDashboard() {
  const [metrics, setMetrics] = useState<Metric[]>(mockMetrics)
  const [alerts, setAlerts] = useState<Alert[]>(mockAlerts)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    // Simulate real-time updates
    const interval = setInterval(() => {
      setMetrics(prev => prev.map(metric => ({
        ...metric,
        value: metric.value + (Math.random() - 0.5) * 0.1,
        change: (Math.random() - 0.5) * 0.2
      })))
    }, 5000)

    return () => clearInterval(interval)
  }, [])

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'healthy':
        return 'text-green-600 bg-green-100'
      case 'warning':
        return 'text-yellow-600 bg-yellow-100'
      case 'critical':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low':
        return 'bg-blue-100 text-blue-800'
      case 'medium':
        return 'bg-yellow-100 text-yellow-800'
      case 'high':
        return 'bg-orange-100 text-orange-800'
      case 'critical':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-green-500" />
      case 'down':
        return <TrendingDown className="h-4 w-4 text-red-500" />
      default:
        return <Activity className="h-4 w-4 text-gray-500" />
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Monitoring Dashboard</h2>
          <p className="text-gray-600">Real-time monitoring of Comet integrations</p>
        </div>
        <div className="flex items-center space-x-2">
          <Button variant="outline" size="sm">
            <Settings className="h-4 w-4 mr-2" />
            Configure
          </Button>
          <Button size="sm">
            <Eye className="h-4 w-4 mr-2" />
            View Details
          </Button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {metrics.map((metric, index) => (
          <motion.div
            key={metric.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-600">{metric.name}</h3>
                  <Badge className={getStatusColor(metric.status)}>
                    {metric.status}
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-2xl font-bold text-gray-900">
                      {metric.value.toFixed(2)}
                    </p>
                    <div className="flex items-center space-x-1 mt-1">
                      {getTrendIcon(metric.trend)}
                      <span className={`text-sm ${
                        metric.change >= 0 ? 'text-green-600' : 'text-red-600'
                      }`}>
                        {metric.change >= 0 ? '+' : ''}{metric.change.toFixed(2)}
                      </span>
                    </div>
                  </div>
                  
                  <div className="text-right">
                    <p className="text-xs text-gray-500">24h change</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Charts and Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Performance Chart */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <Activity className="h-5 w-5" />
              <span>Performance Trends</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={mockChartData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="time" />
                  <YAxis />
                  <Tooltip />
                  <Line 
                    type="monotone" 
                    dataKey="healthFactor" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    name="Health Factor"
                  />
                  <Line 
                    type="monotone" 
                    dataKey="utilization" 
                    stroke="#3b82f6" 
                    strokeWidth={2}
                    name="Utilization"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        {/* Alerts */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <AlertTriangle className="h-5 w-5" />
              <span>Recent Alerts</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.map((alert) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-3 rounded-lg border-l-4 ${
                    alert.severity === 'critical' ? 'border-red-500 bg-red-50' :
                    alert.severity === 'high' ? 'border-orange-500 bg-orange-50' :
                    alert.severity === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                    'border-blue-500 bg-blue-50'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <Badge className={getSeverityColor(alert.severity)}>
                          {alert.severity}
                        </Badge>
                        <span className="text-sm text-gray-500">
                          {new Date(alert.timestamp).toLocaleTimeString()}
                        </span>
                      </div>
                      <p className="text-sm text-gray-900">{alert.message}</p>
                    </div>
                    {alert.resolved ? (
                      <CheckCircle className="h-5 w-5 text-green-500" />
                    ) : (
                      <Clock className="h-5 w-5 text-yellow-500" />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Metrics */}
      <Card>
        <CardHeader>
          <CardTitle>Detailed Metrics</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="overview" className="w-full">
            <TabsList className="grid w-full grid-cols-4">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="health">Health Factor</TabsTrigger>
              <TabsTrigger value="gas">Gas Usage</TabsTrigger>
              <TabsTrigger value="liquidations">Liquidations</TabsTrigger>
            </TabsList>
            
            <TabsContent value="overview" className="mt-6">
              <div className="h-64">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={mockChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="time" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="healthFactor" fill="#10b981" name="Health Factor" />
                    <Bar dataKey="utilization" fill="#3b82f6" name="Utilization" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </TabsContent>
            
            <TabsContent value="health" className="mt-6">
              <div className="text-center py-12">
                <Shield className="h-12 w-12 text-green-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Health Factor Monitoring</h3>
                <p className="text-gray-600">Detailed health factor analysis and alerts</p>
              </div>
            </TabsContent>
            
            <TabsContent value="gas" className="mt-6">
              <div className="text-center py-12">
                <Zap className="h-12 w-12 text-yellow-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Gas Usage Analysis</h3>
                <p className="text-gray-600">Gas price trends and optimization recommendations</p>
              </div>
            </TabsContent>
            
            <TabsContent value="liquidations" className="mt-6">
              <div className="text-center py-12">
                <AlertTriangle className="h-12 w-12 text-red-500 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Liquidation Events</h3>
                <p className="text-gray-600">Liquidation tracking and risk assessment</p>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  )
}
