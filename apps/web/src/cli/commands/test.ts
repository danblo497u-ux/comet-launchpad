import { Command } from 'commander';
import { spawn } from 'child_process';
import { promises as fs } from 'fs';
import path from 'path';

export const testCommand = new Command('test')
  .description('Run integration tests and scenarios')
  .option('-s, --scenario <path>', 'Path to scenario file')
  .option('-a, --all', 'Run all scenarios')
  .option('--rpc <url>', 'RPC URL for testing', 'http://localhost:8545')
  .option('--gas-report', 'Generate gas usage report')
  .action(async (options) => {
    console.log('🧪 Running Comet integration tests...');

    try {
      if (options.all) {
        await runAllScenarios(options);
      } else if (options.scenario) {
        await runScenario(options.scenario, options);
      } else {
        console.log('❌ Please specify --scenario or --all');
        process.exit(1);
      }
    } catch (error) {
      console.error('❌ Test failed:', error);
      process.exit(1);
    }
  });

async function runAllScenarios(options: any): Promise<void> {
  const scenariosDir = path.join(process.cwd(), 'scenarios');
  
  try {
    const files = await fs.readdir(scenariosDir);
    const scenarioFiles = files.filter(file => file.endsWith('.ts') || file.endsWith('.js'));
    
    if (scenarioFiles.length === 0) {
      console.log('⚠️  No scenario files found in scenarios/ directory');
      return;
    }

    console.log(`📁 Found ${scenarioFiles.length} scenario(s)`);
    
    const results: any[] = [];
    
    for (const file of scenarioFiles) {
      const scenarioPath = path.join(scenariosDir, file);
      console.log(`\n🔄 Running ${file}...`);
      
      const result = await runScenario(scenarioPath, options);
      results.push({ file, ...result });
    }

    // Print summary
    console.log('\n📊 Test Summary:');
    console.log('================');
    
    const passed = results.filter(r => r.status === 'pass').length;
    const failed = results.filter(r => r.status === 'fail').length;
    const skipped = results.filter(r => r.status === 'skip').length;
    
    console.log(`✅ Passed: ${passed}`);
    console.log(`❌ Failed: ${failed}`);
    console.log(`⏭️  Skipped: ${skipped}`);
    
    if (failed > 0) {
      console.log('\n❌ Some tests failed:');
      results.filter(r => r.status === 'fail').forEach(r => {
        console.log(`  - ${r.file}: ${r.error}`);
      });
      process.exit(1);
    } else {
      console.log('\n🎉 All tests passed!');
    }

  } catch (error) {
    console.error('❌ Failed to run scenarios:', error);
    throw error;
  }
}

async function runScenario(scenarioPath: string, options: any): Promise<{ status: string; error?: string; gasUsed?: number }> {
  const startTime = Date.now();
  
  try {
    // Check if scenario file exists
    await fs.access(scenarioPath);
    
    // Run the scenario using ts-node or similar
    const result = await new Promise<{ status: string; error?: string; gasUsed?: number }>((resolve) => {
      const child = spawn('npx', ['ts-node', scenarioPath], {
        stdio: 'pipe',
        env: {
          ...process.env,
          RPC_URL: options.rpc,
          GAS_REPORT: options.gasReport ? 'true' : 'false'
        }
      });

      let output = '';
      let errorOutput = '';

      child.stdout?.on('data', (data) => {
        output += data.toString();
        process.stdout.write(data);
      });

      child.stderr?.on('data', (data) => {
        errorOutput += data.toString();
        process.stderr.write(data);
      });

      child.on('close', (code) => {
        const duration = Date.now() - startTime;
        
        if (code === 0) {
          resolve({
            status: 'pass',
            gasUsed: extractGasUsed(output)
          });
        } else {
          resolve({
            status: 'fail',
            error: errorOutput || 'Unknown error'
          });
        }
      });

      child.on('error', (error) => {
        resolve({
          status: 'fail',
          error: error.message
        });
      });
    });

    const duration = Date.now() - startTime;
    console.log(`⏱️  Duration: ${duration}ms`);
    
    if (result.gasUsed) {
      console.log(`⛽ Gas used: ${result.gasUsed.toLocaleString()}`);
    }

    return result;

  } catch (error) {
    return {
      status: 'fail',
      error: error instanceof Error ? error.message : 'Unknown error'
    };
  }
}

function extractGasUsed(output: string): number | undefined {
  // Extract gas usage from output
  const gasMatch = output.match(/Gas used: ([\d,]+)/);
  if (gasMatch) {
    return parseInt(gasMatch[1].replace(/,/g, ''));
  }
  return undefined;
}
