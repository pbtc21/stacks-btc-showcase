/**
 * Stacks Bitcoin Showcase
 *
 * An x402 endpoint demonstrating Stacks' unique Bitcoin capabilities:
 * - sBTC: Decentralized 1:1 Bitcoin peg
 * - Proof of Transfer (PoX): Bitcoin-secured consensus
 * - Clarity: Decidable smart contracts
 * - Bitcoin Finality: Transactions settle on Bitcoin
 * - Native BTC reads: Clarity can read Bitcoin state
 */

import { Hono } from 'hono';
import { cors } from 'hono/cors';

interface Env {
  CACHE: KVNamespace;
  PAYMENT_ADDRESS: string;
}

const SBTC_CONTRACT = {
  address: 'SP3K8BC0PPEVCV7NZ6QSRWPQ2JE9E5B6N3PA0KBR9',
  name: 'token-sbtc',
};

const HIRO_API = 'https://api.hiro.so';
const STACKS_API = 'https://api.mainnet.hiro.so';

const app = new Hono<{ Bindings: Env }>();
app.use('*', cors());

// Fetch with timeout
async function fetchWithTimeout(url: string, timeout = 5000): Promise<Response> {
  const controller = new AbortController();
  const id = setTimeout(() => controller.abort(), timeout);
  try {
    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(id);
    return response;
  } catch (e) {
    clearTimeout(id);
    throw e;
  }
}

// Get sBTC stats
async function getSbtcStats() {
  try {
    // Get sBTC total supply
    const supplyRes = await fetchWithTimeout(
      `${HIRO_API}/extended/v1/tokens/ft/${SBTC_CONTRACT.address}.${SBTC_CONTRACT.name}/supply`
    );
    const supplyData = await supplyRes.json();

    // Get holder count
    const holdersRes = await fetchWithTimeout(
      `${HIRO_API}/extended/v1/tokens/ft/${SBTC_CONTRACT.address}.${SBTC_CONTRACT.name}/holders?limit=1`
    );
    const holdersData = await holdersRes.json();

    const totalSupply = parseInt(supplyData.total_supply || '0') / 100000000; // sats to BTC

    return {
      totalSupply: totalSupply.toFixed(8) + ' BTC',
      totalSupplySats: parseInt(supplyData.total_supply || '0'),
      holders: holdersData.total || 0,
      contract: `${SBTC_CONTRACT.address}.${SBTC_CONTRACT.name}`,
      pegRatio: '1:1 with Bitcoin',
      mechanism: 'Decentralized threshold signatures (no single custodian)',
    };
  } catch (e) {
    return {
      totalSupply: 'API unavailable',
      holders: 0,
      contract: `${SBTC_CONTRACT.address}.${SBTC_CONTRACT.name}`,
      pegRatio: '1:1 with Bitcoin',
      mechanism: 'Decentralized threshold signatures',
    };
  }
}

// Get PoX (Proof of Transfer) stats
async function getPoxStats() {
  try {
    const poxRes = await fetchWithTimeout(`${STACKS_API}/v2/pox`);
    const poxData = await poxRes.json();

    return {
      currentCycle: poxData.current_cycle?.id || 0,
      cycleLength: poxData.reward_cycle_length || 2100,
      totalStacked: (parseInt(poxData.current_cycle?.stacked_ustx || '0') / 1000000).toLocaleString() + ' STX',
      minThreshold: (parseInt(poxData.current_cycle?.min_threshold_ustx || '0') / 1000000).toLocaleString() + ' STX',
      nextCycleIn: poxData.next_cycle?.blocks_until_reward_phase || 0,
      mechanism: 'Miners transfer BTC to Stackers to mine STX blocks',
      security: 'Inherits Bitcoin PoW security via economic commitment',
    };
  } catch (e) {
    return {
      currentCycle: 'API unavailable',
      mechanism: 'Miners transfer BTC to Stackers to mine STX blocks',
      security: 'Inherits Bitcoin PoW security',
    };
  }
}

