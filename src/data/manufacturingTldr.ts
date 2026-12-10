/** Story TL;DR — rail copy from /work/manufacturing/case (qad-manufacturing.html). */

export type TldrSlide = {
  /** Case section data-id, or "hero" for the photo cover */
  id: string;
  name: string;
  copy: string;
  /** cover = photo+video; bake = case section visuals only; empty = no stage chrome */
  stage: 'cover' | 'bake' | 'empty';
};

export const manufacturingTldrSlides: TldrSlide[] = [
  {
    id: 'hero',
    name: 'Manufacturing Intelligence',
    copy: 'Between the signal and the decision. What changed, why it matters, and what to do next — brought to the person on the floor.',
    stage: 'cover',
  },
  {
    id: 'cover',
    name: 'Manufacturing intelligence, told as it happened.',
    copy: 'QAD was introducing an ERP-agnostic AI platform. It had to plug into the systems manufacturers already run, both legacy and new, and bring insights, recommendations, and root-cause analysis to the person on the floor. Pioneering for them: not another dashboard bolted to a single ERP, but a design layer across plants that still matched floor mental models.\n\nI was design lead, with two UX designers, one visual designer, and one design-system designer. We partnered with product and engineering onshore and offshore. Discovery opened in mid-June 2026, and the live demo had to be ready by September 2026.\n\nPhase 1 (mid-June 2026): discovery before screens. Workshops onshore and offshore, friction synthesized, supply delay locked as the primary case. Low-fidelity concept in front of eng and leadership for critique while the build was still closed.\nPhase 2 (mid-July → Aug 2026): raised fidelity on the supply-delay concept for Chicago and Munich, with tighter IA and a thin design system for critique. Eng handoff in the first week of August 2026. German localization and the agentic concept track for February 2027 ran in parallel.\nPhase 3 (Sep 2026 →): discovery did not validate supply delay as the first job. Everyday purchase-order and supplier loops came first, so we reframed the MVP and moved supply delay behind that work.',
    stage: 'empty',
  },
  {
    id: 'problem',
    name: 'Decisions on the floor were taking weeks.',
    copy: 'This is where the work began. When a part ran late, the plant did not need another alert. It needed a decision. Buyers and planners could see that something had slipped, but they could not hold a clear mental model of why it mattered, who else was hit, or what to do next.\n\nExpertise was walking out with retirements. Root cause and impact lived in different tools. Margin felt the delay next. And plants were staying on older ERP systems, so any new product had to earn trust and still feel natural on the floor.',
    stage: 'bake',
  },
  {
    id: 'edge',
    name: 'AIRA was already in the market.',
    copy: 'AIRA is the competitor. It leans on AI, and we took inspiration from it. We were not trying to copy it. QAD’s systems are larger, so the reason to build our own was to keep that breadth and stay closer to how a plant actually runs.',
    stage: 'bake',
  },
  {
    id: 'phases',
    name: 'The work fell into three phases.',
    copy: 'I have written it in the order things happened. Phase 1 started in mid-June 2026. Phase 2 started in mid-July 2026, and the handoff to development started in the first week of August 2026. Phase 3 is what we heard from customers after the September 2026 events.',
    stage: 'bake',
  },
  {
    id: 'domain',
    name: 'We learned the plant before drawing screens.',
    copy: 'Workshops ran in person and online, with the QAD team onshore and offshore. The first cut was the problems people already had, not a feature list. Each stage had more roles than we could design for — so we held the plant as one simple scenario before drawing screens.\n\nThis is one example of how a seat plant runs: a car seat, from inbound parts to the customer dock. The work sits in three phases — Source to pay, Plan to produce, and Order to cash. The tags on the map mark which phase each bay is in.\n\nThe stake is supply. When a supplier cannot ship — frames, foam chem, or cover fabric — receiving stalls, the make line waits, and the customer promise slips. This map is that single flow: suppliers in, through the plant, out to customers.',
    stage: 'bake',
  },
  {
    id: 'pains',
    name: 'Where the friction showed up.',
    copy: 'Dummy notes from the workshops — challenges and pain points we heard before we locked the first case. Replace with verified quotes later.',
    stage: 'bake',
  },
  {
    id: 'locked',
    name: 'We cut the scope to one case.',
    copy: 'With the product managers, we narrowed the first version to supply delay. The people it had to serve were a buyer, a production planner, a VP, and customer service. Other cases, including OTIF protection, stayed out of this release. Three parts carried it: a glossary, dashboards, and an assistant that only answered what.',
    stage: 'bake',
  },
  {
    id: 'glossary',
    name: 'The glossary came from the ERP they already run.',
    copy: 'We did not invent the metrics. We took the KPIs and formulas already in QAD’s ERP, then sat with the functional product managers and asked what each one means, who uses it, and how it helps them decide. That became one living document, and the glossary was written from it. It also had to work for customers who are not on QAD, and for customers who stay on an older version. The layer expands to their system.',
    stage: 'bake',
  },
  {
    id: 'dashboards',
    name: 'Dashboards started from something already built.',
    copy: 'Floor managers had been asking engineers for every dashboard change, and each change took weeks. The first version did not open on a blank canvas. People got a set of prebuilt dashboards, so they could see the data and play with it. After that they could build one themselves, or ask the assistant to build one. Underneath is Superset, with our interface on top. Cube was the other option. We kept Superset.',
    stage: 'bake',
  },
  {
    id: 'assistant',
    name: 'The assistant only answered what.',
    copy: 'For the first version we left out why, and we left out root cause. A number is easier to trust when you can see where it came from. A useful answer was a count, a chart, a table, or a dashboard made in the moment. This is a small part of the app, about a fifth of it, and it is what people open most. Why, root cause, and a recommendation were planned for a later release in February 2027.',
    stage: 'bake',
  },
  {
    id: 'pace',
    name: 'We showed the work before we locked it.',
    copy: 'In Mumbai we had about three days to put up a prototype engineering could react to. The first prototypes were in React, so we could get them in front of people on time. We later moved to Angular, because that is what QAD already runs. In Bangalore, leadership sat with the mocks and we kept changing them in the room. A small design system, built in about two days, kept the team drawing in one language. Phase 1 ended with the scope shown. The build had not started.',
    stage: 'bake',
  },
  {
    id: 'system',
    name: 'The system the product is built from.',
    copy: 'MIP components — themes, rail, and controls. The board that kept the product and the demo speaking one language. Open Design system from this rail for the full page.',
    stage: 'bake',
  },
  {
    id: 'build',
    name: 'Phase 2 was the build for September.',
    copy: 'From mid-July 2026 we built the version customers could try at Champions of Manufacturing in Chicago and Munich. The handoff to development started in the first week of August 2026. The interface also had to work in German. That is noted here, and not expanded yet.\n\nThe design system for this phase is the Figma file, QAD Design System V3. Color, type, spacing, icons, and the component pages live there. I have not pulled frames into this page yet.\n\nOpen the React demo. This is the supplier-delay prototype, reused as it was built. The later Angular app is QAD Design Internal. It is not built into a page here yet, so it is not linked as something you can click through.\n\nTwo tracks ran at once. One was the product for the event. The other was the agentic work: by February 2027 the assistant should answer why, find a root cause, and suggest what to do next. We ran workshops with about sixteen functional product managers and found roughly fifteen or sixteen decision loops. We could not map how a decision is carried out in real time, so this track closed on assumptions. For the event we cut the story to supply delay, and those loops down to four. The four titles are still to be named.',
    stage: 'bake',
  },
  {
    id: 'customers',
    name: 'The event worked.',
    copy: 'More than thirty customers signed up in the first two days. The CEO, Sanjay Brahmavarm, showed the prototype on the center stage. NVIDIA signed up to help. What people responded to was simple: the daily work could move onto the system, so a person spends the time on the decision.\n\nAfter a signup, a customer tries the demo for about two weeks, then brings their own data. A full setup is about four months. The first setup, the canonical layer and queries that return properly, was expected to take two to three weeks. As of now, about seventy large plants have signed up for bring-your-own-data.',
    stage: 'empty',
  },
  {
    id: 'phase3',
    name: 'Customers did not want supply delay first.',
    copy: 'In the interviews they asked for the ordinary work: updating purchase orders, and replying to suppliers and to the other people in the loop. Supply delay could come after that. The roles for that first layer are the production planner, the buyer, the VP, sales, and the sales executive. We are not building it from nothing. Kavida is already in use, with persona agents that already have skills. The later call was to put our interface on those agents.\n\nFrom September 2026 we designed the end state first, sat with engineering, and toned it down. The same stretch covered the foundation: user management, tenant management, auditing, and governance. Next is another cut with engineering, then a check with customers on what February 2027 actually needs.',
    stage: 'bake',
  },
  {
    id: 'close',
    name: 'What I take from it.',
    copy: 'The scope kept moving as we understood the plant. The first pass had to stay a draft. Design, product, frontend, and leadership had to get back to one picture when the mock, the Figma file, and the Angular build drifted apart. The early work was in Figma. Later it was Figma and Claude, in a faster loop. Pieces that would have taken months were done in weeks.\n\nOne hard product call was speed. An answer was taking about 20 seconds, and the bar we set was 4 seconds. We moved to AG-UI so the screen shows which tools are in use, instead of waiting on a blank page. The name of the earlier, slower path is still to be confirmed.',
    stage: 'empty',
  },
];

/** Previous overview rail — /work/manufacturing/archive */
export const manufacturingArchiveChapters = [
  {
    name: 'The signal',
    copy: 'Between the signal and the decision. What changed, why it matters, and what to do next — brought to the person on the floor.',
  },
  {
    name: 'Why it matters',
    copy: 'A late part, a line at risk, a promise to a customer. The work is to notice that while there is still time to act.',
  },
  {
    name: 'The next move',
    copy: 'The person on the floor gets a clear next step, not another screen of numbers to hunt through.',
  },
];
