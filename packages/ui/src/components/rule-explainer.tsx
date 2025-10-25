'use client'

import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { 
  CheckCircle, 
  AlertTriangle, 
  XCircle, 
  Info, 
  Code, 
  Copy, 
  Check,
  ExternalLink,
  Lightbulb
} from 'lucide-react'
import { Button } from './button'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Badge } from './badge'
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './dialog'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'

interface RuleResult {
  id: string
  name: string
  status: 'pass' | 'warn' | 'fail'
  severity: 'low' | 'medium' | 'high' | 'critical'
  description: string
  details?: string
  pattern?: string
  fixSnippet?: string
  explanation?: string
  references?: string[]
}

interface RuleExplainerProps {
  rule: RuleResult
  onApplyFix?: (ruleId: string, fixSnippet: string) => void
}

const ruleExplanations: Record<string, {
  title: string
  description: string
  whyItMatters: string
  commonCauses: string[]
  prevention: string[]
  references: string[]
}> = {
  'REENTRANCY-001': {
    title: 'Reentrancy Protection',
    description: 'Prevents external calls between critical state changes that could lead to reentrancy attacks.',
    whyItMatters: 'Reentrancy attacks can drain contracts by exploiting the order of operations in state changes.',
    commonCauses: [
      'External calls before state updates',
      'Missing reentrancy guards',
      'Unsafe callback patterns'
    ],
    prevention: [
      'Use OpenZeppelin\'s ReentrancyGuard',
      'Follow checks-effects-interactions pattern',
      'Avoid external calls in critical functions'
    ],
    references: [
      'https://docs.openzeppelin.com/contracts/4.x/api/security#ReentrancyGuard',
      'https://consensys.github.io/smart-contract-best-practices/attacks/reentrancy/'
    ]
  },
  'ORACLE-002': {
    title: 'Oracle Dependence',
    description: 'Ensures contracts use Comet\'s configured price feeds rather than custom oracles.',
    whyItMatters: 'Custom oracles can be manipulated or fail, leading to incorrect pricing and potential exploits.',
    commonCauses: [
      'Hardcoded oracle addresses',
      'Custom price feed implementations',
      'Missing oracle validation'
    ],
    prevention: [
      'Always use Comet\'s getPriceFeed() function',
      'Validate oracle addresses against Comet config',
      'Implement fallback mechanisms'
    ],
    references: [
      'https://docs.compound.finance/v3/',
      'https://consensys.github.io/smart-contract-best-practices/oracles/'
    ]
  },
  'ALLOWANCE-003': {
    title: 'Allowance Griefing',
    description: 'Prevents unbounded token allowances that could be exploited by malicious contracts.',
    whyItMatters: 'Unbounded allowances can be used to grief users or create attack vectors.',
    commonCauses: [
      'Setting allowance to type(uint256).max',
      'Not using permit2 or single-use permits',
      'Missing allowance expiration'
    ],
    prevention: [
      'Use permit2 for better UX',
      'Implement single-use permits',
      'Set reasonable allowance limits'
    ],
    references: [
      'https://docs.uniswap.org/contracts/v3/reference/periphery/interfaces/IPermit2',
      'https://eips.ethereum.org/EIPS/eip-2612'
    ]
  }
}