// Get current block info showing Bitcoin correlation
async function getBlockInfo() {
  try {
    const [stacksRes, btcRes] = await Promise.all([
      fetchWithTimeout(`${STACKS_API}/extended/v1/block?limit=1`),
      fetchWithTimeout(`${STACKS_API}/extended/v1/info`),
    ]);

    const stacksData = await stacksRes.json();
    const infoData = await btcRes.json();

    const latestBlock = stacksData.results?.[0];

    return {
      stacksHeight: infoData.stacks_tip_height || 0,
      bitcoinHeight: infoData.burn_block_height || 0,
      stacksBlockHash: latestBlock?.hash?.slice(0, 20) + '...' || 'N/A',
      bitcoinAnchor: latestBlock?.burn_block_hash?.slice(0, 20) + '...' || 'N/A',
      finality: 'Every Stacks block anchors to a Bitcoin block',
      security: '100% of Bitcoin hashpower secures Stacks',
    };
  } catch (e) {
    return {
      stacksHeight: 'API unavailable',
      finality: 'Every Stacks block anchors to a Bitcoin block',
      security: '100% of Bitcoin hashpower secures Stacks',
    };
  }
}

// Get notable Bitcoin-native protocols on Stacks
function getBitcoinProtocols() {
  return [
    {
      name: 'sBTC',
      type: 'Bitcoin Peg',
      description: 'Decentralized, programmable Bitcoin on Stacks',
      status: 'Live',
    },
    {
      name: 'Zest Protocol',
      type: 'Bitcoin Lending',
      description: 'Borrow against BTC, earn yield on sBTC',
      status: 'Live',
    },
    {
      name: 'ALEX',
      type: 'Bitcoin DeFi',
      description: 'DEX, orderbook, launchpad for Bitcoin assets',
      status: 'Live',
    },
    {
      name: 'Velar',
      type: 'Bitcoin DEX',
      description: 'Multi-hop swaps, perpetuals on Bitcoin',
      status: 'Live',
    },
    {
      name: 'Arkadiko',
      type: 'Bitcoin CDP',
      description: 'Mint stablecoin backed by STX/BTC',
      status: 'Live',
    },
    {
      name: 'Pyth Oracle',
      type: 'Price Feeds',
      description: 'Real-time BTC price on-chain for DeFi',
      status: 'Live',
    },
  ];
}

// Clarity capabilities
function getClarityCapabilities() {
  return {
    language: 'Clarity',
    features: [
      {
        name: 'Decidable',
        description: 'No unbounded loops - you know exactly what a contract does',
      },
      {
        name: 'Interpreted',
        description: 'Source code lives on-chain, fully readable',
      },
      {
        name: 'Non-Turing Complete',
        description: 'Prevents infinite loops, reentrancy attacks impossible',
      },
      {
        name: 'Bitcoin-Native',
        description: 'Can read Bitcoin headers and verify BTC transactions',
      },
      {
        name: 'Post-Conditions',
        description: 'User wallet enforces asset movements, preventing drains',
      },
    ],
    securityBenefits: [
      'No reentrancy vulnerabilities (unlike Solidity)',
      'Static analysis catches bugs before deployment',
      'Users can verify exact contract behavior',
      'Post-conditions make approvals safe',
    ],
  };
}

// Payment required response
function paymentRequired(c: any, resource: string, satsCost: number) {
  return c.json({
    error: 'Payment Required',
    code: 'PAYMENT_REQUIRED',
    resource,
    maxAmountRequired: satsCost.toString(),
    tokenType: 'sBTC',
    tokenContract: SBTC_CONTRACT,
    payTo: c.env.PAYMENT_ADDRESS,
    network: 'mainnet',
    message: 'Pay with sBTC to access premium Bitcoin intelligence',
  }, 402);
}

