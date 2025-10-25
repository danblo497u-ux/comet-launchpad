'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'
import { 
  Download, 
  Copy, 
  Check, 
  Star, 
  ExternalLink,
  Zap,
  Shield,
  TrendingUp,
  RefreshCw,
  AlertTriangle
} from 'lucide-react'
import { Button } from './button'
import { Card, CardContent, CardHeader, CardTitle } from './card'
import { Badge } from './badge'
import { Input } from './input'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './tabs'

interface Recipe {
  id: string
  name: string
  description: string
  category: 'liquidation' | 'leverage' | 'migration' | 'arbitrage' | 'monitoring'
  difficulty: 'beginner' | 'intermediate' | 'advanced'
  estimatedTime: string
  tags: string[]
  code: string
  explanation: string
  prerequisites: string[]
  author: string
  verified: boolean
  downloads: number
  rating: number
}

const recipes: Recipe[] = [
  {
    id: 'liquidation-sim',
    name: 'Liquidation Simulation',
    description: 'Simulate and test liquidation scenarios with different health factors',
    category: 'liquidation',
    difficulty: 'intermediate',
    estimatedTime: '15m',
    tags: ['liquidation', 'health-factor', 'testing'],
    code: `import { ethers } from 'ethers';
import { getComet, liquidate, getHealthFactor } from '@launchpad/helpers';

export async function liquidationSimulation() {
  const comet = await getComet(8453, 'USDC');
  const [signer] = await ethers.getSigners();
  
  // Set up borrower with low health factor
  const borrower = '0x1234567890123456789012345678901234567890';
  
  // Check initial health factor
  const initialHF = await getHealthFactor(comet, borrower);
  console.log('Initial Health Factor:', initialHF);
  
  // Simulate price drop to trigger liquidation
  // This would involve manipulating oracle prices in the fork
  
  // Attempt liquidation
  const liquidationAmount = ethers.parseUnits('1000', 6); // 1000 USDC
  const tx = await liquidate(comet, borrower, 'USDC', liquidationAmount, signer);
  
  console.log('Liquidation TX:', tx.hash);
  
  // Check final health factor
  const finalHF = await getHealthFactor(comet, borrower);
  console.log('Final Health Factor:', finalHF);
  
  return { initialHF, finalHF, txHash: tx.hash };
}`,
    explanation: 'This recipe demonstrates how to simulate liquidation scenarios by manipulating market conditions and testing the liquidation mechanism.',
    prerequisites: ['Basic understanding of Comet', 'Fork setup'],
    author: 'Comet Team',
    verified: true,
    downloads: 1247,
    rating: 4.8
  },
  {
    id: 'leverage-loop',
    name: 'Leverage Loop',
    description: 'Create a leverage loop to maximize borrowing power while maintaining health factor',
    category: 'leverage',
    difficulty: 'advanced',
    estimatedTime: '30m',
    tags: ['leverage', 'borrowing', 'health-factor'],
    code: `import { ethers } from 'ethers';
import { getComet, supply, borrow, getHealthFactor } from '@launchpad/helpers';

export async function leverageLoop() {
  const comet = await getComet(8453, 'USDC');
  const [signer] = await ethers.getSigners();
  
  const maxIterations = 5;
  const targetHF = 1.5; // 150% health factor
  const leverageAmount = ethers.parseUnits('1000', 6); // 1000 USDC
  
  for (let i = 0; i < maxIterations; i++) {
    const currentHF = await getHealthFactor(comet, await signer.getAddress());
    console.log(\`Iteration \${i + 1}, Health Factor: \${currentHF}\`);
    
    if (currentHF < targetHF) {
      console.log('Health factor too low, stopping leverage loop');
      break;
    }
    
    // Supply collateral
    await supply(comet, 'WETH', leverageAmount, signer);
    
    // Borrow against collateral
    await borrow(comet, 'USDC', leverageAmount, signer);
    
    // Check new health factor
    const newHF = await getHealthFactor(comet, await signer.getAddress());
    console.log(\`New Health Factor: \${newHF}\`);
    
    if (newHF < targetHF) {
      console.log('Target health factor reached');
      break;
    }
  }
}`,
    explanation: 'This advanced recipe shows how to create a leverage loop that maximizes borrowing power while maintaining a safe health factor.',
    prerequisites: ['Understanding of leverage', 'Health factor concepts', 'Risk management'],
    author: 'DeFi Expert',
    verified: true,
    downloads: 892,
    rating: 4.6
  },
  {
    id: 'aave-migrator',
    name: 'Aave to Comet Migrator',
    description: 'Migrate positions from Aave to Comet with optimal health factor',
    category: 'migration',
    difficulty: 'advanced',
    estimatedTime: '45m',
    tags: ['migration', 'aave', 'comet', 'health-factor'],
    code: `import { ethers } from 'ethers';
import { getComet, supply, withdraw, getHealthFactor } from '@launchpad/helpers';

export async function migrateFromAave() {
  const comet = await getComet(8453, 'USDC');
  const [signer] = await ethers.getSigners();
  
  // 1. Check current Aave position
  const aavePosition = await getAavePosition(await signer.getAddress());
  console.log('Aave Position:', aavePosition);
  
  // 2. Calculate optimal Comet position
  const cometPosition = calculateOptimalCometPosition(aavePosition);
  console.log('Optimal Comet Position:', cometPosition);
  
  // 3. Withdraw from Aave
  await withdrawFromAave(aavePosition);
  
  // 4. Supply to Comet
  await supply(comet, 'USDC', cometPosition.supply, signer);
  await supply(comet, 'WETH', cometPosition.collateral, signer);
  
  // 5. Verify health factor
  const hf = await getHealthFactor(comet, await signer.getAddress());
  console.log('Final Health Factor:', hf);
  
  return { aavePosition, cometPosition, healthFactor: hf };
}

async function getAavePosition(user: string) {
  // Implementation would connect to Aave contracts
  return {
    supply: ethers.parseUnits('10000', 6), // 10k USDC
    collateral: ethers.parseUnits('5', 18), // 5 WETH
    borrow: ethers.parseUnits('5000', 6) // 5k USDC
  };
}

function calculateOptimalCometPosition(aavePos: any) {
  // Calculate optimal position for Comet
  return {
    supply: aavePos.supply,
    collateral: aavePos.collateral,
    borrow: aavePos.borrow * 0.8 // Slightly more conservative
  };
}`,
    explanation: 'This recipe demonstrates how to migrate positions from Aave to Comet while maintaining optimal health factors and risk management.',
    prerequisites: ['Aave knowledge', 'Comet understanding', 'Migration strategies'],
    author: 'Migration Expert',
    verified: true,
    downloads: 634,
    rating: 4.7
  },
  {
    id: 'health-monitor',
    name: 'Health Factor Monitor',
    description: 'Monitor health factors and alert when positions become risky',
    category: 'monitoring',
    difficulty: 'beginner',
    estimatedTime: '10m',
    tags: ['monitoring', 'health-factor', 'alerts'],
    code: `import { ethers } from 'ethers';
import { getComet, getHealthFactor } from '@launchpad/helpers';

export async function healthFactorMonitor() {
  const comet = await getComet(8453, 'USDC');
  const [signer] = await ethers.getSigners();
  
  const user = await signer.getAddress();
  const alertThreshold = 1.5; // Alert when HF < 150%
  const criticalThreshold = 1.1; // Critical when HF < 110%
  
  setInterval(async () => {
    try {
      const hf = await getHealthFactor(comet, user);
      console.log(\`Health Factor: \${hf}\`);
      
      if (hf < criticalThreshold) {
        console.error('🚨 CRITICAL: Health factor below critical threshold!');
        // Send critical alert
        await sendAlert('critical', \`Health factor: \${hf}\`);
      } else if (hf < alertThreshold) {
        console.warn('⚠️ WARNING: Health factor below alert threshold');
        // Send warning alert
        await sendAlert('warning', \`Health factor: \${hf}\`);
      }
    } catch (error) {
      console.error('Monitor error:', error);
    }
  }, 30000); // Check every 30 seconds
}

async function sendAlert(level: string, message: string) {
  // Implementation would send alerts via Discord, Telegram, etc.
  console.log(\`\${level.toUpperCase()}: \${message}\`);
}`,
    explanation: 'A simple monitoring recipe that checks health factors periodically and sends alerts when positions become risky.',
    prerequisites: ['Basic monitoring concepts'],
    author: 'Comet Team',
    verified: true,
    downloads: 2156,
    rating: 4.9
  }
]

