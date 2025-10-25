import { Command } from 'commander'
import chalk from 'chalk'
import ora from 'ora'
import boxen from 'boxen'
import { spawn } from 'child_process'
import { promises as fs } from 'fs'
import path from 'path'

export const reproduceCommand = new Command('reproduce')
  .description('Reproduce an error locally with exact commands')
  .argument('<error>', 'Error message or error ID to reproduce')
  .option('-f, --fork <forkId>', 'Fork ID to use for reproduction')
  .option('-c, --chain <chain>', 'Chain to reproduce on', 'base')
  .option('-b, --block <block>', 'Block number to fork from')
  .option('--dry-run', 'Show commands without executing')
  .action(async (error, options) => {
    const spinner = ora('Analyzing error...').start()

    try {
      // Parse error to extract reproduction details
      const errorDetails = await parseError(error)
      
      spinner.text = 'Generating reproduction commands...'
      
      // Generate reproduction commands
      const commands = generateReproductionCommands(errorDetails, options)
      
      spinner.succeed('Reproduction commands generated!')

      // Display reproduction instructions
      console.log(boxen(
        `${chalk.green('✓ Reproduction Commands Generated')}

${chalk.bold('Error Details:')}
  Type: ${errorDetails.type}
  Location: ${errorDetails.location}
  Context: ${errorDetails.context}

${chalk.bold('Reproduction Commands:')}
${commands.map((cmd, index) => `  ${index + 1}. ${chalk.cyan(cmd)}`).join('\n')}

${chalk.bold('Environment Setup:')}
  Fork URL: ${errorDetails.forkUrl}
  Chain: ${options.chain}
  Block: ${errorDetails.blockNumber || 'latest'}`,
        {
          title: 'Error Reproduction',
          titleAlignment: 'center',
          padding: 1,
          margin: 1,
          borderStyle: 'round',
          borderColor: 'yellow'
        }
      ))

      if (options.dryRun) {
        console.log(chalk.yellow('\nDry run mode - commands not executed'))
        return
      }

      // Execute reproduction commands
      console.log(chalk.blue('\nExecuting reproduction commands...\n'))
      
      for (let i = 0; i < commands.length; i++) {
        const command = commands[i]
        console.log(chalk.cyan(`\n[${i + 1}/${commands.length}] ${command}`))
        
        await executeCommand(command)
      }

      console.log(chalk.green('\n✓ Reproduction completed!'))

    } catch (error) {
      spinner.fail('Failed to generate reproduction commands')
      console.error(chalk.red(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`))
      process.exit(1)
    }
  })

interface ErrorDetails {
  type: string
  location: string
  context: string
  forkUrl?: string
  blockNumber?: number
  commands: string[]
}

async function parseError(error: string): Promise<ErrorDetails> {
  // In a real implementation, this would parse error messages to extract:
  // - Error type and location
  // - Fork configuration
  // - Required commands
  
  // For now, return mock data
  return {
    type: 'VerificationError',
    location: 'contracts/MyAdapter.sol:45',
    context: 'Reentrancy protection check failed',
    forkUrl: 'http://localhost:8545',
    blockNumber: 18500000,
    commands: []
  }
}

function generateReproductionCommands(errorDetails: ErrorDetails, options: any): string[] {
  const commands: string[] = []
  
  // Add fork setup command
  if (errorDetails.forkUrl) {
    commands.push(`anvil --fork-url ${errorDetails.forkUrl} --fork-block-number ${errorDetails.blockNumber || 'latest'}`)
  }
  
  // Add compilation command
  commands.push('forge build')
  
  // Add test command
  commands.push('forge test --match-test testMyAdapter')
  
  // Add verification command
  commands.push('launchpad verify --manifest integration.manifest.json')
  
  // Add specific error reproduction
  if (errorDetails.type === 'VerificationError') {
    commands.push(`launchpad verify --rule ${errorDetails.location} --explain`)
  }
  
  return commands
}

async function executeCommand(command: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const [cmd, ...args] = command.split(' ')
    const child = spawn(cmd, args, {
      stdio: 'inherit',
      shell: true
    })
    
    child.on('close', (code) => {
      if (code === 0) {
        resolve()
      } else {
        reject(new Error(`Command failed with exit code ${code}`))
      }
    })
    
    child.on('error', (error) => {
      reject(error)
    })
  })
}
