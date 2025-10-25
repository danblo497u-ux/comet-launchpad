import { Command } from 'commander';
import { promises as fs } from 'fs';
import { VerificationEngine } from '../../services/verification-engine';
import { IntegrationManifest } from '../../types';

export const verifyCommand = new Command('verify')
  .description('Verify integration against security rules and best practices')
  .option('-m, --manifest <path>', 'Path to integration manifest', 'integration.manifest.json')
  .option('-o, --output <path>', 'Output path for verification report')
  .option('--ruleset <ruleset>', 'Ruleset to use for verification', 'oz-comet-0.1.0')
  .option('--format <format>', 'Output format (json, sarif, junit)', 'json')
  .action(async (options) => {
    console.log('🔍 Verifying Comet integration...');
    console.log(`📋 Manifest: ${options.manifest}`);
    console.log(`📏 Ruleset: ${options.ruleset}`);

    try {
      // Load manifest
      const manifestPath = path.resolve(options.manifest);
      const manifestContent = await fs.readFile(manifestPath, 'utf-8');
      const manifest: IntegrationManifest = JSON.parse(manifestContent);

      console.log(`📦 Integration: ${manifest.name} v${manifest.version}`);
      console.log(`🎯 Targets: ${manifest.targets.length} chain(s)`);

      // Load source code and artifacts
      const sourceCode = await loadSourceCode();
      const artifacts = await loadArtifacts();

      // Run verification
      const verificationEngine = VerificationEngine.getInstance();
      const report = await verificationEngine.verifyIntegration(manifest, sourceCode, artifacts);

      // Print results
      printVerificationResults(report);

      // Save report
      const outputPath = options.output || `verification-report.${options.format}`;
      await saveReport(report, outputPath, options.format);

      // Check if verification passed
      const failedRules = report.results.filter(r => r.status === 'fail');
      if (failedRules.length > 0) {
        console.log(`\n❌ Verification failed: ${failedRules.length} rule(s) failed`);
        process.exit(1);
      } else {
        console.log('\n✅ Verification passed! All rules satisfied.');
      }

    } catch (error) {
      console.error('❌ Verification failed:', error);
      process.exit(1);
    }
  });

async function loadSourceCode(): Promise<string> {
  // Load all Solidity files
  const contractsDir = path.join(process.cwd(), 'contracts');
  let sourceCode = '';

  try {
    const files = await fs.readdir(contractsDir, { recursive: true });
    const solidityFiles = files.filter((file: string) => file.endsWith('.sol'));

    for (const file of solidityFiles) {
      const filePath = path.join(contractsDir, file);
      const content = await fs.readFile(filePath, 'utf-8');
      sourceCode += `\n// ${file}\n${content}\n`;
    }
  } catch (error) {
    console.warn('⚠️  Could not load source code:', error);
  }

  return sourceCode;
}

async function loadArtifacts(): Promise<any[]> {
  // Load compiled artifacts
  const artifactsDir = path.join(process.cwd(), 'artifacts');
  const artifacts: any[] = [];

  try {
    const files = await fs.readdir(artifactsDir, { recursive: true });
    const jsonFiles = files.filter((file: string) => file.endsWith('.json'));

    for (const file of jsonFiles) {
      const filePath = path.join(artifactsDir, file);
      const content = await fs.readFile(filePath, 'utf-8');
      const artifact = JSON.parse(content);
      artifacts.push(artifact);
    }
  } catch (error) {
    console.warn('⚠️  Could not load artifacts:', error);
  }

  return artifacts;
}

function printVerificationResults(report: any): void {
  console.log('\n📊 Verification Results:');
  console.log('========================');

  const passed = report.results.filter((r: any) => r.status === 'pass').length;
  const failed = report.results.filter((r: any) => r.status === 'fail').length;
  const warnings = report.results.filter((r: any) => r.status === 'warn').length;

  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`⚠️  Warnings: ${warnings}`);

  console.log('\n📋 Detailed Results:');
  console.log('====================');

  for (const result of report.results) {
    const icon = result.status === 'pass' ? '✅' : result.status === 'warn' ? '⚠️' : '❌';
    const severity = result.severity ? ` [${result.severity.toUpperCase()}]` : '';
    
    console.log(`${icon} ${result.rule}${severity}`);
    if (result.details) {
      console.log(`   ${result.details}`);
    }
  }

  if (report.gas && report.gas.length > 0) {
    console.log('\n⛽ Gas Analysis:');
    console.log('===============');
    
    for (const gas of report.gas) {
      console.log(`${gas.action}: avg=${gas.avg.toLocaleString()}, max=${gas.max.toLocaleString()}, min=${gas.min.toLocaleString()}`);
    }
  }
}

async function saveReport(report: any, outputPath: string, format: string): Promise<void> {
  let content: string;

  switch (format) {
    case 'sarif':
      content = convertToSARIF(report);
      break;
    case 'junit':
      content = convertToJUnit(report);
      break;
    case 'json':
    default:
      content = JSON.stringify(report, null, 2);
      break;
  }

  await fs.writeFile(outputPath, content);
  console.log(`\n💾 Report saved to: ${outputPath}`);
}

function convertToSARIF(report: any): string {
  // Convert to SARIF format for code scanning tools
  const sarif = {
    $schema: "https://raw.githubusercontent.com/oasis-tcs/sarif-spec/master/Schemata/sarif-schema.json",
    version: "2.1.0",
    runs: [{
      tool: {
        driver: {
          name: "Comet Launchpad Verifier",
          version: "1.0.0"
        }
      },
      results: report.results.map((result: any) => ({
        ruleId: result.rule,
        level: result.status === 'fail' ? 'error' : result.status === 'warn' ? 'warning' : 'note',
        message: {
          text: result.details || `${result.rule} ${result.status}`
        }
      }))
    }]
  };

  return JSON.stringify(sarif, null, 2);
}

function convertToJUnit(report: any): string {
  // Convert to JUnit XML format
  const passed = report.results.filter((r: any) => r.status === 'pass').length;
  const failed = report.results.filter((r: any) => r.status === 'fail').length;
  const warnings = report.results.filter((r: any) => r.status === 'warn').length;

  let xml = `<?xml version="1.0" encoding="UTF-8"?>
<testsuite name="Comet Integration Verification" tests="${report.results.length}" failures="${failed}" warnings="${warnings}" time="0">
`;

  for (const result of report.results) {
    const status = result.status === 'pass' ? 'success' : 'failure';
    xml += `  <testcase name="${result.rule}" classname="Verification" status="${status}">`;
    
    if (result.status !== 'pass') {
      xml += `\n    <${result.status === 'fail' ? 'failure' : 'warning'} message="${result.details || 'Rule failed'}">`;
      xml += `\n      ${result.details || 'Rule failed'}`;
      xml += `\n    </${result.status === 'fail' ? 'failure' : 'warning'}>`;
    }
    
    xml += `\n  </testcase>\n`;
  }

  xml += `</testsuite>`;

  return xml;
}
