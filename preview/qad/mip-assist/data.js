/* ============================================================
   MIP Assist Showcase — Sample Data
   Mirrors the shapes produced by data/copilotAnswers.js and
   the stores in copilotSession.js / pinsStore.js.
   ============================================================ */

/* ── KPI cards ──────────────────────────────────────────── */
const KPI_SAMPLES = [
  {
    id: 'kpi-1',
    name: 'On-Time Delivery',
    value: '94.2%',
    delta: '+2.1% vs last period',
    deltaDir: 'green',
    sparkline: [88, 89, 91, 90, 92, 94, 94.2],
    updated: 'GOV · 15 min ago',
    target: 'Target 95%',
  },
  {
    id: 'kpi-2',
    name: 'Supplier Lead Time',
    value: '18.4d',
    delta: '+3.2d vs target',
    deltaDir: 'amber',
    sparkline: [14, 15, 16, 17, 17.5, 18, 18.4],
    updated: 'GOV · 32 min ago',
    target: 'Target 15d',
  },
  {
    id: 'kpi-3',
    name: 'Defect Rate',
    value: '3.8%',
    delta: '+1.4% above threshold',
    deltaDir: 'red',
    sparkline: [2.1, 2.3, 2.8, 3.2, 3.5, 3.7, 3.8],
    updated: 'GOV · 8 min ago',
    target: 'Threshold 2.5%',
  },
];

/* ── TrendLine data (7-point series per KPI) ────────────── */
const TREND_SAMPLES = {
  onTime: {
    title: 'On-Time Delivery',
    unit: '%',
    status: 'ok',
    label: 'On track',
    points: [88, 89, 91, 90, 92, 94, 94.2],
    target: 95,
    months: ['Feb','Mar','Apr','May','Jun','Jul','Aug'],
  },
  leadTime: {
    title: 'Supplier Lead Time',
    unit: 'd',
    status: 'warn',
    label: 'At risk',
    points: [14, 15, 16, 17, 17.5, 18, 18.4],
    target: 15,
    months: ['Feb','Mar','Apr','May','Jun','Jul','Aug'],
  },
  defectRate: {
    title: 'Defect Rate',
    unit: '%',
    status: 'risk',
    label: 'Critical',
    points: [2.1, 2.3, 2.8, 3.2, 3.5, 3.7, 3.8],
    target: 2.5,
    months: ['Feb','Mar','Apr','May','Jun','Jul','Aug'],
  },
};

/* ── DonutChart segments ────────────────────────────────── */
const DONUT_SUPPLIER = {
  title: 'Spend by Category',
  center: { value: '$4.2M', sub: 'Total spend' },
  segments: [
    { label: 'Direct materials', pct: 42, color: 'var(--mip-showcase-chart-series-1)' },
    { label: 'Indirect',         pct: 28, color: 'var(--mip-showcase-chart-series-2)' },
    { label: 'Logistics',        pct: 18, color: 'var(--mip-showcase-chart-series-3)' },
    { label: 'Services',         pct: 12, color: 'var(--mip-showcase-chart-series-4)' },
  ],
};

const DONUT_REGIONAL = {
  title: 'Supplier Region Mix',
  center: { value: '127', sub: 'suppliers' },
  segments: [
    { label: 'Americas',   pct: 38, color: 'var(--mip-showcase-chart-series-1)' },
    { label: 'EMEA',       pct: 31, color: 'var(--mip-showcase-chart-series-3)' },
    { label: 'APAC',       pct: 22, color: 'var(--mip-showcase-chart-series-5)' },
    { label: 'Other',      pct:  9, color: 'var(--mip-showcase-chart-series-6)' },
  ],
};

