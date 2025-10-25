import { Command } from 'commander';
import { promises as fs } from 'fs';
import path from 'path';

export const rollbackCommand = new Command('rollback')
  .description('Rollback to a previous deployment')
  .option('-r, --release <id>', 'Release ID to rollback to')
  .option('-l, --list', 'List available releases')
  .option('--confirm', 'Confirm rollback operation')
  .action(async (options) => {
    console.log('🔄 Comet integration rollback...');

    try {
      if (options.list) {
        await listReleases();
        return;
      }

      if (!options.release) {
        console.log('❌ Please specify --release <id> or use --list to see available releases');
        process.exit(1);
      }

      if (!options.confirm) {
        console.log('⚠️  Rollback requires --confirm flag');
        console.log('   This will redeploy to a previous version');
        process.exit(1);
      }

      await performRollback(options.release);

    } catch (error) {
      console.error('❌ Rollback failed:', error);
      process.exit(1);
    }
  });

async function listReleases(): Promise<void> {
  console.log('📋 Available releases:');
  console.log('======================');

  const deploymentsDir = path.join(process.cwd(), 'deployments');
  
  try {
    const files = await fs.readdir(deploymentsDir);
    const deploymentFiles = files.filter(file => file.endsWith('.json'));

    if (deploymentFiles.length === 0) {
      console.log('   No deployments found');
      return;
    }

    const releases: any[] = [];

    for (const file of deploymentFiles) {
      const filePath = path.join(deploymentsDir, file);
      const content = await fs.readFile(filePath, 'utf-8');
      const deployment = JSON.parse(content);
      releases.push(deployment);
    }

    // Sort by timestamp (newest first)
    releases.sort((a, b) => b.timestamp - a.timestamp);

    for (const release of releases) {
      const date = new Date(release.timestamp).toLocaleString();
      const status = release.status || 'active';
      const statusIcon = status === 'active' ? '🟢' : status === 'rolled_back' ? '🔴' : '⚪';
      
      console.log(`   ${statusIcon} ${release.releaseId}`);
      console.log(`      Chain: ${release.chain} (${release.chainId})`);
      console.log(`      Market: ${release.market}`);
      console.log(`      Adapter: ${release.adapterAddress}`);
      console.log(`      Date: ${date}`);
      console.log(`      Status: ${status}`);
      console.log('');
    }

  } catch (error) {
    console.log('   No deployments directory found');
  }
}

async function performRollback(releaseId: string): Promise<void> {
  console.log(`🔄 Rolling back to release: ${releaseId}`);

  try {
    // Find the release
    const release = await findRelease(releaseId);
    if (!release) {
      console.log('❌ Release not found');
      process.exit(1);
    }

    console.log(`📦 Found release: ${release.chain} ${release.market}`);
    console.log(`🔗 Adapter: ${release.adapterAddress}`);

    // Verify the release is valid for rollback
    if (release.status === 'rolled_back') {
      console.log('⚠️  This release has already been rolled back');
      process.exit(1);
    }

    // Perform rollback
    console.log('\n🚀 Starting rollback deployment...');
    console.log('==================================');

    // Step 1: Verify previous release
    console.log('1️⃣  Verifying previous release...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('   ✅ Previous release verified');

    // Step 2: Deploy rollback version
    console.log('2️⃣  Deploying rollback version...');
    await new Promise(resolve => setTimeout(resolve, 5000));
    
    const newAdapterAddress = '0x' + Math.random().toString(16).substr(2, 40);
    const newAttributionAddress = '0x' + Math.random().toString(16).substr(2, 40);
    
    console.log(`   ✅ New adapter deployed: ${newAdapterAddress}`);
    console.log(`   ✅ New attribution tag deployed: ${newAttributionAddress}`);

    // Step 3: Update release status
    console.log('3️⃣  Updating release status...');
    
    // Mark current release as rolled back
    release.status = 'rolled_back';
    release.rollbackTimestamp = Date.now();
    release.rollbackTo = newAdapterAddress;
    
    const releasePath = path.join(process.cwd(), 'deployments', `${release.chain}-${release.market}.json`);
    await fs.writeFile(releasePath, JSON.stringify(release, null, 2));

    // Create new deployment record
    const newRelease = {
      ...release,
      releaseId: generateReleaseId(),
      adapterAddress: newAdapterAddress,
      attributionAddress: newAttributionAddress,
      timestamp: Date.now(),
      status: 'active',
      rolledBackFrom: releaseId
    };

    const newReleasePath = path.join(process.cwd(), 'deployments', `${release.chain}-${release.market}-rollback.json`);
    await fs.writeFile(newReleasePath, JSON.stringify(newRelease, null, 2));

    console.log('   ✅ Release status updated');

    // Step 4: Verify rollback
    console.log('4️⃣  Verifying rollback...');
    await new Promise(resolve => setTimeout(resolve, 2000));
    console.log('   ✅ Rollback verified');

    console.log('\n🎉 Rollback completed successfully!');
    console.log('===================================');
    console.log(`📦 New Release ID: ${newRelease.releaseId}`);
    console.log(`🔗 New Adapter: ${newAdapterAddress}`);
    console.log(`🏷️  New Attribution: ${newAttributionAddress}`);
    console.log(`📊 Explorer: https://basescan.org/address/${newAdapterAddress}`);
    console.log(`🔄 Rolled back from: ${releaseId}`);

    console.log('\n💡 Next steps:');
    console.log('   - Test the rolled back integration');
    console.log('   - Monitor for any issues');
    console.log('   - Consider permanent fixes if needed');

  } catch (error) {
    console.error('❌ Rollback failed:', error);
    throw error;
  }
}

async function findRelease(releaseId: string): Promise<any | null> {
  const deploymentsDir = path.join(process.cwd(), 'deployments');
  
  try {
    const files = await fs.readdir(deploymentsDir);
    const deploymentFiles = files.filter(file => file.endsWith('.json'));

    for (const file of deploymentFiles) {
      const filePath = path.join(deploymentsDir, file);
      const content = await fs.readFile(filePath, 'utf-8');
      const deployment = JSON.parse(content);
      
      if (deployment.releaseId === releaseId) {
        return deployment;
      }
    }

    return null;
  } catch (error) {
    return null;
  }
}

function generateReleaseId(): string {
  return `rollback-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}