// Generate landing page HTML
function generateHTML() {
  return `<!DOCTYPE html>
<html>
<head>
  <title>Stacks Bitcoin Showcase</title>
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: linear-gradient(135deg, #0a0a0a 0%, #1a1a2e 50%, #16213e 100%);
      color: #fff;
      min-height: 100vh;
      padding: 20px;
    }
    .container { max-width: 1000px; margin: 0 auto; }

    h1 {
      font-size: 2.5rem;
      background: linear-gradient(90deg, #F7931A, #FF6B00);
      -webkit-background-clip: text;
      -webkit-text-fill-color: transparent;
      margin-bottom: 10px;
    }
    .subtitle { color: #888; margin-bottom: 30px; }

    .hero {
      background: rgba(247, 147, 26, 0.1);
      border: 1px solid #F7931A;
      border-radius: 16px;
      padding: 30px;
      margin-bottom: 30px;
      text-align: center;
    }
    .hero h2 { color: #F7931A; margin-bottom: 15px; }
    .hero p { color: #ccc; line-height: 1.6; }

    .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(300px, 1fr)); gap: 20px; }

    .card {
      background: rgba(255,255,255,0.05);
      border: 1px solid rgba(255,255,255,0.1);
      border-radius: 12px;
      padding: 20px;
    }
    .card h3 {
      color: #F7931A;
      margin-bottom: 15px;
      display: flex;
      align-items: center;
      gap: 10px;
    }
    .card h3 .icon { font-size: 1.5rem; }

    .stat {
      display: flex;
      justify-content: space-between;
      padding: 8px 0;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .stat:last-child { border-bottom: none; }
    .stat-label { color: #888; }
    .stat-value { color: #fff; font-family: monospace; }

    .capability {
      background: rgba(247, 147, 26, 0.1);
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 10px;
    }
    .capability h4 { color: #F7931A; font-size: 0.9rem; }
    .capability p { color: #aaa; font-size: 0.85rem; margin-top: 4px; }

    .protocol {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding: 10px 0;
      border-bottom: 1px solid rgba(255,255,255,0.1);
    }
    .protocol:last-child { border-bottom: none; }
    .protocol-name { font-weight: 600; }
    .protocol-type { color: #888; font-size: 0.85rem; }
    .protocol-status {
      background: #00ff0033;
      color: #0f0;
      padding: 2px 8px;
      border-radius: 4px;
      font-size: 0.75rem;
    }

    .api-section {
      background: rgba(0,0,0,0.3);
      border-radius: 12px;
      padding: 20px;
      margin-top: 30px;
    }
    .api-section h3 { color: #0ff; margin-bottom: 15px; }
    .endpoint {
      background: rgba(0,255,255,0.1);
      border-radius: 8px;
      padding: 12px;
      margin-bottom: 10px;
      font-family: monospace;
    }
    .endpoint .method { color: #0f0; }
    .endpoint .path { color: #fff; }
    .endpoint .price { color: #F7931A; float: right; }
    .endpoint .desc { color: #888; font-size: 0.85rem; margin-top: 5px; font-family: sans-serif; }

    .bitcoin-logo {
      width: 40px;
      height: 40px;
      background: #F7931A;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-weight: bold;
      color: #fff;
      font-size: 1.5rem;
    }

    #live-data { opacity: 0; transition: opacity 0.5s; }
    #live-data.loaded { opacity: 1; }
  </style>
</head>
<body>
  <div class="container">
    <h1>₿ Stacks Bitcoin Showcase</h1>
    <p class="subtitle">The only L2 that inherits 100% of Bitcoin's security</p>

    <div class="hero">
      <h2>Bitcoin, Programmable</h2>
      <p>
        Stacks brings smart contracts to Bitcoin without modifying Bitcoin itself.
        Every Stacks transaction settles on Bitcoin. sBTC enables trustless BTC in DeFi.
        Clarity contracts can read Bitcoin state natively.
      </p>
    </div>

    <div class="grid" id="live-data">
      <div class="card">
        <h3><span class="icon">₿</span> sBTC Stats</h3>
        <div id="sbtc-stats">Loading...</div>
      </div>

      <div class="card">
        <h3><span class="icon">⛏️</span> Proof of Transfer</h3>
        <div id="pox-stats">Loading...</div>
      </div>

      <div class="card">
        <h3><span class="icon">🔗</span> Bitcoin Finality</h3>
        <div id="block-stats">Loading...</div>
      </div>

      <div class="card">
        <h3><span class="icon">📜</span> Clarity Language</h3>
        <div id="clarity-info"></div>
      </div>
    </div>

    <div class="card" style="margin-top: 20px;">
      <h3><span class="icon">🏗️</span> Bitcoin-Native Protocols</h3>
      <div id="protocols"></div>
    </div>

    <div class="api-section">
      <h3>🤖 x402 API Endpoints</h3>
      <div class="endpoint">
        <span class="method">GET</span> <span class="path">/</span>
        <span class="price">Free</span>
        <div class="desc">This showcase page</div>
      </div>
      <div class="endpoint">
        <span class="method">GET</span> <span class="path">/api</span>
        <span class="price">Free</span>
        <div class="desc">API info and capabilities list</div>
      </div>
      <div class="endpoint">
        <span class="method">GET</span> <span class="path">/overview</span>
        <span class="price">Free</span>
        <div class="desc">Live stats: sBTC, PoX, blocks</div>
      </div>
      <div class="endpoint">
        <span class="method">GET</span> <span class="path">/deep-dive</span>
        <span class="price">1000 sats</span>
        <div class="desc">Full technical analysis with live chain data</div>
      </div>
      <div class="endpoint">
        <span class="method">GET</span> <span class="path">/compare</span>
        <span class="price">500 sats</span>
        <div class="desc">Stacks vs other Bitcoin L2s comparison</div>
      </div>
    </div>
  </div>

  <script>
    async function loadData() {
      try {
        const res = await fetch('/overview');
        const data = await res.json();

        // sBTC stats
        document.getElementById('sbtc-stats').innerHTML = \`
          <div class="stat"><span class="stat-label">Total Supply</span><span class="stat-value">\${data.sbtc.totalSupply}</span></div>
          <div class="stat"><span class="stat-label">Holders</span><span class="stat-value">\${data.sbtc.holders.toLocaleString()}</span></div>
          <div class="stat"><span class="stat-label">Peg Ratio</span><span class="stat-value">\${data.sbtc.pegRatio}</span></div>
          <div class="stat"><span class="stat-label">Mechanism</span><span class="stat-value" style="font-size:0.8rem">\${data.sbtc.mechanism}</span></div>
        \`;

        // PoX stats
        document.getElementById('pox-stats').innerHTML = \`
          <div class="stat"><span class="stat-label">Current Cycle</span><span class="stat-value">\${data.pox.currentCycle}</span></div>
          <div class="stat"><span class="stat-label">Total Stacked</span><span class="stat-value">\${data.pox.totalStacked}</span></div>
          <div class="stat"><span class="stat-label">Min Threshold</span><span class="stat-value">\${data.pox.minThreshold}</span></div>
          <div class="stat"><span class="stat-label">Security</span><span class="stat-value" style="font-size:0.8rem">\${data.pox.security}</span></div>
        \`;

        // Block stats
        document.getElementById('block-stats').innerHTML = \`
          <div class="stat"><span class="stat-label">Stacks Height</span><span class="stat-value">\${data.blocks.stacksHeight.toLocaleString()}</span></div>
          <div class="stat"><span class="stat-label">Bitcoin Height</span><span class="stat-value">\${data.blocks.bitcoinHeight.toLocaleString()}</span></div>
          <div class="stat"><span class="stat-label">Finality</span><span class="stat-value" style="font-size:0.8rem">\${data.blocks.finality}</span></div>
        \`;

        // Clarity info
        document.getElementById('clarity-info').innerHTML = data.clarity.features.map(f => \`
          <div class="capability">
            <h4>\${f.name}</h4>
            <p>\${f.description}</p>
          </div>
        \`).join('');

        // Protocols
        document.getElementById('protocols').innerHTML = data.protocols.map(p => \`
          <div class="protocol">
            <div>
              <div class="protocol-name">\${p.name}</div>
              <div class="protocol-type">\${p.type} - \${p.description}</div>
            </div>
            <span class="protocol-status">\${p.status}</span>
          </div>
        \`).join('');

        document.getElementById('live-data').classList.add('loaded');
      } catch (e) {
        console.error('Failed to load data:', e);
      }
    }

    loadData();
    setInterval(loadData, 60000); // Refresh every minute
  </script>
</body>
</html>`;
}

