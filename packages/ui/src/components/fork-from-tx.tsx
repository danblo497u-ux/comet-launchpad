'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { Play, Copy, Check, AlertCircle, ExternalLink } from 'lucide-react'
import { Button } from './button'
import { Input } from './input'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Badge } from './badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'

interface ForkFromTxProps {
  onForkCreated?: (forkUrl: string, txHash: string) => void
}

interface TransactionData {
  hash: string
  blockNumber: number
  from: string
  to: string
  value: string
  gasUsed: string
  gasPrice: string
  input: string
  status: 'success' | 'failed'
  error?: string
}

interface StateDiff {
  address: string
  key: string
  before: string
  after: string
}

export function ForkFromTx({ onForkCreated }: ForkFromTxProps) {
  const [txHash, setTxHash] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const [txData, setTxData] = useState<TransactionData | null>(null)
  const [stateDiffs, setStateDiffs] = useState<StateDiff[]>([])
  const [forkUrl, setForkUrl] = useState('')
  const [copied, setCopied] = useState(false)

  const handleForkFromTx = async () => {
    if (!txHash) return

    setIsLoading(true)
    try {
      // Simulate fetching transaction data
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const mockTxData: TransactionData = {
        hash: txHash,
        blockNumber: 18500000,
        from: '0x1234567890123456789012345678901234567890',
        to: '0x46e6b214b524310cb732e4b3e8c0b8b5b7b1f8c9',
        value: '1000000000000000000',
        gasUsed: '150000',
        gasPrice: '20000000000',
        input: '0xa9059cbb000000000000000000000000...',
        status: 'success'
      }

      setTxData(mockTxData)

      // Simulate creating fork
      await new Promise(resolve => setTimeout(resolve, 1000))
      
      const mockForkUrl = `http://localhost:8545?fork=${txHash}&block=${mockTxData.blockNumber - 1}`
      setForkUrl(mockForkUrl)

      // Simulate state diffs
      setStateDiffs([
        {
          address: '0x46e6b214b524310cb732e4b3e8c0b8b5b7b1f8c9',
          key: '0x1234...',
          before: '0x0000000000000000000000000000000000000000000000000000000000000000',
          after: '0x0000000000000000000000000000000000000000000000000000000000000001'
        },
        {
          address: '0x1234567890123456789012345678901234567890',
          key: '0x5678...',
          before: '0x0000000000000000000000000000000000000000000000000000000000000001',
          after: '0x0000000000000000000000000000000000000000000000000000000000000000'
        }
      ])

      onForkCreated?.(mockForkUrl, txHash)
    } catch (error) {
      console.error('Failed to fork from transaction:', error)
    } finally {
      setIsLoading(false)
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

  const generateReproduceCommand = () => {
    if (!txData) return ''
    
    return `anvil --fork-url https://mainnet.base.org --fork-block-number ${txData.blockNumber - 1} --unlock 0x1234567890123456789012345678901234567890 --balance 1000`
  }

  return (
    <div className="space-y-6">
      {/* Input Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center space-x-2">
            <Play className="h-5 w-5" />
            <span>Fork from Transaction</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <label className="text-sm font-medium mb-2 block">
                Transaction Hash
              </label>
              <div className="flex space-x-2">
                <Input
                  placeholder="0x1234567890abcdef..."
                  value={txHash}
                  onChange={(e) => setTxHash(e.target.value)}
                  className="font-mono"
                />
                <Button 
                  onClick={handleForkFromTx}
                  disabled={!txHash || isLoading}
                >
                  {isLoading ? (
                    <motion.div
                      animate={{ rotate: 360 }}
                      transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                    >
                      <Play className="h-4 w-4" />
                    </motion.div>
                  ) : (
                    <Play className="h-4 w-4" />
                  )}
                </Button>
              </div>
            </div>
            
            {txData && (
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Badge variant={txData.status === 'success' ? 'default' : 'destructive'}>
                    {txData.status === 'success' ? 'Success' : 'Failed'}
                  </Badge>
                  <span className="text-sm text-gray-600">
                    Block #{txData.blockNumber}
                  </span>
                </div>
                
                <div className="bg-gray-50 p-3 rounded-lg">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium">From:</span>
                      <p className="font-mono text-xs">{txData.from}</p>
                    </div>
                    <div>
                      <span className="font-medium">To:</span>
                      <p className="font-mono text-xs">{txData.to}</p>
                    </div>
                    <div>
                      <span className="font-medium">Value:</span>
                      <p className="font-mono text-xs">{txData.value} wei</p>
                    </div>
                    <div>
                      <span className="font-medium">Gas Used:</span>
                      <p className="font-mono text-xs">{txData.gasUsed}</p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Fork Results */}
      {forkUrl && (
        <Card>
          <CardHeader>
            <CardTitle>Fork Created Successfully</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">
                  Fork RPC URL
                </label>
                <div className="flex space-x-2">
                  <Input
                    value={forkUrl}
                    readOnly
                    className="font-mono text-sm"
                  />
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(forkUrl)}
                  >
                    {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                  </Button>
                </div>
              </div>

              <div>
                <label className="text-sm font-medium mb-2 block">
                  Reproduce Locally
                </label>
                <div className="bg-gray-900 text-green-400 p-3 rounded-lg font-mono text-sm">
                  {generateReproduceCommand()}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* State Diffs */}
      {stateDiffs.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>State Changes</CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="diffs" className="w-full">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="diffs">State Diffs</TabsTrigger>
                <TabsTrigger value="calldata">Calldata</TabsTrigger>
              </TabsList>
              
              <TabsContent value="diffs" className="space-y-4">
                {stateDiffs.map((diff, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono text-sm">{diff.address}</span>
                      <Badge variant="outline">{diff.key}</Badge>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <span className="text-xs font-medium text-gray-500">Before</span>
                        <p className="font-mono text-xs bg-red-50 p-2 rounded">
                          {diff.before}
                        </p>
                      </div>
                      <div>
                        <span className="text-xs font-medium text-gray-500">After</span>
                        <p className="font-mono text-xs bg-green-50 p-2 rounded">
                          {diff.after}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </TabsContent>
              
              <TabsContent value="calldata">
                <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                  {txData?.input}
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