/* ── RankedRows data ─────────────────────────────────────── */
const RANKED_DEFECT = {
  title: 'Defect Contribution by Supplier',
  rows: [
    { rank: 1, label: 'Precision Parts Co.',  val: '1.42%', pct: 100 },
    { rank: 2, label: 'Apex Components Ltd',  val: '0.89%', pct:  63 },
    { rank: 3, label: 'Global Steel Works',   val: '0.71%', pct:  50 },
    { rank: 4, label: 'Eastern Fab Group',    val: '0.48%', pct:  34 },
    { rank: 5, label: 'Nortek Alloys',        val: '0.30%', pct:  21 },
  ],
};

const RANKED_SPEND = {
  title: 'Top Suppliers by Spend',
  rows: [
    { rank: 1, label: 'Apex Components Ltd',  val: '$1.2M', pct: 100 },
    { rank: 2, label: 'Precision Parts Co.',  val: '$0.9M', pct:  75 },
    { rank: 3, label: 'Global Steel Works',   val: '$0.6M', pct:  50 },
    { rank: 4, label: 'Nortek Alloys',        val: '$0.4M', pct:  33 },
    { rank: 5, label: 'Eastern Fab Group',    val: '$0.3M', pct:  25 },
  ],
};

/* ── AnswerTable data ─────────────────────────────────────── */
const TABLE_SUPPLIER = {
  title: 'Supplier Performance Summary',
  columns: ['Supplier', 'OTD', 'Lead Time', 'Defects', 'Status'],
  rows: [
    { cols: ['Apex Components', '96.1%', '14d', '1.2%'],  status: 'ok'   },
    { cols: ['Precision Parts', '88.4%', '21d', '3.8%'],  status: 'risk' },
    { cols: ['Global Steel',    '92.0%', '17d', '2.1%'],  status: 'warn' },
    { cols: ['Eastern Fab',     '94.8%', '15d', '1.6%'],  status: 'ok'   },
    { cols: ['Nortek Alloys',   '79.2%', '26d', '4.9%'],  status: 'risk' },
  ],
};

/* ── State cards ─────────────────────────────────────────── */
const STATE_SAMPLES = {
  restricted: {
    type: 'restricted',
    label: 'Access restricted',
    desc: 'You do not have permission to view supplier financial data. Contact your administrator to request access.',
    cta: 'Request access',
  },
  unavailable: {
    type: 'unavailable',
    label: 'Data unavailable',
    desc: 'Supplier lead-time data is not available for the selected period. Try adjusting the date range.',
    cta: null,
  },
  empty: {
    type: 'empty',
    label: 'All clear',
    desc: 'No exceptions found for this supplier group in the selected period.',
    cta: null,
  },
  limit: {
    type: 'limit',
    label: 'Daily limit reached',
    desc: 'You have used all 40 daily queries. Resets at midnight UTC.',
    cta: 'Upgrade plan',
  },
};

/* ── Question bank ───────────────────────────────────────── */
const STARTER_QUESTIONS = [
  { id: 'q1', text: 'Which suppliers are driving the highest defect rate this quarter?', category: 'Supply Chain' },
  { id: 'q2', text: 'What is the on-time delivery trend for our top 10 suppliers?',       category: 'Supply Chain' },
  { id: 'q3', text: 'Summarize open purchase orders exceeding 30 days lead time.',         category: 'Procurement' },
  { id: 'q4', text: 'Compare spend by category vs same period last year.',                 category: 'Finance'     },
  { id: 'q5', text: 'Which regions have the highest supplier concentration risk?',          category: 'Risk'        },
  { id: 'q6', text: 'Show me KPIs for the Apex Components supplier scorecard.',            category: 'Supplier'    },
];

const BUILDER_METRIC_NAMES = [
  'On-Time Delivery',
  'Supplier Lead Time',
  'Defect Rate',
  'Spend Utilization',
  'PO Cycle Time',
  'Inventory Turnover',
];

/* ── Pinned answers ──────────────────────────────────────── */
const PINNED_ITEMS = [
  {
    id: 'pin-1',
    question: 'Which suppliers are driving the highest defect rate this quarter?',
    summary: '3 suppliers account for 84% of total defects. Precision Parts Co. leads at 1.42%.',
    pinnedAt: '2026-08-10T09:14:00Z',
  },
  {
    id: 'pin-2',
    question: 'Summarize open POs exceeding 30 days lead time.',
    summary: '14 open POs with avg lead time of 37d. Highest exposure: Eastern Fab Group ($312K).',
    pinnedAt: '2026-08-09T14:22:00Z',
  },
];