export function RuleExplainer({ rule, onApplyFix }: RuleExplainerProps) {
  const [isOpen, setIsOpen] = useState(false)
  const [copied, setCopied] = useState(false)
  const [activeTab, setActiveTab] = useState('explanation')

  const getStatusIcon = () => {
    switch (rule.status) {
      case 'pass':
        return <CheckCircle className="h-5 w-5 text-green-500" />
      case 'warn':
        return <AlertTriangle className="h-5 w-5 text-yellow-500" />
      case 'fail':
        return <XCircle className="h-5 w-5 text-red-500" />
      default:
        return <Info className="h-5 w-5 text-gray-500" />
    }
  }

  const getStatusColor = () => {
    switch (rule.status) {
      case 'pass':
        return 'bg-green-100 text-green-800 border-green-200'
      case 'warn':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200'
      case 'fail':
        return 'bg-red-100 text-red-800 border-red-200'
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200'
    }
  }

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const handleApplyFix = () => {
    if (rule.fixSnippet && onApplyFix) {
      onApplyFix(rule.id, rule.fixSnippet)
    }
  }

  const explanation = ruleExplanations[rule.id] || {
    title: rule.name,
    description: rule.description,
    whyItMatters: 'This rule helps ensure security and best practices.',
    commonCauses: ['Unknown'],
    prevention: ['Follow best practices'],
    references: []
  }

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm" className="h-auto p-2">
          <div className="flex items-center space-x-2">
            {getStatusIcon()}
            <span className="text-sm">{rule.name}</span>
            <Badge 
              variant="outline" 
              className={`text-xs ${getStatusColor()}`}
            >
              {rule.status.toUpperCase()}
            </Badge>
          </div>
        </Button>
      </DialogTrigger>
      
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            {getStatusIcon()}
            <span>{explanation.title}</span>
            <Badge 
              variant="outline" 
              className={`text-xs ${getStatusColor()}`}
            >
              {rule.severity.toUpperCase()}
            </Badge>
          </DialogTitle>
        </DialogHeader>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="explanation">Explanation</TabsTrigger>
            <TabsTrigger value="pattern">Pattern</TabsTrigger>
            <TabsTrigger value="fix">Fix</TabsTrigger>
            <TabsTrigger value="references">References</TabsTrigger>
          </TabsList>

          <TabsContent value="explanation" className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">What is this rule?</h3>
              <p className="text-sm text-gray-600">{explanation.description}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Why does it matter?</h3>
              <p className="text-sm text-gray-600">{explanation.whyItMatters}</p>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Common causes</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                {explanation.commonCauses.map((cause, index) => (
                  <li key={index}>{cause}</li>
                ))}
              </ul>
            </div>

            <div>
              <h3 className="font-semibold mb-2">Prevention</h3>
              <ul className="list-disc list-inside space-y-1 text-sm text-gray-600">
                {explanation.prevention.map((prevention, index) => (
                  <li key={index}>{prevention}</li>
                ))}
              </ul>
            </div>
          </TabsContent>

          <TabsContent value="pattern" className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Detected Pattern</h3>
              {rule.pattern ? (
                <div className="bg-gray-900 text-red-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                  {rule.pattern}
                </div>
              ) : (
                <p className="text-sm text-gray-500">No specific pattern detected</p>
              )}
            </div>

            {rule.details && (
              <div>
                <h3 className="font-semibold mb-2">Details</h3>
                <p className="text-sm text-gray-600">{rule.details}</p>
              </div>
            )}
          </TabsContent>

          <TabsContent value="fix" className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Recommended Fix</h3>
              {rule.fixSnippet ? (
                <div className="space-y-3">
                  <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                    {rule.fixSnippet}
                  </div>
                  
                  <div className="flex space-x-2">
                    <Button
                      onClick={() => copyToClipboard(rule.fixSnippet!)}
                      variant="outline"
                      size="sm"
                    >
                      {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                      Copy Fix
                    </Button>
                    
                    {onApplyFix && (
                      <Button
                        onClick={handleApplyFix}
                        size="sm"
                        className="bg-green-600 hover:bg-green-700"
                      >
                        <Lightbulb className="h-4 w-4 mr-2" />
                        Apply Fix
                      </Button>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-sm text-gray-500">No automatic fix available</p>
              )}
            </div>
          </TabsContent>

          <TabsContent value="references" className="space-y-4">
            <div>
              <h3 className="font-semibold mb-2">Learn More</h3>
              <div className="space-y-2">
                {explanation.references.map((ref, index) => (
                  <a
                    key={index}
                    href={ref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center space-x-2 text-sm text-blue-600 hover:text-blue-800"
                  >
                    <ExternalLink className="h-4 w-4" />
                    <span>{ref}</span>
                  </a>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  )
}