// Routes

// Landing page
app.get('/', (c) => {
  return c.html(generateHTML());
});

// API info
app.get('/api', (c) => {
  return c.json({
    name: 'Stacks Bitcoin Showcase',
    description: 'x402 endpoint demonstrating Stacks\' unique Bitcoin capabilities',
    version: '1.0.0',
    capabilities: [
      'sBTC - Decentralized Bitcoin peg (1:1)',
      'Proof of Transfer - Bitcoin-secured consensus',
      'Clarity - Decidable smart contracts that can read Bitcoin',
      'Bitcoin Finality - Every tx settles on Bitcoin',
      'Post-Conditions - User wallets enforce asset safety',
    ],
    endpoints: {
      'GET /': 'Interactive showcase (free)',
      'GET /api': 'This info (free)',
      'GET /overview': 'Live stats on sBTC, PoX, blocks (free)',
      'GET /deep-dive': 'Full technical analysis (1000 sats)',
      'GET /compare': 'Stacks vs other L2s (500 sats)',
    },
    paymentToken: 'sBTC (sats)',
    learnMore: 'https://stacks.co',
  });
});

// Overview (free - live stats)
app.get('/overview', async (c) => {
  const [sbtc, pox, blocks] = await Promise.all([
    getSbtcStats(),
    getPoxStats(),
    getBlockInfo(),
  ]);

  return c.json({
    title: 'Stacks Bitcoin Overview',
    timestamp: new Date().toISOString(),
    sbtc,
    pox,
    blocks,
    clarity: getClarityCapabilities(),
    protocols: getBitcoinProtocols(),
  });
});

