#!/usr/bin/env node

import { Command } from 'commander';
import { initCommand } from './commands/init';
import { sandboxCommand } from './commands/sandbox';
import { testCommand } from './commands/test';
import { verifyCommand } from './commands/verify';
import { deployCommand } from './commands/deploy';
import { rollbackCommand } from './commands/rollback';

const program = new Command();

program
  .name('launchpad')
  .description('Comet Launchpad CLI - Deploy, test, and verify Compound V3 integrations')
  .version('1.0.0');

// Add commands
program.addCommand(initCommand);
program.addCommand(sandboxCommand);
program.addCommand(testCommand);
program.addCommand(verifyCommand);
program.addCommand(deployCommand);
program.addCommand(rollbackCommand);

// Global options
program
  .option('-v, --verbose', 'Enable verbose logging')
  .option('--config <path>', 'Path to config file')
  .option('--network <network>', 'Network to use (hardhat, localhost, base, etc.)');

program.parse();

export { program };