export function RecipeGallery() {
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedCategory, setSelectedCategory] = useState<string>('all')
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
  const [copied, setCopied] = useState(false)

  const categories = [
    { id: 'all', name: 'All', icon: <Zap className="h-4 w-4" /> },
    { id: 'liquidation', name: 'Liquidation', icon: <AlertTriangle className="h-4 w-4" /> },
    { id: 'leverage', name: 'Leverage', icon: <TrendingUp className="h-4 w-4" /> },
    { id: 'migration', name: 'Migration', icon: <RefreshCw className="h-4 w-4" /> },
    { id: 'monitoring', name: 'Monitoring', icon: <Shield className="h-4 w-4" /> }
  ]

  const filteredRecipes = recipes.filter(recipe => {
    const matchesSearch = recipe.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         recipe.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         recipe.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
    const matchesCategory = selectedCategory === 'all' || recipe.category === selectedCategory
    return matchesSearch && matchesCategory
  })

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy:', err)
    }
  }

  const downloadRecipe = (recipe: Recipe) => {
    const blob = new Blob([recipe.code], { type: 'text/typescript' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${recipe.id}.ts`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Recipe Gallery</h2>
          <p className="text-gray-600">One-click examples and best practices for Comet integrations</p>
        </div>
        <Badge variant="outline" className="text-sm">
          {filteredRecipes.length} recipes
        </Badge>
      </div>

      {/* Search and Filters */}
      <div className="flex space-x-4">
        <div className="flex-1">
          <Input
            placeholder="Search recipes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="max-w-sm"
          />
        </div>
        <div className="flex space-x-2">
          {categories.map(category => (
            <Button
              key={category.id}
              variant={selectedCategory === category.id ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedCategory(category.id)}
            >
              {category.icon}
              <span className="ml-2">{category.name}</span>
            </Button>
          ))}
        </div>
      </div>

      {/* Recipe Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRecipes.map(recipe => (
          <motion.div
            key={recipe.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ y: -5 }}
            transition={{ duration: 0.2 }}
          >
            <Card className="h-full cursor-pointer" onClick={() => setSelectedRecipe(recipe)}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{recipe.name}</CardTitle>
                    <p className="text-sm text-gray-600 mt-1">{recipe.description}</p>
                  </div>
                  {recipe.verified && (
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      <Shield className="h-3 w-3 mr-1" />
                      Verified
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center space-x-2">
                    <Badge variant="outline" className="text-xs">
                      {recipe.difficulty}
                    </Badge>
                    <Badge variant="outline" className="text-xs">
                      {recipe.estimatedTime}
                    </Badge>
                  </div>
                  
                  <div className="flex flex-wrap gap-1">
                    {recipe.tags.slice(0, 3).map(tag => (
                      <Badge key={tag} variant="secondary" className="text-xs">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                  
                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4" />
                      <span>{recipe.rating}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Download className="h-4 w-4" />
                      <span>{recipe.downloads}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recipe Detail Modal */}
      {selectedRecipe && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-lg max-w-4xl w-full max-h-[80vh] overflow-hidden"
          >
            <div className="flex h-full">
              {/* Sidebar */}
              <div className="w-80 border-r p-6 overflow-y-auto">
                <div className="space-y-4">
                  <div>
                    <h3 className="text-lg font-semibold">{selectedRecipe.name}</h3>
                    <p className="text-sm text-gray-600">{selectedRecipe.description}</p>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Difficulty</span>
                      <Badge variant="outline">{selectedRecipe.difficulty}</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Time</span>
                      <span className="text-sm text-gray-600">{selectedRecipe.estimatedTime}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">Author</span>
                      <span className="text-sm text-gray-600">{selectedRecipe.author}</span>
                    </div>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-2">Prerequisites</h4>
                    <ul className="list-disc list-inside text-sm text-gray-600 space-y-1">
                      {selectedRecipe.prerequisites.map((prereq, index) => (
                        <li key={index}>{prereq}</li>
                      ))}
                    </ul>
                  </div>
                  
                  <div>
                    <h4 className="text-sm font-medium mb-2">Tags</h4>
                    <div className="flex flex-wrap gap-1">
                      {selectedRecipe.tags.map(tag => (
                        <Badge key={tag} variant="secondary" className="text-xs">
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <Button
                      onClick={() => downloadRecipe(selectedRecipe)}
                      className="w-full"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Download Recipe
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => copyToClipboard(selectedRecipe.code)}
                      className="w-full"
                    >
                      {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
                      Copy Code
                    </Button>
                  </div>
                </div>
              </div>
              
              {/* Main Content */}
              <div className="flex-1 overflow-y-auto">
                <Tabs defaultValue="code" className="h-full">
                  <div className="border-b px-6 py-4">
                    <TabsList>
                      <TabsTrigger value="code">Code</TabsTrigger>
                      <TabsTrigger value="explanation">Explanation</TabsTrigger>
                    </TabsList>
                  </div>
                  
                  <div className="p-6">
                    <TabsContent value="code" className="mt-0">
                      <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm overflow-x-auto">
                        <pre>{selectedRecipe.code}</pre>
                      </div>
                    </TabsContent>
                    
                    <TabsContent value="explanation" className="mt-0">
                      <div className="prose max-w-none">
                        <p className="text-gray-700">{selectedRecipe.explanation}</p>
                      </div>
                    </TabsContent>
                  </div>
                </Tabs>
              </div>
            </div>
            
            <div className="border-t p-4 flex justify-end">
              <Button variant="outline" onClick={() => setSelectedRecipe(null)}>
                Close
              </Button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  )
}