// x402 discovery for /deep-dive
app.get('/deep-dive', async (c) => {
  const paymentTxid = c.req.header('X-Payment');

  // Return x402 discovery schema if no payment
  if (!paymentTxid) {
    return c.json({
      x402Version: 1,
      name: 'Stacks Bitcoin Deep Dive',
      accepts: [{
        scheme: 'exact',
        network: 'stacks',
        maxAmountRequired: '1000',
        resource: '/deep-dive',
        description: 'Full technical analysis with live chain data on sBTC, Proof of Transfer, Bitcoin finality, and Clarity smart contracts',
        mimeType: 'application/json',
        payTo: c.env.PAYMENT_ADDRESS,
        maxTimeoutSeconds: 300,
        asset: 'sBTC',
        outputSchema: {
          input: {},
          output: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              timestamp: { type: 'string' },
              executiveSummary: { type: 'object' },
              sbtc: { type: 'object' },
              proofOfTransfer: { type: 'object' },
              bitcoinFinality: { type: 'object' },
              clarity: { type: 'object' },
              ecosystem: { type: 'object' }
            }
          }
        }
      }]
    }, 402);
  }

  const [sbtc, pox, blocks] = await Promise.all([
    getSbtcStats(),
    getPoxStats(),
    getBlockInfo(),
  ]);

  return c.json({
    title: 'Stacks Bitcoin Deep Dive',
    timestamp: new Date().toISOString(),

    executiveSummary: {
      thesis: 'Stacks is the only L2 that inherits 100% of Bitcoin hashpower security',
      keyDifferentiator: 'No separate security budget - Stacks consensus IS Bitcoin mining',
      sbtcAdvantage: 'First truly decentralized Bitcoin peg with threshold signatures',
    },

    sbtc: {
      ...sbtc,
      technicalDetails: {
        pegMechanism: '15-of-23 threshold signature scheme',
        signers: 'Rotating set of economically bonded operators',
        withdrawalTime: '~3 Bitcoin blocks for peg-out',
        auditability: 'All peg operations verifiable on-chain',
      },
      vsCompetitors: {
        wBTC: 'wBTC uses centralized custodian (BitGo). sBTC is decentralized.',
        Lightning: 'Lightning is payments only. sBTC enables full DeFi.',
        rBTC: 'rBTC uses federated sidechain. sBTC inherits Bitcoin security.',
      },
    },

    proofOfTransfer: {
      ...pox,
      howItWorks: [
        '1. Miners commit BTC to participate in block production',
        '2. BTC goes to STX Stackers (people locking STX)',
        '3. Winning miner produces Stacks block anchored to Bitcoin',
        '4. This creates economic link - attacking Stacks costs real BTC',
      ],
      securityModel: {
        assumption: 'Attacking Stacks requires attacking Bitcoin',
        costToAttack: 'Same as 51% attacking Bitcoin mining',
        reorgProtection: 'Stacks blocks finalize with Bitcoin blocks',
      },
    },

    bitcoinFinality: {
      ...blocks,
      explanation: [
        'Every Stacks block contains a Bitcoin block hash anchor',
        'Stacks transactions inherit Bitcoin\'s PoW finality',
        'Reorging Stacks requires reorging Bitcoin',
      ],
      implications: {
        security: 'Highest security of any L2/sidechain',
        settlement: 'True Bitcoin-grade settlement',
        trustAssumptions: 'No additional trust beyond Bitcoin',
      },
    },

    clarity: {
      ...getClarityCapabilities(),
      whyItMatters: {
        noReentrancy: 'The DAO hack is impossible in Clarity',
        readableContracts: 'You can verify exactly what any contract does',
        bitcoinIntegration: 'Native functions to verify BTC transactions',
      },
      exampleCapabilities: [
        'Verify a Bitcoin transaction happened',
        'Read Bitcoin block headers',
        'Prove BTC was sent to an address',
        'Trigger Stacks actions based on Bitcoin events',
      ],
    },

    ecosystem: {
      protocols: getBitcoinProtocols(),
      totalValueLocked: 'Growing with sBTC adoption',
      uniqueValue: 'Only place to do permissionless DeFi with real BTC',
    },
  });
});

