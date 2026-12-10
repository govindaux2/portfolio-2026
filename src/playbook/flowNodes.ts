export type FlowSeg = 'stp' | 'ptp' | 'otc';

export type FlowNode = {
  id: string;
  label: string;
  seg: FlowSeg;
  segLabel: string;
  desc: string;
  people: string[];
  investment: string;
  erosion: string;
  src: string;
  pill?: string;
  href?: string;
  risk?: boolean;
};

export type FlowBand = {
  id: string;
  kicker: string;
  title: string;
  pathClass: 'path-in' | 'path-make' | 'path-out';
  phaseLabel: string;
  phaseClass: FlowSeg | 'mixed';
  note?: string;
  nodes: FlowNode[];
};

const cut = (file: string) => `/preview/qad-seat-playbook/flow-cutouts/${file}?v=oneflow-1`;

export const FLOW_BANDS: FlowBand[] = [
  {
    id: 'suppliers',
    kicker: 'Suppliers in',
    title: 'Frame · Foam · Fabric',
    phaseLabel: 'Source to pay',
    phaseClass: 'stp',
    pathClass: 'path-in',
    nodes: [
      {
        id: 'supply-steel',
        label: 'Supply 1 · Frame steel',
        pill: 'Frame steel',
        seg: 'stp',
        segLabel: 'Source to pay',
        desc: 'Ships stamped frames and brackets into receiving.',
        people: ["Plant's buyer"],
        investment: '—',
        erosion: '—',
        src: cut('supply-steel.png'),
      },
      {
        id: 'supply-foam',
        label: 'Supply 2 · Foam chem',
        pill: 'Foam chem',
        seg: 'stp',
        segLabel: 'Source to pay',
        desc: 'Ships foam chemicals and pad blanks for pour & cure.',
        people: ["Plant's buyer"],
        investment: '—',
        erosion: '—',
        src: cut('supply-foam.png'),
      },
      {
        id: 'supply-fabric',
        label: 'Supply 3 · Cover fabric',
        pill: 'Cover fabric',
        seg: 'stp',
        segLabel: 'Source to pay',
        desc: 'Ships leather and fabric rolls for cut & sew.',
        people: ["Plant's buyer"],
        investment: '—',
        erosion: '—',
        src: cut('supply-fabric.png'),
      },
    ],
  },
  {
    id: 'receiving',
    kicker: 'Make line',
    title: 'Receiving',
    phaseLabel: 'Source to pay',
    phaseClass: 'stp',
    pathClass: 'path-make',
    nodes: [
      {
        id: 'receiving',
        label: 'Receiving / warehouse',
        pill: 'Receiving',
        seg: 'stp',
        segLabel: 'Source to pay',
        desc: 'Dock, ASN, put-away — parts enter the plant and stage for kitting.',
        people: ['Warehouse lead', 'Logistics coordinator'],
        investment: '$2.4M plant · est.',
        erosion: '$380K/mo · est.',
        src: cut('receiving.png'),
        href: '/preview/qad-seat-playbook/receiving.html',
      },
    ],
  },
  {
    id: 'offices',
    kicker: 'Make line',
    title: 'Purchasing · Planning',
    phaseLabel: 'Source to pay · Plan to produce',
    phaseClass: 'mixed',
    pathClass: 'path-make',
    nodes: [
      {
        id: 'purchasing',
        label: 'Purchasing',
        pill: 'Purchasing',
        seg: 'stp',
        segLabel: 'Source to pay',
        desc: 'POs, supplier releases, expedites, and alternate-source calls.',
        people: ['Buyer', 'Commodity manager'],
        investment: '$1.1M ops · est.',
        erosion: '$1.2M/mo · est.',
        src: cut('purchasing.png'),
        href: '/preview/qad-seat-playbook/purchasing.html',
        risk: true,
      },
      {
        id: 'planning',
        label: 'Planning',
        pill: 'Planning',
        seg: 'ptp',
        segLabel: 'Plan to produce',
        desc: 'Work orders, frozen-zone schedule, substitution calls when parts slip.',
        people: ['Production planner', 'Scheduler'],
        investment: '$900K ops · est.',
        erosion: '$1.1M/mo · est.',
        src: cut('planning.png'),
        href: '/preview/qad-seat-playbook/planning.html',
      },
    ],
  },
  {
    id: 'fabricate',
    kicker: 'Make line',
    title: 'Metal · Foam · Cut & sew',
    phaseLabel: 'Plan to produce',
    phaseClass: 'ptp',
    pathClass: 'path-make',
    nodes: [
      {
        id: 'metal',
        label: 'Metal',
        pill: 'Metal',
        seg: 'ptp',
        segLabel: 'Plan to produce',
        desc: 'Frames, stampings, weld cells for the seat structure.',
        people: ['Press supervisor', 'Weld tech lead'],
        investment: '$4.8M cells · est.',
        erosion: '$560K/mo · est.',
        src: cut('metal.png'),
        href: '/preview/qad-seat-playbook/metal.html',
      },
      {
        id: 'foam',
        label: 'Foam',
        pill: 'Foam',
        seg: 'ptp',
        segLabel: 'Plan to produce',
        desc: 'Pour, cure, and trim pads for cushions and backs.',
        people: ['Foam process engineer', 'Mold tech'],
        investment: '$3.2M molds · est.',
        erosion: '$760K/mo · est.',
        src: cut('foam.png'),
        href: '/preview/qad-seat-playbook/foam.html',
      },
      {
        id: 'cut-sew',
        label: 'Cut & sew',
        pill: 'Cut & sew',
        seg: 'ptp',
        segLabel: 'Plan to produce',
        desc: 'Covers cut, sewn, and sequenced to the make line.',
        people: ['Cutting room lead', 'Sewing line lead'],
        investment: '$2.1M room · est.',
        erosion: '$640K/mo · est.',
        src: cut('cut-sew.png'),
        href: '/preview/qad-seat-playbook/cut-sew.html',
      },
    ],
  },
  {
    id: 'finish',
    kicker: 'Make line',
    title: 'Final assembly · Quality',
    phaseLabel: 'Plan to produce',
    phaseClass: 'ptp',
    pathClass: 'path-make',
    nodes: [
      {
        id: 'assembly',
        label: 'Final assembly',
        pill: 'Final assembly',
        seg: 'ptp',
        segLabel: 'Plan to produce',
        desc: 'Build complete seats on the make line — highest idle cost on delay.',
        people: ['Assembly supervisor', 'Team lead'],
        investment: '$6.5M line · est.',
        erosion: '$1.9M/mo · est.',
        src: cut('assembly.png'),
        href: '/preview/qad-seat-playbook/assembly.html',
        risk: true,
      },
      {
        id: 'quality',
        label: 'Quality',
        pill: 'Quality',
        seg: 'ptp',
        segLabel: 'Plan to produce',
        desc: 'Inspect, contain, release — evidence before the seat ships.',
        people: ['Quality engineer', 'Incoming inspector'],
        investment: '$1.4M lab · est.',
        erosion: '$300K/mo · est.',
        src: cut('quality.png'),
        href: '/preview/qad-seat-playbook/quality.html',
      },
    ],
  },
  {
    id: 'customers',
    kicker: 'Customers out',
    title: 'Shipping',
    phaseLabel: 'Order to cash',
    phaseClass: 'otc',
    pathClass: 'path-out',
    nodes: [
      {
        id: 'shipping',
        label: 'Shipping / JIS',
        pill: 'Shipping / JIS',
        seg: 'otc',
        segLabel: 'Order to cash',
        desc: 'Sequence racks, ASN, dock windows — keep the customer promise.',
        people: ['Shipping lead', 'Customer service'],
        investment: '$2.8M dock · est.',
        erosion: '$1.5M/mo · est.',
        src: cut('shipping.png'),
        href: '/preview/qad-seat-playbook/shipping.html',
        risk: true,
      },
    ],
  },
];
