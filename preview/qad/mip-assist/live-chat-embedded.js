(function(){
  'use strict';
  const root=document.getElementById('live-chat');
  if(!root) return;
  const stream=root.querySelector('[data-live-stream]');
  const input=root.querySelector('[data-live-input]');
  const send=root.querySelector('[data-live-send]');
  const composer=root.querySelector('[data-live-composer]');
  const usage=root.querySelector('[data-live-usage]');
  const status=root.querySelector('[data-live-status]');
  const toast=document.createElement('div');
  toast.className='mip-live-toast'; toast.setAttribute('role','status'); toast.setAttribute('aria-live','polite'); document.body.appendChild(toast);
  const timers=new Set();
  function later(fn,ms){const id=setTimeout(()=>{timers.delete(id);fn()},ms);timers.add(id);return id}
  function clearTimers(){timers.forEach(clearTimeout);timers.clear()}
  function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
  function scrollEnd(){requestAnimationFrame(()=>{stream.scrollTop=stream.scrollHeight})}
  function notify(msg){toast.textContent=msg;toast.classList.add('show');later(()=>toast.classList.remove('show'),1800)}
  function setStatus(label,tone){status.textContent=label;status.style.color=tone==='risk'?'var(--mip-signal-risk)':tone==='accent'?'var(--mip-signal-accent)':'var(--mip-signal-success)'}
  function add(html){const wrap=document.createElement('div');wrap.innerHTML=html.trim();const node=wrap.firstElementChild;stream.appendChild(node);scrollEnd();return node}
  function message(role,text,meta,tone){return add(`<div class="mip-live-row ${role}"><div class="mip-live-message ${role} ${tone||''}"><div>${esc(text)}</div><span class="mip-live-meta">${esc(meta||'')}</span></div></div>`)}
  function thinking(text,tone){return add(`<div class="mip-live-thinking ${tone||''}" data-live-thinking><span class="mip-live-dots" aria-hidden="true"><i></i><i></i><i></i></span><span>${esc(text)}</span></div>`)}
  function card(title,subtitle,body,tone,icon){return add(`<div class="mip-live-card ${tone||''}"><div class="mip-live-card-head"><span class="mip-icon-mask ${icon||'icon-spark'}" aria-hidden="true"></span><div class="mip-live-card-title"><b>${esc(title)}</b><small>${esc(subtitle||'')}</small></div></div><div class="mip-live-card-body">${body}</div></div>`)}
  function tool(kind,summary,state,details,icon){const cls=state==='Failed'?'failed':state==='Running'||state==='Queued'?'running':'done';const node=add(`<div class="mip-live-tool ${cls}"><button class="mip-live-tool-trigger" type="button" aria-expanded="false"><span class="mip-icon-mask ${icon||'icon-tool-live'}" aria-hidden="true"></span><span class="kind">${esc(kind)}</span><span class="summary">${esc(summary)}</span><span class="state">${esc(state)}</span><span class="mip-live-chevron" aria-hidden="true"></span></button><div class="mip-live-tool-panel" aria-hidden="true">${details||''}</div></div>`);return node}
  function approval(title,body,destructive){return add(`<div class="mip-live-approval" data-live-approval><div class="eyebrow">${destructive?'Destructive action - approval required':'Needs your approval'}</div><h4>${esc(title)}</h4><p>${esc(body)}</p><div class="mip-live-buttons"><button class="mip-live-btn primary" data-live-approve>Allow once</button><button class="mip-live-btn secondary" data-live-session>This session</button><button class="mip-live-btn danger" data-live-reject>Reject</button></div></div>`)}
  function evidence(){return card('Evidence checked','3 verified sources',`<div class="mip-live-evidence-grid"><div class="mip-live-evidence"><b>Changeover log</b><span>Duration +27%</span></div><div class="mip-live-evidence"><b>Feeder telemetry</b><span>34 min stoppage</span></div><div class="mip-live-evidence"><b>Downtime events</b><span>Restart delay +18 min</span></div></div>`,'','icon-report')}
  function recommendation(){return card('Recommended next action','Expected recovery: 1.1 hours today',`<p>Move the next changeover forward by 20 minutes and complete a feeder check before restart.</p><div class="mip-live-buttons"><button class="mip-live-btn primary">Create action</button><button class="mip-live-btn secondary" data-live-case="Citations">Show evidence</button></div>`,'risk','icon-spark')}
  function plan(){return card('Investigation plan','2 of 4 steps complete',`<div class="mip-live-plan"><div class="mip-live-step"><span class="done">&#10003;</span><strong>Read changeover events</strong><span class="done">Done</span></div><div class="mip-live-step"><span class="done">&#10003;</span><strong>Compare feeder stoppages</strong><span class="done">Done</span></div><div class="mip-live-step"><span class="doing">&#9679;</span><strong>Estimate recoverable loss</strong><span class="doing">Running</span></div><div class="mip-live-step"><span>&#9675;</span><strong>Prepare recommended action</strong><span>Queued</span></div></div>`,'','icon-report')}
  const cases={
    'With attachments':()=>message('user','Review the attached shift handoff and compare it with the downtime evidence.','You - 10:42 - shift-handoff.pdf, feeder-log.csv'),
    'Edited message':()=>message('user','Why is Line 4 downtime rising during the current shift?','You - edited just now'),
    'Streaming reply':()=>{const n=message('assistant','Changeover duration rose 27% and feeder stoppages','MIP Assist - streaming');let t='Changeover duration rose 27% and feeder stoppages are becoming more frequent during the current shift.';let i=n.querySelector('div>div');let p=i.textContent.length;const tick=()=>{if(p<t.length){p=Math.min(t.length,p+4);i.textContent=t.slice(0,p);later(tick,55)}else n.querySelector('.mip-live-meta').textContent='MIP Assist - complete'};tick()},
    'Skeleton':()=>card('Preparing answer','First-token loading state','<div class="mip-live-plan"><div style="height:10px;width:38%;background:var(--mip-border-soft)"></div><div style="height:10px;width:90%;background:var(--mip-border-soft)"></div><div style="height:10px;width:70%;background:var(--mip-border-soft)"></div></div>','','icon-loader-live'),
    'Thought - collapsed':()=>tool('Reasoning','Operational evidence considered','Done','<p>Reasoning is collapsed by default. Expand to review the summary without exposing unnecessary internal detail.</p>','icon-spark'),
    'Plan':()=>plan(),
    'Fan-out':()=>card('Parallel investigation','3 specialist tasks',`<div class="mip-live-plan"><div class="mip-live-step"><span class="doing">&#9679;</span><strong>Downtime agent</strong><span class="doing">Running</span></div><div class="mip-live-step"><span class="done">&#10003;</span><strong>Feeder agent</strong><span class="done">Done</span></div><div class="mip-live-step"><span>&#9675;</span><strong>Recovery agent</strong><span>Queued</span></div></div>`,'','icon-users'),
    'Command - asking':()=>approval('Run production recovery analysis','This command reads current shift data and creates no changes.',false),
    'Command - destructive':()=>approval('Advance changeover schedule by 20 minutes','This changes the production schedule and affects the current shift plan.',true),
    'Command - running':()=>tool('Command','npm run tokens:build','Running','<p>Regenerating semantic CSS variables from approved tokens...</p>','icon-command'),
    'Command - done':()=>tool('Command','npm run tokens:build','Done','<p>Token build completed successfully. 355 variables generated.</p>','icon-command'),
    'Command - failed':()=>{const n=tool('Command','npm run tokens:build','Failed','<p>Build failed: unresolved alias in chart/series-4.</p><button class="mip-live-btn secondary" data-live-retry>Retry</button>','icon-command');n.classList.add('open');n.querySelector('button').setAttribute('aria-expanded','true')},
    'Command - rejected':()=>card('Command rejected','No changes were made','<p>The requested operation was rejected. MIP Assist will continue with a read-only alternative.</p>','warning','icon-x'),
    'Edit - review':()=>card('Review proposed edit','Button.tsx',`<div class="mip-live-code"><div class="mip-live-code-head"><span>Proposed diff</span><span>Review required</span></div><pre>- border: 1px solid blue;\n+ border: var(--mip-control-stroke-focus) solid var(--mip-action-focus-ring);</pre></div><div class="mip-live-buttons"><button class="mip-live-btn primary">Apply</button><button class="mip-live-btn secondary">Dismiss</button></div>`,'','icon-report'),
    'Edit - applied':()=>card('Edit applied','1 file updated','<p>The focus treatment now uses the MIP semantic focus token.</p>','success','icon-check'),
    'Escalation':()=>card('Supervisor review recommended','Confidence below operational threshold','<p>The evidence is mixed. Escalate this decision before changing the schedule.</p>','warning','icon-users'),
    'Unrecoverable':()=>card('This action cannot be undone','Permanent production-history change','<p>MIP Assist requires explicit destructive confirmation before continuing.</p>','risk','icon-alerts'),
    'Read':()=>tool('Read','src/tokens/tokens.json','Done','<pre>{ "mode": "Light/Dark", "variables": 355 }</pre>','icon-read-live'),
    'Search':()=>tool('Search','button state matrix accessibility','Done','<p>3 sources found with focus-visible guidance and button state coverage.</p>','icon-search-live'),
    'Search running':()=>tool('Search','design token naming conventions','Running','<p>Searching component registry, documentation and token files...</p>','icon-search-live'),
    'MCP call':()=>tool('Call','figma.search_design_system','Done','<pre>{ "components": 12, "variables": 48 }</pre>','icon-tool-live'),
    'MCP needs auth':()=>card('Connection needs authorization','notion.search',`<p>The connected source is not authorized for this workspace.</p><div class="mip-live-buttons"><button class="mip-live-btn primary">Connect source</button><button class="mip-live-btn secondary">Skip</button></div>`,'warning','icon-tool-live'),
    'Parallel group':()=>card('Parallel tool group','3 operations',`<div class="mip-live-plan"><div class="mip-live-step"><span class="done">&#10003;</span><strong>Read tokens.json</strong><span class="done">Done</span></div><div class="mip-live-step"><span class="done">&#10003;</span><strong>Read Button.tsx</strong><span class="done">Done</span></div><div class="mip-live-step"><span class="doing">&#9679;</span><strong>Read theme.css</strong><span class="doing">Running</span></div></div>`,'','icon-layers'),
    'Long-running':()=>{const n=tool('Task','Full component audit','Running','<p>Auditing variants, theme modes, typography, accessibility and icon bindings.</p>','icon-loader-live');later(()=>{n.classList.remove('running');n.classList.add('done');n.querySelector('.state').textContent='Done';n.querySelector('.mip-live-tool-panel').innerHTML='<p>Audit completed: 54 component sets, 0 broken instances.</p>'},2200)},
    'Code':()=>card('Code response','Button focus token example',`<div class="mip-live-code"><div class="mip-live-code-head"><span>CSS</span><button class="mip-live-btn secondary" data-live-copy>Copy</button></div><pre>.button:focus-visible {\n  outline: var(--mip-control-stroke-focus) solid var(--mip-action-focus-ring);\n}</pre></div>`,'','icon-command'),
    'Truncated':()=>card('Output truncated','Large result set','<p>Only the first 100 results are shown. Refine the request or load the next page.</p>','warning','icon-report'),
    'Terminal running':()=>tool('Terminal','npm run validate','Running','<pre>Running component, theme and accessibility validation...</pre>','icon-command'),
    'Terminal failed':()=>tool('Terminal','npm run validate','Failed','<pre>ERROR: 1 component is missing a text-style binding.</pre>','icon-command'),
    'Diff':()=>card('Diff','2 lines changed',`<div class="mip-live-code"><div class="mip-live-code-head"><span>Button.tsx</span><span>+1 -1</span></div><pre>- color: #2563eb;\n+ color: var(--mip-action-focus-ring);</pre></div>`,'','icon-report'),
    'Rich prose':()=>card('Operational summary','Evidence-backed explanation','<p><strong>Primary finding:</strong> delayed restart is the largest recoverable loss.</p><p>Changeover duration increased while feeder stoppages created an additional 34 minutes of downtime.</p>','','icon-spark'),
    'Citations':()=>card('Sources checked','3 verified sources','<p>[1] Changeover log - current shift<br>[2] Downtime events - Line 4<br>[3] Feeder telemetry - last 24 hours</p>','success','icon-report'),
    'Stopped':()=>card('Response stopped','User interrupted generation','<p>The partial response is preserved. Continue generation or ask a different question.</p>','warning','icon-x'),
    'Hit the length limit':()=>card('Response limit reached','The answer is longer than the current output limit','<p>Continue from the last section or ask for a shorter summary.</p>','warning','icon-report'),
    '92% of the context window used':()=>card('Context window almost full','92% used','<p>Start a new investigation soon or summarize the current context before continuing.</p>','warning','icon-alerts'),
    'Rate limit reached':()=>card('Rate limit reached','Try again shortly','<p>No data was changed. Retry after the cooldown period.</p>','risk','icon-alerts'),
    'The model returned an error':()=>card('MIP Assist could not complete the response','Model error',`<p>Retry the request. If the problem persists, preserve the current evidence and start a new response.</p><div class="mip-live-buttons"><button class="mip-live-btn secondary" data-live-retry>Retry</button></div>`,'risk','icon-alerts'),
    'You are offline':()=>card('You are offline','Connection unavailable','<p>Previously loaded evidence remains visible. New searches and tool calls are paused.</p>','warning','icon-alerts'),
    'I wont run that':()=>card('I will not run that action','Safety boundary','<p>The requested action is outside the permitted operational scope. I can help with a safe read-only alternative.</p>','warning','icon-alerts'),
    'Im not certain about this one':()=>card('Low-confidence answer','Confidence 54%','<p>The evidence is incomplete. I recommend verifying feeder telemetry before acting on this conclusion.</p>','warning','icon-spark'),
    'This run will be expensive':()=>card('High-cost run','Estimated 8-12 minutes',`<p>This investigation will use multiple sources and parallel tools.</p><div class="mip-live-buttons"><button class="mip-live-btn primary">Continue</button><button class="mip-live-btn secondary">Use quick mode</button></div>`,'warning','icon-loader-live'),
    'Commands':()=>card('Commands','Slash-command menu',`<div class="mip-live-plan"><div class="mip-live-step"><span>/</span><strong>/plan</strong><span>outline first</span></div><div class="mip-live-step"><span>/</span><strong>/test</strong><span>run the suite</span></div><div class="mip-live-step"><span>/</span><strong>/review</strong><span>review the diff</span></div></div>`,'','icon-command')
  };
  function systemNotice(text,risk){return card(risk?'Risk notice':'System notice',risk?'Attention required':'Context update',`<p>${esc(text)}</p>`,risk?'risk':'','icon-alerts')}
  function syncComposerAction(){
    const hasText=!!input.value.trim();
    if(!input.disabled){
      send.disabled=!hasText;
      send.classList.toggle('active',hasText);
      send.classList.toggle('idle',!hasText);
    }
  }
  function setComposerState(state,silent){
    const wrap=root.querySelector('.mip-live-composer-wrap');
    wrap.dataset.state=state;
    composer.classList.remove('focused','disabled');
    input.disabled=false;
    input.placeholder='Ask MIP Assist about operations, risk or root cause...';
    if(usage){usage.textContent='40 / 40';usage.className='composer-usage usage-normal';}
    if(state==='focused'){
      composer.classList.add('focused');
      input.focus();
      if(!silent)notify('Composer focused');
    } else if(state==='loading'){
      composer.classList.add('disabled');
      input.disabled=true;send.disabled=true;send.classList.remove('active');send.classList.add('idle');
      input.placeholder='Working through the current context...';
      if(!silent)notify('Composer loading');
    } else if(state==='disabled'){
      composer.classList.add('disabled');
      input.disabled=true;send.disabled=true;send.classList.remove('active');send.classList.add('idle');
      input.placeholder='Composer unavailable in this state';
      if(!silent)notify('Composer disabled');
    } else {
      input.blur();
      syncComposerAction();
      if(!silent)notify('Composer default');
    }
  }
  const coreCases={
    'User neutral':()=>message('user','Can you summarize the current Line 4 downtime?','You - just now'),
    'User risk':()=>message('user','Stop the line and change the schedule now.','You - risk request','risk'),
    'Assistant neutral':()=>message('assistant','Downtime is concentrated around changeover restart and feeder stoppages.','MIP Assist - evidence-backed'),
    'Assistant risk':()=>message('assistant','This recommendation changes the production schedule and needs explicit approval.','MIP Assist - risk','risk'),
    'Thinking neutral':()=>thinking('Checking the current operational evidence...'),
    'Thinking risk':()=>thinking('Evaluating a high-impact operational action...','risk'),
    'System neutral':()=>systemNotice('3 verified sources are available for this investigation.',false),
    'System risk':()=>systemNotice('One required telemetry source is stale. Verify before acting.',true),
    'Mobile user neutral':()=>{const n=message('user','What changed in the last 24 hours?','You - mobile');n.querySelector('.mip-live-message').style.maxWidth='358px'},
    'Mobile user risk':()=>{const n=message('user','Move the changeover immediately.','You - mobile risk','risk');n.querySelector('.mip-live-message').style.maxWidth='358px'},
    'Evidence summary':()=>card('Evidence summary','Updated 2 min ago','<p>Changeover duration and feeder stoppages explain most of the increase.</p>','','icon-report'),
    'Evidence sources':()=>card('Evidence sources','3 of 3 available','<p>Changeover log - downtime events - feeder telemetry</p>','success','icon-report'),
    'Evidence metric':()=>card('Estimated recovery','Confidence 78%','<p><strong>1.1 hours recoverable today</strong></p>','success','icon-trend'),
    'Recommendation neutral':()=>card('Recommended next action','Low-risk operational response','<p>Prepare the feeder check before the next changeover.</p><div class="mip-live-buttons"><button class="mip-live-btn primary">Create action</button><button class="mip-live-btn secondary">Show evidence</button></div>','','icon-spark'),
    'Recommendation risk':()=>recommendation(),
    'Composer default':()=>setComposerState('default'),
    'Composer focused':()=>setComposerState('focused'),
    'Composer loading':()=>setComposerState('loading'),
    'Composer disabled':()=>setComposerState('disabled'),
    'Thinking live':()=>thinking('MIP Assist is still working through the evidence...')
  };
  function runCase(name){const fn=cases[name];if(fn){fn();notify(name+' added to the conversation')}}
  function reset(){clearTimers();stream.innerHTML='';setComposerState('default',true);setStatus('Ready');message('user','Why is Line 4 downtime rising today?','You - 10:42');message('assistant','I will compare changeover duration, feeder stoppages and restart delay for the current shift.','MIP Assist - evidence-backed');scrollEnd()}
  function runDemo(){reset();setStatus('Working','accent');const seq=[['Thinking - live',()=>thinking('Checking changeover, feeder and downtime evidence...')],['Plan',plan],['Read',cases.Read],['Search running',cases['Search running']],['Fan-out',cases['Fan-out']],['Evidence',evidence],['Command - asking',cases['Command - asking']]];seq.forEach((x,i)=>later(()=>x[1](),500+i*600));later(()=>{recommendation();setStatus('Ready')},500+seq.length*600)}
  function sendMessage(text){const value=(text||input.value).trim();if(!value)return;message('user',value,'You - just now');input.value='';syncComposerAction();setStatus('Thinking','accent');const t=thinking('Working through the current operational context...');later(()=>{t.remove();message('assistant','I found a measurable change in the current shift. I am checking supporting evidence before recommending an action.','MIP Assist - streaming');cases['Search running']();later(()=>{evidence();recommendation();setStatus('Ready')},850)},700)}
  root.addEventListener('click',e=>{
    const coreBtn=e.target.closest('[data-live-core]');if(coreBtn){const fn=coreCases[coreBtn.dataset.liveCore];if(fn){fn();notify(coreBtn.dataset.liveCore+' state shown')}return}
    const caseBtn=e.target.closest('[data-live-case]');if(caseBtn){runCase(caseBtn.dataset.liveCase);return}
    const toolBtn=e.target.closest('.mip-live-tool-trigger');if(toolBtn){const toolNode=toolBtn.closest('.mip-live-tool');const open=toolNode.classList.toggle('open');toolBtn.setAttribute('aria-expanded',String(open));const panel=toolNode.querySelector('.mip-live-tool-panel');if(panel)panel.setAttribute('aria-hidden',String(!open));return}
    const approve=e.target.closest('[data-live-approve]');if(approve){const a=approve.closest('[data-live-approval]');a.innerHTML='<div class="eyebrow" style="color:var(--mip-signal-success)">Approved once</div><h4>Permission granted</h4><p>The operation may continue for this request.</p>';notify('Action approved');setStatus('Working','accent');later(()=>{cases['Command - running']();later(()=>{cases['Command - done']();setStatus('Ready')},1200)},300);return}
    const session=e.target.closest('[data-live-session]');if(session){const a=session.closest('[data-live-approval]');a.innerHTML='<div class="eyebrow" style="color:var(--mip-signal-success)">Approved for this session</div><h4>Session permission granted</h4><p>Matching operations can continue until the session ends.</p>';notify('Session permission granted');return}
    const reject=e.target.closest('[data-live-reject]');if(reject){const a=reject.closest('[data-live-approval]');a.innerHTML='<div class="eyebrow">Rejected</div><h4>No changes were made</h4><p>MIP Assist will continue using read-only evidence.</p>';notify('Action rejected');setStatus('Ready');return}
    const retry=e.target.closest('[data-live-retry]');if(retry){notify('Retry started');setStatus('Working','accent');later(()=>{cases['Command - done']();setStatus('Ready')},900);return}
    const copy=e.target.closest('[data-live-copy]');if(copy){const pre=copy.closest('.mip-live-code').querySelector('pre');if(navigator.clipboard)navigator.clipboard.writeText(pre.innerText);notify('Code copied');return}
    const suggestion=e.target.closest('[data-live-suggestion]');if(suggestion){input.value=suggestion.textContent.trim();composer.classList.add('focused');input.focus();syncComposerAction();return}
  });
  send.addEventListener('click',()=>sendMessage());
  input.addEventListener('input',syncComposerAction);
  input.addEventListener('focus',()=>composer.classList.add('focused'));
  input.addEventListener('blur',()=>composer.classList.remove('focused'));
  input.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();sendMessage()}});
  root.querySelector('[data-live-reset]').addEventListener('click',reset);
  root.querySelector('[data-live-demo]').addEventListener('click',runDemo);
  reset();
})();
