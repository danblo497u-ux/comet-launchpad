# Comet Launchpad

> **A deployable, production-grade integration sandbox that lets any developer or team spin up, test, and go live with Compound V3-powered dapps in hours — not weeks.**

[![Comet Verified](https://badges.cometlaunchpad.com/verified.svg)](https://attest.cometlaunchpad.com/verified)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![TypeScript](https://img.shields.io/badge/%3C%2F%3E-TypeScript-%230074c1)](https://www.typescriptlang.org/)

## 🚀 What Makes This "Best-in-Class"

Comet Launchpad isn't just another SDK or dashboard. It's a **complete development platform** that rivals the best launchpads in the space:

### ✨ **Beyond Parity UX Features**

- **🔀 Fork-from-TX**: Paste any transaction hash → instant fork at pre-state with diff view
- **🍳 Recipe Gallery**: One-click examples (liquidation sim, leverage loop, migrator) with best-practice code
- **🟢 Green-Path Wizard**: Left sidebar turns green as you pass gates (Sandbox → Tests → Verify → Simulate → Deploy)
- **🛡️ Rule Explainers**: Every security check has "Explain" + "Fix" with auto-patch for common issues
- **🏆 EAS Attestations**: Successful deploys mint verifiable badges you can embed in docs
- **🔧 One-Click Explorer Fix**: Auto-infer remappings/optimizer settings and retry verification
- **📋 Auto-Generated Release Notes**: Permanent links with comprehensive deployment details
- **🔄 Reproduce Locally**: Every error shows exact `anvil/forge` commands to reproduce

### 🏗️ **Production-Grade Architecture**

- **Monorepo**: pnpm + Turborepo for optimal DX
- **Multi-chain**: Base, Arbitrum, Optimism, Scroll (testnet + mainnet)
- **Security-first**: OpenZeppelin-compatible verification engine
- **Observability**: Built-in monitoring, alerting, and telemetry
- **CI/CD**: GitHub Actions templates for automated deployments

## 🎯 Core Product Flows

### 1. **Create** → Pick chain/market → Name project
```bash
launchpad init my-integration --chain base --market usdc --template hardhat
```

### 2. **Sandbox** → Instant fork, faucet, scaffolded scenarios
```bash
launchpad sandbox up --chain base --market usdc
# Get instant RPC URL with seeded accounts and test tokens
```

### 3. **Test** → Run scenarios, see live state/health/gas, fix failures
```bash
launchpad test --scenario scenarios/healthcheck.ts
# Streaming logs, test tree, triage panel with repro commands
```

### 4. **Verify** → Pre-check report (OZ-style rules), shareable artifact link
```bash
launchpad verify --manifest integration.manifest.json
# SARIF/JUnit output, rule explainers, auto-fix suggestions
```

### 5. **Simulate** → Tenderly-style dry-run on target markets
```bash
launchpad simulate --target base:usdc --dry-run
# State diffs, calldata analysis, revert reason surfacing
```

### 6. **Deploy** → One-click deploy + explorer verify
```bash
launchpad deploy --target base:usdc --confirm
# Auto-verification, monitoring setup, rollback capabilities
```

### 7. **Observe** → Monitors, alerts, rollbacks
```bash
launchpad monitor --setup
# Health factor alerts, gas price monitoring, liquidation tracking
```

## 🛠️ Advanced Features

### Fork-from-Transaction
```bash
# Fork from any transaction with diff view
launchpad fork-from-tx 0x1234... --chain base --output fork-config.json

# Get exact reproduce command
launchpad reproduce "VerificationError: REENTRANCY-001 failed"
```

### Recipe Gallery
```bash
# Browse and download best-practice examples
launchpad recipes --category liquidation
launchpad recipes --download leverage-loop
```

### EAS Attestations
```bash
# Create verifiable attestation for verified integration
launchpad attest deployment-123 --schema 0x1234... --recipient 0x5678...

# Get embeddable badge
[![Comet Verified](https://badges.cometlaunchpad.com/attestation-uid.svg)](https://attest.cometlaunchpad.com/attestation-uid)
```

### Auto-Generated Release Notes
```bash
# Generate comprehensive release notes
launchpad release-notes deployment-123 --template detailed --output RELEASE_NOTES.md

# Get permanent shareable link
https://launchpad.comet.com/releases/deployment-123
```

## 📊 Monitoring & Observability

### Real-time Dashboard
- **Health Factor Monitoring**: Live tracking with configurable alerts
- **Gas Price Analysis**: Cost optimization recommendations
- **Liquidation Tracking**: Risk assessment and early warnings
- **Performance Metrics**: Utilization, reserves, and market health

### Alerting System
```bash
# Set up monitoring thresholds
launchpad monitor --setup \
  --health-factor-warning 1.5 \
  --health-factor-critical 1.1 \
  --gas-price-threshold 50 \
  --discord-webhook https://discord.com/api/webhooks/...
```

## 🏗️ Architecture

### Monorepo Structure
```
comet-launchpad/
├─ apps/
│  ├─ web/                 # Next.js (App Router) – UI
│  ├─ api/                 # Fastify/Node – REST + WebSocket
│  ├─ workers/             # BullMQ/Redis – long jobs
├─ packages/
│  ├─ cli/                 # Node CLI (oclif) – local dev & CI
│  ├─ sdk/                 # TypeScript client SDK
│  ├─ contracts/           # Solidity (foundry) – core contracts
│  ├─ scenarios/           # Scenario helpers (TS)
│  ├─ ui/                  # Shared UI kit (shadcn/ui)
│  ├─ config/              # Chain/market profiles
│  └─ types/               # Zod/OpenAPI types
├─ infra/
│  ├─ k8s/                 # Kubernetes manifests
│  ├─ docker/              # Dockerfiles, compose
│  └─ terraform/           # Cloud infra IaC
└─ .github/workflows/      # CI: build, test, e2e, release
```

### Tech Stack
- **Web**: Next.js 14, TanStack Query, Zustand, shadcn/ui, Recharts
- **API**: Fastify + Zod validation, WebSockets, Prisma + PostgreSQL
- **Workers**: BullMQ + Redis for job orchestration
- **Contracts**: Foundry, forge-std, viem deployment
- **CLI**: Node (oclif), composable commands
- **Telemetry**: OpenTelemetry → Jaeger, Sentry, Prometheus/Grafana

## 🚀 Quick Start

### 1. Install CLI
```bash
npm install -g @comet-launchpad/cli
# or
pnpm add -g @comet-launchpad/cli
```

### 2. Initialize Project
```bash
launchpad init my-integration --chain base --market usdc
cd my-integration
```

### 3. Start Sandbox
```bash
launchpad sandbox up --chain base --market usdc
# Get instant RPC URL: http://localhost:8545
```

### 4. Run Tests
```bash
launchpad test --scenario scenarios/healthcheck.ts
# Streaming logs, gas analysis, health factor checks
```

### 5. Verify Security
```bash
launchpad verify --manifest integration.manifest.json
# OpenZeppelin-compatible checks with explainers
```

### 6. Deploy
```bash
launchpad deploy --target base:usdc --dry-run
launchpad deploy --target base:usdc --confirm
# Auto-verification, monitoring, rollback setup
```

## 🔒 Security

### Verification Engine
- **Static Analysis**: Reentrancy, oracle dependence, access control
- **Runtime Checks**: Health factor monotonicity, interest accrual consistency
- **Differential Tests**: Compare against canonical Comet behavior
- **Gas Analysis**: Detect regressions and optimizations

### Audit Pre-checks
- **REENTRANCY-001**: Reentrancy protection around Comet calls
- **ORACLE-002**: Oracle dependence validation
- **ALLOWANCE-003**: Allowance griefing prevention
- **ACCESS-004**: Access control best practices
- **RETURN-005**: Unchecked return value validation

## 📈 Performance

### Benchmarks
- **Sandbox Startup**: < 30 seconds
- **Verification**: < 2 minutes
- **Deployment**: < 5 minutes
- **UI Interactions**: < 30ms (TanStack Query + Suspense)

### Optimization
- **Gas Efficiency**: Optimized contracts with gas snapshots
- **Bundle Size**: Tree-shaking and code splitting
- **Caching**: Aggressive caching with invalidation strategies
- **CDN**: Global edge distribution for static assets

## 🤝 Contributing

We welcome contributions! Please see our [Contributing Guide](CONTRIBUTING.md) for details.

### Development Setup
```bash
# Clone and install
git clone https://github.com/comet-launchpad/comet-launchpad.git
cd comet-launchpad
pnpm install

# Start development
pnpm dev

# Run tests
pnpm test

# Build all packages
pnpm build
```

### Code Style
- TypeScript for all code
- ESLint + Prettier for formatting
- Conventional commits
- Comprehensive tests

## 📚 Documentation

- [**Getting Started**](https://docs.cometlaunchpad.com/getting-started)
- [**API Reference**](https://docs.cometlaunchpad.com/api)
- [**CLI Commands**](https://docs.cometlaunchpad.com/cli)
- [**Recipes & Examples**](https://docs.cometlaunchpad.com/recipes)
- [**Security Guide**](https://docs.cometlaunchpad.com/security)
- [**Monitoring Setup**](https://docs.cometlaunchpad.com/monitoring)

## 🆘 Support

- [**Discord**](https://discord.gg/cometlaunchpad) - Community support
- [**GitHub Issues**](https://github.com/comet-launchpad/issues) - Bug reports
- [**Documentation**](https://docs.cometlaunchpad.com) - Comprehensive guides
- [**Email**](mailto:support@cometlaunchpad.com) - Enterprise support

## 🙏 Acknowledgments

- **Compound Protocol** team for Comet
- **OpenZeppelin** for security standards
- **Hardhat** team for development tools
- **The entire DeFi community** for inspiration

## 📄 License

MIT License - see [LICENSE](LICENSE) for details.

---

**Built with ❤️ by the Comet Launchpad team**

*Making Comet integrations as easy as deploying to Vercel*