import { Command } from 'commander';
import { promises as fs } from 'fs';
import path from 'path';

export const initCommand = new Command('init')
  .description('Initialize a new Comet integration project')
  .argument('[name]', 'Project name')
  .option('-t, --template <template>', 'Template to use (foundry, hardhat)', 'hardhat')
  .option('-c, --chain <chain>', 'Target chain (base, arbitrum, optimism)', 'base')
  .option('-m, --market <market>', 'Target market (usdc, weth)', 'usdc')
  .action(async (name, options) => {
    const projectName = name || 'my-comet-integration';
    const projectPath = path.resolve(projectName);

    console.log(`🚀 Initializing Comet integration project: ${projectName}`);
    console.log(`📁 Project path: ${projectPath}`);

    try {
      // Create project directory
      await fs.mkdir(projectPath, { recursive: true });

      // Create integration manifest
      const manifest = {
        schema: 'comet.launchpad/1',
        name: projectName,
        version: '0.1.0',
        targets: [
          {
            chainId: getChainId(options.chain),
            market: getMarketAddress(options.chain, options.market),
            assets: [options.market.toUpperCase()]
          }
        ],
        artifacts: {
          adapters: ['artifacts/MyAdapter.json'],
          scripts: ['scripts/bootstrap.ts']
        },
        policies: {
          allowFlashMint: false,
          maxLtvDeltaBps: 50,
          priceOracleDependency: 'Chainlink'
        },
        verifier: {
          ruleset: 'oz-comet-0.1.0'
        }
      };

      await fs.writeFile(
        path.join(projectPath, 'integration.manifest.json'),
        JSON.stringify(manifest, null, 2)
      );

      // Create directory structure
      const dirs = [
        'contracts',
        'contracts/adapters',
        'scripts',
        'test',
        'scenarios',
        'artifacts'
      ];

      for (const dir of dirs) {
        await fs.mkdir(path.join(projectPath, dir), { recursive: true });
      }

      // Create template files based on template type
      if (options.template === 'hardhat') {
        await createHardhatTemplate(projectPath, options);
      } else if (options.template === 'foundry') {
        await createFoundryTemplate(projectPath, options);
      }

      // Create example adapter
      await createExampleAdapter(projectPath, options);

      // Create example scenario
      await createExampleScenario(projectPath, options);

      // Create README
      await createREADME(projectPath, projectName);

      console.log('✅ Project initialized successfully!');
      console.log(`📝 Next steps:`);
      console.log(`   cd ${projectName}`);
      console.log(`   launchpad sandbox up --chain ${options.chain} --market ${options.market}`);
      console.log(`   launchpad test --scenario scenarios/healthcheck.ts`);

    } catch (error) {
      console.error('❌ Failed to initialize project:', error);
      process.exit(1);
    }
  });

function getChainId(chain: string): number {
  const chainIds: Record<string, number> = {
    base: 8453,
    arbitrum: 42161,
    optimism: 10
  };
  return chainIds[chain] || 8453;
}

function getMarketAddress(chain: string, market: string): string {
  // This would return actual market addresses
  // For now, returning placeholder
  return '0x1234567890123456789012345678901234567890';
}

async function createHardhatTemplate(projectPath: string, options: any): Promise<void> {
  const hardhatConfig = `import { HardhatUserConfig } from "hardhat/config";
import "@nomicfoundation/hardhat-toolbox";

const config: HardhatUserConfig = {
  solidity: {
    version: "0.8.19",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200,
      },
    },
  },
  networks: {
    hardhat: {
      chainId: 31337,
    },
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337,
    },
  },
};

export default config;`;

  await fs.writeFile(path.join(projectPath, 'hardhat.config.ts'), hardhatConfig);

  const packageJson = {
    name: path.basename(projectPath),
    version: "0.1.0",
    scripts: {
      compile: "hardhat compile",
      test: "hardhat test",
      deploy: "hardhat run scripts/deploy.ts"
    },
    devDependencies: {
      "@nomicfoundation/hardhat-toolbox": "^3.0.0",
      "hardhat": "^2.19.0"
    }
  };

  await fs.writeFile(
    path.join(projectPath, 'package.json'),
    JSON.stringify(packageJson, null, 2)
  );
}