/* ── Sample message thread ───────────────────────────────── */
const THREAD_MESSAGES = [
  {
    id: 'm1',
    role: 'user',
    text: 'Which suppliers are driving the defect rate above threshold?',
    ts: '2026-08-10T09:12:00Z',
  },
  {
    id: 'm2',
    role: 'assistant',
    state: 'complete',
    text: 'Three suppliers account for 84% of the defect rate breach. Precision Parts Co. leads at 1.42% — well above the 2.5% threshold aggregate. The full ranked breakdown is below.',
    viz: 'ranked',
    followups: [
      'Show me the PO history for Precision Parts Co.',
      'What corrective actions are open for these suppliers?',
      'Compare this to Q2 defect rates.',
    ],
    evidence: { source: 'QAD ERP · Supplier Scorecard', ts: 'Updated 8 min ago' },
    confidence: 0.91,
    ts: '2026-08-10T09:12:18Z',
  },
  {
    id: 'm3',
    role: 'user',
    text: 'Show me the PO history for Precision Parts Co.',
    ts: '2026-08-10T09:13:05Z',
  },
  {
    id: 'm4',
    role: 'assistant',
    state: 'loading',
    label: 'Querying ERP…',
    ts: '2026-08-10T09:13:06Z',
  },
];

/* ── Glossary terms (for KPIGlossaryPanel) ───────────────── */
const GLOSSARY_TERMS = [
  {
    term: 'On-Time Delivery',
    abbr: 'OTD',
    definition: 'Percentage of customer orders delivered on or before the confirmed ship date.',
    formula: 'OTD = (On-time shipments / Total shipments) × 100',
    source: 'QAD ERP · Shipping Module',
    updated: '2026-08-01',
  },
  {
    term: 'Defect Rate',
    abbr: 'DR',
    definition: 'Percentage of received goods failing incoming quality inspection.',
    formula: 'DR = (Rejected lots / Total received lots) × 100',
    source: 'QAD ERP · Quality Module',
    updated: '2026-08-01',
  },
  {
    term: 'Lead Time',
    abbr: 'LT',
    definition: 'Average calendar days from purchase order issue to goods receipt.',
    formula: 'LT = Σ(Receipt Date − PO Date) / n',
    source: 'QAD ERP · Purchasing Module',
    updated: '2026-08-01',
  },
];

/* ── Entity detail (for EntityPanel deep-dive) ──────────── */
const ENTITY_APEX = {
  name: 'Apex Components Ltd',
  type: 'Tier 1 Supplier',
  id: 'SUP-0042',
  fields: [
    { key: 'OTD (trailing 90d)',  val: '96.1%' },
    { key: 'Defect rate',         val: '1.2%'  },
    { key: 'Avg lead time',       val: '14d'   },
    { key: 'Open POs',            val: '12 orders' },
    { key: 'YTD spend',           val: '$1.2M' },
    { key: 'Risk rating',         val: 'Low'   },
    { key: 'Contract expiry',     val: '2027-03-31' },
    { key: 'Primary category',    val: 'Direct materials' },
  ],
};

/* ── Export ──────────────────────────────────────────────── */
window.SHOWCASE_DATA = {
  KPI_SAMPLES,
  TREND_SAMPLES,
  DONUT_SUPPLIER,
  DONUT_REGIONAL,
  RANKED_DEFECT,
  RANKED_SPEND,
  TABLE_SUPPLIER,
  STATE_SAMPLES,
  STARTER_QUESTIONS,
  BUILDER_METRIC_NAMES,
  PINNED_ITEMS,
  THREAD_MESSAGES,
  GLOSSARY_TERMS,
  ENTITY_APEX,
};
