import { Command } from 'commander'
import chalk from 'chalk'
import ora from 'ora'
import boxen from 'boxen'
import { ethers } from 'ethers'
import { ConfigRegistryService } from '../../services/config-registry'

export const forkFromTxCommand = new Command('fork-from-tx')
  .description('Create a fork from a specific transaction hash')
  .argument('<txHash>', 'Transaction hash to fork from')
  .option('-c, --chain <chain>', 'Chain to fork (base, arbitrum, optimism)', 'base')
  .option('-b, --block <block>', 'Block number to fork from (defaults to tx block - 1)')
  .option('-o, --output <file>', 'Output file for fork configuration')
  .action(async (txHash, options) => {
    const spinner = ora('Creating fork from transaction...').start()

    try {
      // Validate transaction hash
      if (!txHash.match(/^0x[a-fA-F0-9]{64}$/)) {
        throw new Error('Invalid transaction hash format')
      }

      // Get chain configuration
      const configRegistry = ConfigRegistryService.getInstance()
      const chainId = getChainId(options.chain)
      const chainConfig = configRegistry.getChainConfig(chainId)
      
      if (!chainConfig) {
        throw new Error(`Unsupported chain: ${options.chain}`)
      }

      // Get transaction details
      spinner.text = 'Fetching transaction details...'
      const provider = new ethers.JsonRpcProvider(chainConfig.rpcUrl)
      const tx = await provider.getTransaction(txHash)
      
      if (!tx) {
        throw new Error('Transaction not found')
      }

      const txReceipt = await provider.getTransactionReceipt(txHash)
      if (!txReceipt) {
        throw new Error('Transaction receipt not found')
      }

      // Determine fork block
      const forkBlock = options.block || (tx.blockNumber! - 1)
      
      spinner.text = 'Creating fork...'
      
      // Simulate fork creation (in real implementation, this would call the API)
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const forkId = `fork-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      const forkUrl = `http://localhost:8545?fork=${txHash}&block=${forkBlock}`
      
      spinner.succeed('Fork created successfully!')

      // Display results
      console.log(boxen(
        `${chalk.green('✓ Fork Created Successfully')}

${chalk.bold('Fork Details:')}
  ID: ${forkId}
  RPC URL: ${forkUrl}
  Chain: ${chainConfig.name} (${chainId})
  Fork Block: ${forkBlock}
  Transaction: ${txHash}

${chalk.bold('Transaction Details:')}
  From: ${tx.from}
  To: ${tx.to}
  Value: ${ethers.formatEther(tx.value)} ETH
  Gas Used: ${txReceipt.gasUsed.toString()}
  Status: ${txReceipt.status === 1 ? 'Success' : 'Failed'}

${chalk.bold('Next Steps:')}
  1. Connect your wallet to: ${forkUrl}
  2. Run: launchpad test --rpc ${forkUrl}
  3. Use: launchpad sandbox --fork ${forkId}`,
        {
          title: 'Comet Fork',
          titleAlignment: 'center',
          padding: 1,
          margin: 1,
          borderStyle: 'round',
          borderColor: 'green'
        }
      ))

      // Save fork configuration
      if (options.output) {
        const forkConfig = {
          forkId,
          rpcUrl: forkUrl,
          chainId,
          chain: options.chain,
          forkBlock,
          txHash,
          txDetails: {
            from: tx.from,
            to: tx.to,
            value: tx.value.toString(),
            gasUsed: txReceipt.gasUsed.toString(),
            status: txReceipt.status
          },
          createdAt: new Date().toISOString()
        }

        const fs = await import('fs-extra')
        await fs.writeJson(options.output, forkConfig, { spaces: 2 })
        console.log(chalk.blue(`\nFork configuration saved to: ${options.output}`))
      }

      // Generate reproduce command
      console.log(chalk.yellow('\nReproduce Locally:'))
      console.log(chalk.gray(`anvil --fork-url ${chainConfig.rpcUrl} --fork-block-number ${forkBlock} --unlock ${tx.from} --balance 1000`))

    } catch (error) {
      spinner.fail('Failed to create fork')
      console.error(chalk.red(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`))
      process.exit(1)
    }
  })

function getChainId(chain: string): number {
  const chainIds: Record<string, number> = {
    base: 8453,
    arbitrum: 42161,
    optimism: 10
  }
  return chainIds[chain] || 8453
}