// x402 discovery for /compare
app.get('/compare', async (c) => {
  const paymentTxid = c.req.header('X-Payment');

  // Return x402 discovery schema if no payment
  if (!paymentTxid) {
    return c.json({
      x402Version: 1,
      name: 'Bitcoin L2 Comparison',
      accepts: [{
        scheme: 'exact',
        network: 'stacks',
        maxAmountRequired: '500',
        resource: '/compare',
        description: 'Comprehensive comparison of Stacks vs other Bitcoin L2s including Lightning, Liquid, RSK, and BitVM',
        mimeType: 'application/json',
        payTo: c.env.PAYMENT_ADDRESS,
        maxTimeoutSeconds: 300,
        asset: 'sBTC',
        outputSchema: {
          input: {},
          output: {
            type: 'object',
            properties: {
              title: { type: 'string' },
              timestamp: { type: 'string' },
              comparison: {
                type: 'array',
                items: {
                  type: 'object',
                  properties: {
                    name: { type: 'string' },
                    type: { type: 'string' },
                    securityModel: { type: 'string' },
                    bitcoinPeg: { type: 'string' },
                    smartContracts: { type: 'string' },
                    finality: { type: 'string' }
                  }
                }
              },
              stacksAdvantages: { type: 'array' },
              whenToUseStacks: { type: 'array' },
              whenToUseOthers: { type: 'object' }
            }
          }
        }
      }]
    }, 402);
  }

  return c.json({
    title: 'Bitcoin L2 Comparison',
    timestamp: new Date().toISOString(),

    comparison: [
      {
        name: 'Stacks',
        type: 'Smart Contract L2',
        securityModel: 'Proof of Transfer (100% Bitcoin security)',
        bitcoinPeg: 'sBTC (decentralized threshold)',
        smartContracts: 'Clarity (decidable, Bitcoin-native)',
        finality: 'Bitcoin finality (strongest)',
        trustAssumptions: 'Bitcoin only',
        status: 'Live (since 2021)',
      },
      {
        name: 'Lightning',
        type: 'Payment Channel',
        securityModel: 'Channel counterparties',
        bitcoinPeg: 'Native BTC (channel locks)',
        smartContracts: 'Limited (HTLCs only)',
        finality: 'Instant (requires online)',
        trustAssumptions: 'Channel partner, watchtowers',
        status: 'Live',
      },
      {
        name: 'Liquid',
        type: 'Federated Sidechain',
        securityModel: 'Federation (15 members)',
        bitcoinPeg: 'L-BTC (federated)',
        smartContracts: 'Elements/Simplicity',
        finality: '2 minutes',
        trustAssumptions: 'Honest federation majority',
        status: 'Live',
      },
      {
        name: 'RSK',
        type: 'Merge-mined Sidechain',
        securityModel: 'Merge mining (~50% hashrate)',
        bitcoinPeg: 'rBTC (federated)',
        smartContracts: 'Solidity (EVM)',
        finality: '~30 seconds',
        trustAssumptions: 'Federation for peg',
        status: 'Live',
      },
      {
        name: 'BitVM',
        type: 'Optimistic Computation',
        securityModel: 'Fraud proofs',
        bitcoinPeg: 'Native (UTXO locks)',
        smartContracts: 'Off-chain, fraud proven',
        finality: 'Challenge period',
        trustAssumptions: 'One honest verifier',
        status: 'Development',
      },
    ],

    stacksAdvantages: [
      {
        claim: 'Only L2 with 100% Bitcoin hashpower security',
        explanation: 'PoX makes mining Stacks = mining Bitcoin. No separate security budget.',
      },
      {
        claim: 'Only decentralized BTC peg',
        explanation: 'sBTC uses threshold signatures with rotating signers. No federation.',
      },
      {
        claim: 'Full smart contract capability',
        explanation: 'Clarity enables any DeFi use case, not just payments.',
      },
      {
        claim: 'Bitcoin-native contract language',
        explanation: 'Clarity can read Bitcoin state and verify BTC transactions.',
      },
      {
        claim: 'True Bitcoin settlement',
        explanation: 'Every Stacks block anchors to Bitcoin. Same finality.',
      },
    ],

    whenToUseStacks: [
      'DeFi with real Bitcoin (lending, DEX, yield)',
      'NFTs secured by Bitcoin',
      'DAOs with Bitcoin treasury',
      'Any app needing Bitcoin-grade security + smart contracts',
    ],

    whenToUseOthers: {
      Lightning: 'Fast, cheap payments',
      Liquid: 'Fast settlement for exchanges/traders',
      RSK: 'EVM compatibility needed',
    },
  });
});

export default app;