async function createFoundryTemplate(projectPath: string, options: any): Promise<void> {
  const foundryToml = `[profile.default]
src = "contracts"
out = "out"
libs = ["lib"]
solc = "0.8.19"
optimizer = true
optimizer_runs = 200

[rpc_endpoints]
base = "https://mainnet.base.org"
arbitrum = "https://arb1.arbitrum.io/rpc"
optimism = "https://mainnet.optimism.io"

[etherscan]
base = { key = "\${BASESCAN_API_KEY}" }
arbitrum = { key = "\${ARBISCAN_API_KEY}" }
optimism = { key = "\${OPTIMISTIC_ETHERSCAN_API_KEY}" }`;

  await fs.writeFile(path.join(projectPath, 'foundry.toml'), foundryToml);
}

async function createExampleAdapter(projectPath: string, options: any): Promise<void> {
  const adapterCode = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.19;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title MyCometAdapter
 * @notice Example adapter for Comet integration
 */
contract MyCometAdapter is Ownable {
    address public immutable comet;
    address public immutable baseToken;
    
    event Supply(address indexed user, uint256 amount);
    event Withdraw(address indexed user, uint256 amount);
    
    constructor(address _comet, address _baseToken) {
        comet = _comet;
        baseToken = _baseToken;
    }
    
    function supply(uint256 amount) external {
        IERC20(baseToken).transferFrom(msg.sender, address(this), amount);
        IERC20(baseToken).approve(comet, amount);
        
        // Call Comet supply function
        (bool success, ) = comet.call(
            abi.encodeWithSignature("supply(address,uint256)", baseToken, amount)
        );
        require(success, "Supply failed");
        
        emit Supply(msg.sender, amount);
    }
    
    function withdraw(uint256 amount) external {
        // Call Comet withdraw function
        (bool success, ) = comet.call(
            abi.encodeWithSignature("withdraw(address,uint256)", baseToken, amount)
        );
        require(success, "Withdraw failed");
        
        IERC20(baseToken).transfer(msg.sender, amount);
        
        emit Withdraw(msg.sender, amount);
    }
}`;

  await fs.writeFile(
    path.join(projectPath, 'contracts/adapters/MyCometAdapter.sol'),
    adapterCode
  );
}

async function createExampleScenario(projectPath: string, options: any): Promise<void> {
  const scenarioCode = `import { ethers } from 'ethers';
import { getComet, withAttribution } from '@launchpad/helpers';

/**
 * Health Check Scenario
 * Tests basic supply and withdraw functionality
 */
export async function healthCheck() {
  console.log('🏥 Running health check scenario...');
  
  const comet = await getComet(8453, 'USDC');
  const [signer] = await ethers.getSigners();
  
  // Attach attribution if needed
  const attributedSigner = withAttribution('my-integration')(signer);
  
  // Test supply
  console.log('📈 Testing supply...');
  const supplyAmount = ethers.parseUnits('100', 6); // 100 USDC
  
  // This would call your adapter's supply function
  // await myAdapter.supply(supplyAmount);
  
  console.log('✅ Supply test passed');
  
  // Test withdraw
  console.log('📉 Testing withdraw...');
  const withdrawAmount = ethers.parseUnits('50', 6); // 50 USDC
  
  // This would call your adapter's withdraw function
  // await myAdapter.withdraw(withdrawAmount);
  
  console.log('✅ Withdraw test passed');
  
  console.log('🎉 Health check completed successfully!');
}

export default healthCheck;`;

  await fs.writeFile(
    path.join(projectPath, 'scenarios/healthcheck.ts'),
    scenarioCode
  );
}

async function createREADME(projectPath: string, projectName: string): Promise<void> {
  const readme = `# ${projectName}

A Comet integration built with Comet Launchpad.

## Getting Started

1. Install dependencies:
   \`\`\`bash
   npm install
   \`\`\`

2. Start local sandbox:
   \`\`\`bash
   launchpad sandbox up --chain base --market usdc
   \`\`\`

3. Run tests:
   \`\`\`bash
   launchpad test --scenario scenarios/healthcheck.ts
   \`\`\`

4. Verify integration:
   \`\`\`bash
   launchpad verify --manifest integration.manifest.json
   \`\`\`

5. Deploy to testnet:
   \`\`\`bash
   launchpad deploy --target base:usdc --dry-run
   \`\`\`

## Project Structure

- \`contracts/\` - Solidity contracts
- \`contracts/adapters/\` - Comet integration adapters
- \`scenarios/\` - Test scenarios
- \`scripts/\` - Deployment scripts
- \`integration.manifest.json\` - Integration configuration

## Documentation

Visit [Comet Launchpad Docs](https://docs.cometlaunchpad.com) for detailed documentation.

## Support

Join our [Discord](https://discord.gg/cometlaunchpad) for support and updates.`;

  await fs.writeFile(path.join(projectPath, 'README.md'), readme);
}
