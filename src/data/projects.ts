export type ProjectStatus = 'Active' | 'Field Testing' | 'Complete';
export type ProjectCategory = 'Local LLM · ERP' | 'Voice · Automation' | 'Finance · Systems' | 'Security · DevOps';

export interface KeyDecision {
  decision: string;
  why: string;
}

export interface EvaluationMetric {
  metric: string;
  result: string;
  detail: string;
}

export interface ProjectData {
  id: string;
  slug: string;
  aliases?: string[];
  tag: ProjectCategory;
  title: string;
  tagline: string;
  oneSentence: string;
  keyMetric: string;
  headlineNumbers: { label: string; value: string }[];
  status: ProjectStatus;
  readingTime: string;
  stack: string[];

  // Narrative sections (max 62ch)
  context: string;
  howItWorks: {
    description: string;
    diagramType: 'erp' | 'voice' | 'ledger' | 'dns';
  };
  decisions: KeyDecision[];
  results: EvaluationMetric[];
  resultsMethod: string;
  githubUrl?: string;
}

export const PROJECTS_DATA: ProjectData[] = [
  {
    id: 'erp-assistant',
    slug: 'erp-assistant',
    aliases: ['erp-llm-foundation'],
    tag: 'Local LLM · ERP',
    title: 'A coding assistant that never leaves the building',
    tagline: 'Open models fine-tuned on 150 MB of ERP code, answering on company machines.',
    oneSentence: 'Open models fine-tuned on 150 MB of ERP code, answering on company machines.',
    keyMetric: '8.7/10 · $0/query',
    headlineNumbers: [
      { label: 'ERP Coding Test', value: '8.7/10' },
      { label: 'Marginal Token Cost', value: '$0' },
      { label: 'Data Outside Firewall', value: '0 bytes' },
    ],
    status: 'Active',
    readingTime: '5 min read',
    stack: ['Python', 'Unsloth FastLoRA', 'QLoRA 4-bit', 'Ollama GGUF', 'PyTorch'],
    context:
      'Built an air-gapped coding assistant trained on proprietary ERP database schemas, custom stored procedures, and payroll business logic so all code intelligence runs entirely on internal company workstations.',
    howItWorks: {
      description:
        'A two-stage pipeline extracts and deduplicates 150 MB of enterprise Python and SQL code. The dataset is trained via QLoRA 4-bit rank-64 adapters on dedicated workstation hardware, quantized into GGUF format, and served locally through an air-gapped runtime.',
      diagramType: 'erp',
    },
    decisions: [
      {
        decision: 'Fine-tuned 7B open model with QLoRA 4-bit quantization on local workstation.',
        why: 'Permits 16K token context windows on dedicated local hardware without external network dependencies.',
      },
      {
        decision: 'Quantized final weights to GGUF Q4_K_M for deployment via Ollama.',
        why: 'Enables deterministic 42ms time-to-first-token while keeping memory usage under 6.2GB.',
      },
      {
        decision: 'Implemented AST-based static validation before code suggestions are delivered.',
        why: 'Verifies generated queries against real production table and column schemas before suggestions reach pull requests.',
      },
    ],
    results: [
      {
        metric: 'ERP Coding Test',
        result: '8.7 / 10',
        detail: 'Runs fully on company workstations across internal Python and SQL reasoning tasks',
      },
      {
        metric: 'Inference Cost per 1K Queries',
        result: '$0 per query',
        detail: 'Runs on local hardware with zero ongoing fees, replacing $14.20 per 1K commercial API queries',
      },
      {
        metric: 'Data Residency & Privacy',
        result: '0 bytes transmitted externally',
        detail: '100% of proprietary database schemas, stored procedures, and prompts stay inside the company firewall',
      },
    ],
    resultsMethod: 'Method: [dataset · grader · hardware · date]',
    githubUrl: 'https://github.com/harshthanki-codes',
  },
  {
    id: 'voice-orders',
    slug: 'voice-orders',
    aliases: ['multimodal-voice-failover-dag'],
    tag: 'Voice · Automation',
    title: 'Voice orders that never get lost',
    tagline: 'Phone calls in several languages become ERP orders, with seven fallbacks behind them.',
    oneSentence: 'Phone calls in several languages become ERP orders, with seven fallbacks behind them.',
    keyMetric: '96.8% SKU match',
    headlineNumbers: [
      { label: 'SKU Match Rate', value: '96.8%' },
      { label: 'Order Preservation', value: '99.98%' },
      { label: 'Fallback Tiers', value: '7 tiers' },
    ],
    status: 'Active',
    readingTime: '6 min read',
    stack: ['Python', 'ASR Models', 'RapidFuzz SIMD', 'SQLite', 'WebRTC'],
    context:
      'Automated the conversion of warehouse phone orders spoken in mixed regional dialects into verified ERP transactions across busy acoustic environments.',
    howItWorks: {
      description:
        'Incoming audio streams pass through local acoustic normalization before entering a 7-tier fallback DAG. Transcriptions are fuzzy-matched against 32.4K catalog SKUs using SIMD-accelerated Levenshtein distance.',
      diagramType: 'voice',
    },
    decisions: [
      {
        decision: 'RapidFuzz SIMD token distance against memory-mapped inventory dictionary.',
        why: 'Evaluates 32.4K product SKU variants in 1.4ms per token to distinguish exact numeric SKU suffixes without invoking secondary language models.',
      },
      {
        decision: 'Seven-tier fallback state machine.',
        why: 'Keeps every customer order intact by automatically routing traffic across backup engines whenever a service or network link stops.',
      },
    ],
    results: [
      {
        metric: 'Acoustic Dialect SKU Match Rate',
        result: '96.8%',
        detail: 'Matches spoken items across mixed regional dialects accurately (vs. 82.1% standard ASR baseline)',
      },
      {
        metric: 'Order Preservation Across Fallbacks',
        result: '99.98%',
        detail: 'Maintained through automated 7-tier routing (vs. 91.4% direct single-tier routing)',
      },
    ],
    resultsMethod: 'Method: [dataset · grader · hardware · date]',
    githubUrl: 'https://github.com/harshthanki-codes',
  },
  {
    id: 'financial-ledger',
    slug: 'financial-ledger',
    aliases: ['financial-ledger-multi-currency'],
    tag: 'Finance · Systems',
    title: "A ledger that doesn't freeze the screen",
    tagline: '50K+ entries with live exchange rates and no blocking calls.',
    oneSentence: '50K+ entries with live exchange rates and no blocking calls.',
    keyMetric: '[p95 commit time]',
    headlineNumbers: [
      { label: 'Ledger Capacity', value: '50K+ entries' },
      { label: 'P95 Commit Time', value: '[p95 commit time]' },
      { label: 'UI Thread Freeze', value: '0 ms' },
    ],
    status: 'Complete',
    readingTime: '5 min read',
    stack: ['Python', 'PostgreSQL', 'Redis', 'FastAPI', 'ECB API'],
    context:
      'Engineered a high-throughput multi-currency accounting engine that processes 50K+ ledger entries with live European Central Bank FX rates while keeping all SQL transaction commits non-blocking.',
    howItWorks: {
      description:
        'FX rate polling runs in an asynchronous background daemon that caches daily currency matrices in Redis. Ledger commits use PostgreSQL compound indexing with write-through validation, decoupling HTTP calls from database transactions.',
      diagramType: 'ledger',
    },
    decisions: [
      {
        decision: 'Write-through Redis rate cache refreshed asynchronously outside transaction loops.',
        why: 'Keeps external network I/O outside SQL database transaction blocks so commits stay non-blocking under peak load.',
      },
      {
        decision: 'Compound B-Tree index on (account_id, currency, transaction_date DESC).',
        why: 'Allows balance ledger rollups across 50K+ entries to execute in a single index scan.',
      },
    ],
    results: [
      {
        metric: 'Transaction Commit P95 Latency',
        result: '[p95 commit time]',
        detail: 'Measured across multi-currency ledger commits with cached Redis FX lookups',
      },
      {
        metric: 'Database Lock Wait Time',
        result: '< 2 ms',
        detail: 'Zero UI screen freezing across 50K+ concurrent multi-currency entries',
      },
    ],
    resultsMethod: 'Method: [dataset · grader · hardware · date]',
    githubUrl: 'https://github.com/harshthanki-codes',
  },
  {
    id: 'dns-watchdog',
    slug: 'dns-watchdog',
    aliases: ['fails-closed-dns-watchdog'],
    tag: 'Security · DevOps',
    title: "DNS filtering that can't be switched off",
    tagline: 'A self-healing watchdog on 35+ workstations, with no license fee.',
    oneSentence: 'A self-healing watchdog on 35+ workstations, with no license fee.',
    keyMetric: '<140 ms to revive',
    headlineNumbers: [
      { label: 'Revival Latency', value: '<140 ms' },
      { label: 'Deployed Workstations', value: '35+' },
      { label: 'Annual Licensing Cost', value: '$0' },
    ],
    status: 'Complete',
    readingTime: '4 min read',
    stack: ['Python', 'Linux eBPF / iptables', 'Systemd', 'Bash'],
    context:
      'Deployed a tamper-resistant DNS filtering watchdog across 35+ company workstations at $0 recurring license cost, maintaining continuous local policy enforcement.',
    howItWorks: {
      description:
        'Dual cross-monitoring watchdogs continuously supervise a tamper-resistant DNS proxy. Kernel-level iptables rules hold outbound port 53 traffic closed and route queries locally while the daemon revives in under 140ms.',
      diagramType: 'dns',
    },
    decisions: [
      {
        decision: 'Dual cross-monitoring daemon architecture with reciprocal heartbeat pings.',
        why: 'Maintains continuous supervision so if either watchdog stops, its peer restarts it in under 140ms.',
      },
      {
        decision: 'Default-drop kernel firewall rule with local proxy redirect.',
        why: 'Ensures zero uninspected DNS queries escape during the sub-140ms daemon restart window.',
      },
    ],
    results: [
      {
        metric: 'Watchdog Process Revival Time',
        result: '< 140 ms',
        detail: 'Automatic cross-daemon revival verified across 35+ company workstations',
      },
      {
        metric: 'Unfiltered Packet Leakage',
        result: '0 packets',
        detail: 'Closed kernel firewall rules hold outbound DNS inspection active throughout restart cycles',
      },
      {
        metric: 'Annual Licensing Cost',
        result: '$0',
        detail: 'Self-hosted across 35+ workstations with zero recurring commercial security fees',
      },
    ],
    resultsMethod: 'Method: [dataset · grader · hardware · date]',
    githubUrl: 'https://github.com/harshthanki-codes',
  },
];

export function getAllProjects(): ProjectData[] {
  return PROJECTS_DATA;
}

export function getProjectBySlug(slug: string): ProjectData | undefined {
  return PROJECTS_DATA.find(
    (p) => p.slug === slug || (p.aliases && p.aliases.includes(slug))
  );
}
