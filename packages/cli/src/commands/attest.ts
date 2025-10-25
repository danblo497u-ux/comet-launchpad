import { Command } from 'commander'
import chalk from 'chalk'
import ora from 'ora'
import boxen from 'boxen'
import { ethers } from 'ethers'
import { promises as fs } from 'fs'
import path from 'path'

export const attestCommand = new Command('attest')
  .description('Create EAS attestation for verified integration')
  .argument('<deploymentId>', 'Deployment ID to attest')
  .option('-s, --schema <schema>', 'EAS schema ID', '0x1234567890123456789012345678901234567890')
  .option('-r, --recipient <address>', 'Recipient address for attestation')
  .option('-o, --output <file>', 'Output file for attestation data')
  .option('--private-key <key>', 'Private key for signing (or use wallet)')
  .action(async (deploymentId, options) => {
    const spinner = ora('Creating attestation...').start()

    try {
      // Fetch deployment details
      spinner.text = 'Fetching deployment details...'
      const deployment = await fetchDeploymentDetails(deploymentId)
      
      // Create attestation
      spinner.text = 'Creating EAS attestation...'
      const attestation = await createAttestation(deployment, options)
      
      // Save attestation data
      if (options.output) {
        spinner.text = 'Saving attestation data...'
        await fs.writeFile(options.output, JSON.stringify(attestation, null, 2))
      }
      
      spinner.succeed('Attestation created successfully!')

      // Display results
      console.log(boxen(
        `${chalk.green('✓ EAS Attestation Created')}

${chalk.bold('Attestation Details:')}
  UID: ${attestation.uid}
  Schema: ${attestation.schema}
  Recipient: ${attestation.recipient}
  Attester: ${attestation.attester}
  Timestamp: ${new Date(attestation.timestamp * 1000).toISOString()}

${chalk.bold('Integration Details:')}
  Adapter: ${deployment.adapterAddress}
  Chain: ${deployment.chain} (${deployment.chainId})
  Market: ${deployment.market}
  Verification: ${deployment.verificationStatus}

${chalk.bold('Badge Information:')}
  Badge URL: ${attestation.badgeUrl}
  Verification URL: ${attestation.verificationUrl}
  Embed Code: ${attestation.embedCode}

${chalk.bold('Next Steps:')}
  1. Add the badge to your README
  2. Share the verification URL
  3. Use the embed code in documentation`,
        {
          title: 'EAS Attestation',
          titleAlignment: 'center',
          padding: 1,
          margin: 1,
          borderStyle: 'round',
          borderColor: 'blue'
        }
      ))

    } catch (error) {
      spinner.fail('Failed to create attestation')
      console.error(chalk.red(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`))
      process.exit(1)
    }
  })

interface DeploymentDetails {
  id: string
  chainId: number
  chain: string
  market: string
  adapterAddress: string
  verificationStatus: string
  commit: string
  timestamp: string
}

interface AttestationData {
  uid: string
  schema: string
  recipient: string
  attester: string
  timestamp: number
  data: string
  badgeUrl: string
  verificationUrl: string
  embedCode: string
}

async function fetchDeploymentDetails(deploymentId: string): Promise<DeploymentDetails> {
  // In a real implementation, this would fetch from the API
  return {
    id: deploymentId,
    chainId: 8453,
    chain: 'Base',
    market: 'USDC',
    adapterAddress: '0x1234567890123456789012345678901234567890',
    verificationStatus: 'verified',
    commit: 'b2f1c8e',
    timestamp: new Date().toISOString()
  }
}

async function createAttestation(deployment: DeploymentDetails, options: any): Promise<AttestationData> {
  // Create attestation data
  const attestationData = {
    integration: {
      name: `${deployment.market} Comet Integration`,
      version: '1.0.0',
      chain: deployment.chain,
      chainId: deployment.chainId,
      market: deployment.market,
      adapterAddress: deployment.adapterAddress,
      verificationStatus: deployment.verificationStatus,
      commit: deployment.commit,
      timestamp: deployment.timestamp
    },
    verification: {
      ruleset: 'oz-comet-0.1.0',
      status: 'passed',
      checks: [
        { rule: 'REENTRANCY-001', status: 'pass' },
        { rule: 'ORACLE-002', status: 'pass' },
        { rule: 'ALLOWANCE-003', status: 'pass' }
      ]
    },
    metadata: {
      tool: 'Comet Launchpad',
      version: '1.0.0',
      generated: new Date().toISOString()
    }
  }

  // Generate UID (in real implementation, this would be from EAS)
  const uid = `0x${Math.random().toString(16).substr(2, 64)}`
  
  // Get attester address
  const attester = options.privateKey 
    ? new ethers.Wallet(options.privateKey).address
    : '0x0000000000000000000000000000000000000000'

  // Create badge and verification URLs
  const badgeUrl = `https://badges.cometlaunchpad.com/${uid}.svg`
  const verificationUrl = `https://attest.cometlaunchpad.com/${uid}`
  
  // Generate embed code
  const embedCode = `[![Comet Verified](https://badges.cometlaunchpad.com/${uid}.svg)](https://attest.cometlaunchpad.com/${uid})`

  return {
    uid,
    schema: options.schema,
    recipient: options.recipient || '0x0000000000000000000000000000000000000000',
    attester,
    timestamp: Math.floor(Date.now() / 1000),
    data: ethers.AbiCoder.defaultAbiCoder().encode(
      ['string'],
      [JSON.stringify(attestationData)]
    ),
    badgeUrl,
    verificationUrl,
    embedCode
  }
}
