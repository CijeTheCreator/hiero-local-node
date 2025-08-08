# Hedera Local Studio

A visual web interface for [Hedera Local Node](https://github.com/hashgraph/hedera-local-node) that transforms blockchain development with an intuitive dashboard, eliminating the complexity of CLI tools and providing instant visual feedback for all operations.

![Hedera Local Studio](https://img.shields.io/badge/Hedera-Local%20Studio-00D4AA)
![Next.js](https://img.shields.io/badge/Next.js-15-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Hedera SDK](https://img.shields.io/badge/Hedera%20SDK-2.70.0-00D4AA)

## ✨ Features

- **Visual Dashboard** - Clean, intuitive web interface for all Hedera operations
- **Account Management** - Create, update, delete accounts with real-time balance tracking
- **Token Operations (HTS)** - Complete fungible and non-fungible token lifecycle management
- **Consensus Service (HCS)** - Topic creation and message submission with history viewing
- **Scheduled Transactions** - Create and sign multi-signature transactions
- **Code Generation** - Export production-ready JavaScript code for every operation
- **Local Storage** - Persist accounts and settings across sessions
- **Real-time Updates** - Instant visual feedback for all blockchain operations

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Node.js 18+ and npm
- Git

### Step 1: Start Hedera Local Node

First, clone and start the official Hedera Local Node:

```bash
git clone https://github.com/hashgraph/hedera-local-node.git
cd hedera-local-node
docker compose up -d
```

Wait for the local network to initialize (usually takes 1-2 minutes). You should see logs indicating the network is ready.

### Step 2: Clone and Start Local Studio

```bash
git clone <repository-url>
cd local-node-ui
npm install
npm run dev
```

### Step 3: Access the Application

Open [http://localhost:3000](http://localhost:3000) in your browser. The application will automatically redirect to the dashboard and initialize with the default operator account.

## 🏗️ Architecture

### Frontend
- **Next.js 15** with App Router and TypeScript
- **Tailwind CSS** for styling with responsive design
- **React Context** for global account state management
- **Local Storage** for persistent account and settings storage

### Backend API
- **Next.js API Routes** for all Hedera operations
- **Hedera JavaScript SDK** integration for blockchain interactions
- **RESTful endpoints** organized by service type:
  - `/api/accounts/*` - Account operations
  - `/api/tokens/*` - Token and NFT operations  
  - `/api/topics/*` - Consensus service operations
  - `/api/scheduled/*` - Scheduled transaction operations
  - `/api/generate/*` - Code generation endpoints

### Hedera Integration
- Connects to local node at `127.0.0.1:50211`
- Uses account `0.0.2` as default operator with well-known private key
- Supports both gRPC and REST API queries
- Handles all transaction signing and submission

## 📖 Usage Guide

### Account Management

1. **View Accounts** - See all available accounts in the dropdown selector
2. **Create Account** - Navigate to Playground → Account Forms → Create Account
3. **Transfer HBAR** - Use the Transfer HBAR form with recipient and amount
4. **Manage Allowances** - Approve spending allowances for other accounts

### Token Operations (HTS)

1. **Create Fungible Token** - Set name, symbol, decimals, and initial supply
2. **Create NFT Collection** - Define collection with max supply and metadata
3. **Mint Tokens** - Increase token supply (if mint key exists)
4. **Transfer Tokens** - Send tokens between associated accounts
5. **Token Association** - Associate accounts with tokens before receiving
6. **Airdrops** - Create, claim, cancel, or reject token airdrops

### Consensus Service (HCS)

1. **Create Topic** - Initialize new consensus topics with optional admin keys
2. **Submit Messages** - Send messages to topics with automatic sequencing
3. **View Message History** - Browse all messages for a topic with timestamps
4. **Query by Sequence** - Look up specific messages by sequence number

### Code Generation

Every operation includes code export functionality:
- **Copy to Clipboard** - Get JavaScript code instantly
- **Download File** - Save complete code examples
- **Template System** - Production-ready code with proper error handling

## 🔧 Development

### Scripts

```bash
npm run dev        # Start development server with Turbopack
npm run build      # Build production version
npm run start      # Start production server  
npm run lint       # Run ESLint checks
```

### Project Structure

```
├── app/
│   ├── api/                 # Next.js API routes
│   ├── components/          # React components
│   ├── contexts/           # React context providers
│   ├── lib/                # Utility libraries
│   └── dashboard/          # Dashboard page
├── code-for-actions/       # JavaScript code templates
└── public/                # Static assets
```

### Key Files

- `app/lib/hedera-client.ts` - Hedera SDK client configuration
- `app/lib/api.ts` - Centralized API client with typed methods
- `app/contexts/AccountContext.tsx` - Global account state management
- `code-for-actions/` - Code generation templates

## 🔒 Security Notes

- Default operator uses well-known private key for account `0.0.2`
- Only connects to local development network (`127.0.0.1:50211`)
- Private keys stored in browser localStorage (development only)
- Not intended for mainnet or production use

## 🛠️ Configuration

### Environment Variables (Optional)

```bash
NEXT_PUBLIC_ACCOUNT_ID=0.0.2
NEXT_PUBLIC_PRIVATE_KEY=your-private-key
NEXT_PUBLIC_ADDRESS=your-evm-address
```

If not provided, defaults to account `0.0.2` with standard local node credentials.

### Next.js Configuration

The project is configured to ignore TypeScript and ESLint errors during build for rapid development. See `next.config.ts` for details.

## 🤝 Contributing

This project was built for the Hedera hackathon with the goal of contributing back to the community. Future plans include submitting a PR to the official [Hedera Local Node repository](https://github.com/hashgraph/hedera-local-node).

## 📄 License

This project is open source and available under the MIT License.

## 🔗 Links

- [Hedera Local Node](https://github.com/hashgraph/hedera-local-node) - Official local development network
- [Hedera Documentation](https://docs.hedera.com) - Complete Hedera developer guides
- [Hedera JavaScript SDK](https://github.com/hashgraph/hedera-sdk-js) - Official SDK documentation
- [Next.js Documentation](https://nextjs.org/docs) - Next.js framework guide

## 🆘 Troubleshooting

### Local Node Not Starting
- Ensure Docker is running and has sufficient resources
- Check that ports 50211 and others are not in use
- Review Docker Compose logs: `docker compose logs`

### Application Won't Connect
- Verify Hedera Local Node is running and accessible
- Check browser console for connection errors
- Ensure no firewall is blocking localhost connections

### Account Issues
- Clear browser localStorage to reset account state
- Verify private key format is correct DER encoding
- Check that operator account has sufficient HBAR balance