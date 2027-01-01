/* RELAY: an original, offline orchestration workbench. All events and evidence are fictional. */
const briefs = {
  incident:{label:'Review a service slowdown',code:'RLY-041',task:'Review a service slowdown',detail:'Sample request: application response time has increased. Draft a review note before anyone changes the service.',route:'infra'},
  release:{label:'Prepare a release checklist',code:'RLY-042',task:'Prepare a release checklist',detail:'Sample request: organize the evidence needed to hand a small app release to its reviewer.',route:'dev'},
  weekly:{label:'Summarize a weekly report',code:'RLY-043',task:'Summarize a weekly report',detail:'Sample request: turn fictional weekly operations figures into a concise decision brief.',route:'analyst'}
};
const roles = {
  infra:{name:'Infrastructure',sub:'Service reliability',id:'01',prompt:'Review service impact and the supplied observations.',artifact:'Impact assessment'},
  dev:{name:'Developer',sub:'Build & delivery',id:'02',prompt:'Organize implementation requirements and verification.',artifact:'Delivery checklist'},
  analyst:{name:'Analyst',sub:'Evidence & insight',id:'03',prompt:'Summarize observations, assumptions and uncertainty.',artifact:'Decision brief'}
};
const responses = {
  incident:{infra:'Sample impact: elevated latency in the application tier. Compare the supplied service trends, record affected users and confirm the escalation owner before any change.',dev:'Sample checklist: confirm reproducible symptoms, document release context and assign an owner to review the change history.',analyst:'Sample brief: latency is the reported trend; scope and duration remain open questions. Request verified business impact and a reliable observation window.'},
  release:{infra:'Sample readiness note: confirm service dependencies, responsible owners and a documented recovery contact before the release review.',dev:'Sample checklist: acceptance criteria, test results, review owner, release notes and a rollback decision point. All remain subject to human confirmation.',analyst:'Sample release brief: group evidence into passed, pending and unknown. Highlight unresolved criteria before making the recommendation.'},
  weekly:{infra:'Sample report: separate service availability, incidents and outstanding maintenance. Mark fictional metrics as examples rather than verified performance.',dev:'Sample delivery summary: group completed tasks, blocked changes and next review dates; identify ownership rather than assuming readiness.',analyst:'Sample executive brief: 12 planned tasks, 9 marked complete, 3 pending in this fictional exercise. Confirm source totals and caveats before sharing.'}
};
const descriptions = {
  intake:['Request intake','Structured brief','Goal, constraints and requested outcome.'],
  infra:['Infrastructure agent','Specialist workspace','Service reliability and impact context.'],
  dev:['Development agent','Specialist workspace','Implementation and verification context.'],
  analyst:['Analysis agent','Specialist workspace','Evidence, confidence and reporting context.'],
  review:['Human approval','Decision gate','Nothing is executed or published. A person decides whether the draft is acceptable.'],
  delivery:['Handoff complete','Review artifact','A sample result and decision record, retained only on this page.']
};
const roleIcon = {infra:'<path d="M4 8h16v4H4zM4 14h16v4H4zM7 10h1M7 16h1"/>',dev:'<path d="m9 6-6 6 6 6m6-12 6 6-6 6m-4 3 2-18"/>',analyst:'<path d="M4 20h16M6 16v-5m6 5V5m6 11V8"/><path d="m4 9 7-5 7 3" opacity=".35"/>',intake:'<path d="M4 7h16v12H4zM8 3h8v4M8 12h8m-8 4h5"/>',review:'<path d="m12 3 9 9-9 9-9-9 9-9Z"/><path d="m8 12 3 3 5-6"/>',delivery:'<path d="M6 4h9l4 4v12H6zM14 4v5h5M9 13h7m-7 3h5"/>'};
// Distinct original geometric role stamps, with a common hexagonal instrument silhouette.
const roleStamps={
  infra:`<path d="M24 2 43 13v22L24 46 5 35V13Z" fill="#372b33" stroke="#9e7759" stroke-width="1.1"/>
    <path d="m24 7 14 8-14 8-14-8Z" fill="#c58e5c"/><path d="m10 15 14 8v7l-14-8Z" fill="#94603d"/><path d="m24 23 14-8v7l-14 8Z" fill="#5a3c35"/>
    <path d="m10 26 14 8 14-8v7l-14 8-14-8Z" fill="#a2704c" stroke="#e5b779" stroke-width=".7"/><path d="m10 26 14 8 14-8M24 34v7" fill="none" stroke="#e0b382" stroke-width="1"/>
    <path d="m12 22 3 1.7m2 1.1 3 1.7m-8 5.2 3 1.7 5 2.8" fill="none" stroke="#ffe4b9" stroke-linecap="round" stroke-width="1.2"/>
    <circle cx="31.5" cy="28.2" r="1.3" fill="#fbde9a"/><circle cx="35" cy="26.3" r="1" fill="#fbde9a"/>
    <path d="M24 8v9m-4.5-4.5h9" stroke="#fae1b2" stroke-width="1" stroke-linecap="round"/>`,
  dev:`<path d="M24 2 43 13v22L24 46 5 35V13Z" fill="#242c40" stroke="#6b8dc0" stroke-width="1.1"/>
    <path d="m24 8 15 8v15l-15 9-15-9V16Z" fill="#293857" stroke="#a6c9ff" stroke-width="1"/>
    <path d="m24 8 15 8-15 8-15-8z" fill="#7ba7ec"/><path d="M24 24v16l-15-9V16z" fill="#405782"/>
    <path d="m18 18-5 4 5 5m12-9 5 4-5 5" fill="none" stroke="#edf4ff" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="m26 16-4 14m-3 5h10" fill="none" stroke="#ccdfff" stroke-width="1.35" stroke-linecap="round"/>
    <circle cx="24" cy="35" r="2.4" fill="#b4d1ff"/>`,
  analyst:`<path d="M24 2 43 13v22L24 46 5 35V13Z" fill="#382b4b" stroke="#a58ac9" stroke-width="1.1"/>
    <circle cx="24" cy="23" r="14" fill="#45375d" stroke="#a78ecd" stroke-width="1"/><circle cx="24" cy="23" r="10.5" fill="#8b70bd" stroke="#ded0ff" stroke-width="1.3"/>
    <path d="M15 24c2.5-7 8-9 15-7-2.4 5.2-6.7 8.7-15 7Z" fill="#c7b0fa" opacity=".7"/>
    <circle cx="24" cy="23" r="4.5" fill="#382855"/><circle cx="22.5" cy="21.4" r="1.7" fill="#f1e7ff"/>
    <path d="M24 6v5m0 24v6M7 23h5m24 0h5m-7-10 3-3M14 33l-3 3" stroke="#e8d9ff" stroke-width="1.5" stroke-linecap="round"/>
    <path d="m24 13 2 10-2 10-2-10Z" fill="#f5ebff" opacity=".52"/>`
};
const icon = name => roleStamps[name] ? '<svg viewBox="0 0 48 48" aria-hidden="true" focusable="false">'+roleStamps[name]+'</svg>' : '<svg viewBox="0 0 24 24" fill="none" aria-hidden="true" stroke="currentColor" stroke-width="1.45" stroke-linecap="round" stroke-linejoin="round">'+roleIcon[name]+'</svg>';

export function mountRelay(el){
  if (!el || el.dataset.relayMounted === 'true') return;
  el.dataset.relayMounted='true';
  el.innerHTML=`<section class="relay-shell" aria-label="Interactive agent orchestration simulation">
    <header class="relay-top">
      <div class="relay-mark"><span class="relay-mark-icon" aria-hidden="true">✳</span><span>RELAY<span class="relay-mark-suffix"> / workflows</span></span></div>
      <span class="relay-safety"><i aria-hidden="true"></i> OFFLINE SIMULATION</span>
    </header>
    <div class="relay-banner">
      <div><div class="relay-eyebrow">ORCHESTRATION WORKBENCH · 01</div><h4>From one request<br>to <em>accountable handoffs.</em></h4><p>Pick a fictional brief. Route it to a specialist, inspect the generated sample, then make the human review decision yourself.</p></div>
      <div class="relay-counter" aria-label="Role design covers 27 roles across eight departments"><div><strong>27</strong><span>ROLES DESIGNED</span></div><div><strong>08</strong><span>DEPARTMENTS</span></div><small>Prototype scope · 3 role routes below</small></div>
    </div>
    <div class="relay-controls">
      <label class="relay-task-label">01 / SAMPLE BRIEF<select class="relay-brief">${Object.entries(briefs).map(([id,b])=>`<option value="${id}">${b.label}</option>`).join('')}</select></label>
      <div class="relay-live-label"><span class="relay-eyebrow">SESSION ID</span><strong class="relay-code">RLY-041</strong><span class="relay-status" role="status" aria-live="polite">Ready to route</span></div>
      <div class="relay-actions"><button class="relay-primary" type="button">Route request <span aria-hidden="true">→</span></button><button class="relay-reset" type="button" aria-label="Reset simulation">↺ Reset</button></div>
    </div>
    <div class="relay-workspace">
      <div class="relay-map-area">
        <div class="relay-section-heading"><span>02 / ROUTING MAP</span><small>Click nodes to inspect or select</small></div>
        <div class="relay-diagram">
          <svg class="relay-connections" viewBox="0 0 800 370" preserveAspectRatio="none" aria-hidden="true">
            <defs><pattern id="relay-grid-pattern" width="20" height="20" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".8" fill="#8471aa" opacity=".21"/></pattern></defs>
            <rect width="800" height="370" fill="url(#relay-grid-pattern)"/>
            <path class="relay-edge relay-edge-to-infra" d="M150 185 H210 Q225 185 225 170 V85 Q225 70 240 70 H290"/>
            <path class="relay-edge relay-edge-to-dev" d="M150 185 H290"/>
            <path class="relay-edge relay-edge-to-analyst" d="M150 185 H210 Q225 185 225 200 V285 Q225 300 240 300 H290"/>
            <path class="relay-edge relay-edge-from-infra" d="M448 70 H485 Q500 70 500 85 V170 Q500 185 515 185 H550"/>
            <path class="relay-edge relay-edge-from-dev" d="M448 185 H550"/>
            <path class="relay-edge relay-edge-from-analyst" d="M448 300 H485 Q500 300 500 285 V200 Q500 185 515 185 H550"/>
            <path class="relay-edge relay-edge-delivery" d="M650 185 H704"/>
            <circle class="relay-junction" cx="225" cy="185" r="5"/><circle class="relay-junction" cx="500" cy="185" r="5"/>
          </svg>
          <span class="relay-col-label relay-col-intake">INBOX</span><span class="relay-col-label relay-col-roles">SPECIALISTS</span><span class="relay-col-label relay-col-review">APPROVAL</span><span class="relay-col-label relay-col-delivery">OUTPUT</span>
          <button class="relay-node relay-node-intake" data-node="intake" type="button"><span class="relay-node-icon">${icon('intake')}</span><strong>Request</strong><small>Intake</small><span class="relay-node-state">READY</span></button>
          ${Object.entries(roles).map(([id,r])=>`<button class="relay-node relay-node-role relay-node-${id}" data-node="${id}" type="button"><span class="relay-node-icon">${icon(id)}</span><strong>${r.name}</strong><small>${r.sub}</small><span class="relay-node-state">STANDBY</span></button>`).join('')}
          <button class="relay-node relay-node-review" data-node="review" type="button"><span class="relay-node-icon">${icon('review')}</span><strong>Human</strong><small>Decision</small><span class="relay-node-state">LOCKED</span></button>
          <button class="relay-node relay-node-delivery" data-node="delivery" type="button"><span class="relay-node-icon">${icon('delivery')}</span><strong>Result</strong><small>Handoff</small><span class="relay-node-state">LOCKED</span></button>
        </div>
        <div class="relay-map-foot"><span><i aria-hidden="true"></i> Assigned path</span><span><i aria-hidden="true"></i> Alternate routes</span><span><i aria-hidden="true"></i> Human gate</span></div>
      </div>
      <aside class="relay-inspector">
        <div class="relay-section-heading"><span>03 / INSPECTOR</span><small class="relay-inspect-id">NODE · INTAKE</small></div>
        <div class="relay-inspector-content" aria-live="polite"><div class="relay-inspector-title"></div><div class="relay-inspector-desc"></div><div class="relay-artifact"></div></div>
        <div class="relay-decision"><span>HUMAN DECISION</span><p class="relay-gate-note">Available after a draft is produced.</p><div><button type="button" class="relay-approve" disabled>✓ Approve draft</button><button type="button" class="relay-return" disabled>↺ Return to role</button></div></div>
      </aside>
    </div>
    <div class="relay-bottom"><div class="relay-event-panel"><div class="relay-section-heading"><span>04 / HANDOFF LEDGER</span><small>Local evidence trail</small></div><ol class="relay-log" aria-live="polite" aria-relevant="additions"></ol></div><div class="relay-boundary"><span>DESIGN PRINCIPLE</span><strong>Human review is the boundary.</strong><p>This prototype simulates coordination, not autonomous execution. No accounts, private data, actual agents, or network requests are involved.</p></div></div>
  </section>`;
  let brief='incident',route=briefs[brief].route,step=0,inspect='intake',events=[], returned=0;
  const $=s=>el.querySelector(s), $$=s=>[...el.querySelectorAll(s)];
  const add=(title,detail)=>events.push({title,detail});
  const init=()=>{step=0;returned=0;inspect='intake';events=[];add('Sample request loaded',briefs[brief].task+' · route suggested: '+roles[route].name+'.');};
  const statusText=()=>['Ready to route','Assigned · '+roles[route].name,'Draft ready · review required','Approved · handoff complete'][step];
  function render(){
    $('.relay-code').textContent=briefs[brief].code;
    $('.relay-status').textContent=statusText();
    $('.relay-primary').disabled=step>=2;
    $('.relay-primary').innerHTML=['Route request <span aria-hidden="true">→</span>','Generate sample draft <span aria-hidden="true">→</span>','Awaiting human review','Session complete'][step];
    $('.relay-brief').disabled=step!==0;
    $('.relay-approve').disabled=step!==2;
    $('.relay-return').disabled=step!==2;
    $('.relay-gate-note').textContent=step===3?'Decision recorded. Reset to start a new run.':step===2?'Review the sample draft before accepting it.':'Available after a draft is produced.';
    $$('.relay-edge').forEach(n=>{n.classList.toggle('relay-edge-selected',n.classList.contains('relay-edge-to-'+route)||n.classList.contains('relay-edge-from-'+route));n.classList.toggle('relay-edge-active',(step>=1&&n.classList.contains('relay-edge-to-'+route))||(step>=2&&n.classList.contains('relay-edge-from-'+route))||(step===3&&n.classList.contains('relay-edge-delivery')));});
    $$('.relay-node').forEach(n=>{
      const id=n.dataset.node, role=!!roles[id], selected=id===route, isInspected=id===inspect;
      n.setAttribute('aria-pressed',String(isInspected));
      n.classList.toggle('relay-node-inspected',isInspected);
      n.classList.toggle('relay-node-routed',selected);
      const done=(id==='intake'&&step>=1)||(selected&&step>=2)||(id==='review'&&step===3)||(id==='delivery'&&step===3);
      const active=(selected&&step===1)||(id==='review'&&step===2);
      n.classList.toggle('relay-node-done',done);n.classList.toggle('relay-node-active',active);
      let label=id==='intake'?(step?'RECEIVED':'READY'):role?(selected?(step>=2?'DRAFTED':step===1?'ASSIGNED':'ROUTE'):'STANDBY'):id==='review'?(step===3?'APPROVED':step===2?'REVIEW NOW':'LOCKED'):(step===3?'READY':'LOCKED');
      n.querySelector('.relay-node-state').textContent=label;
      n.setAttribute('aria-label',descriptions[id][0]+' · '+label+(role&&step===0?' · Select route':' · Inspect'));
    });
    const [label,kind,desc]=descriptions[inspect];
    $('.relay-inspect-id').textContent='NODE · '+inspect.toUpperCase();
    $('.relay-inspector-title').innerHTML='<span class="relay-inspector-icon">'+icon(inspect)+'</span><div><small>'+kind+'</small><strong>'+label+'</strong></div>';
    $('.relay-inspector-desc').textContent=desc;
    let input,output,artifactLabel;
    if(inspect==='intake'){input=briefs[brief].detail;artifactLabel='Routing instruction';output='Assigned route: '+roles[route].name+'. Select any specialist before dispatch to test another approach.';}
    else if(roles[inspect]){input=roles[inspect].prompt;artifactLabel=roles[inspect].artifact;if(inspect!==route){output='Alternate route. No sample artifact on this path in the current run.';}else{output=step>=2?responses[brief][route]+(returned?' · Revised sample adds an explicit reviewer checklist.':''):'No draft yet. Route the request, then generate the sample draft.';}}
    else if(inspect==='review'){input='Specialist draft · '+roles[route].name;artifactLabel='Review evidence';output=step>=2?responses[brief][route]+(returned?' · Revised sample adds an explicit reviewer checklist.':''):'Waiting for a fictional specialist draft.';}
    else{input='Human decision record';artifactLabel='Delivered artifact';output=step===3?'Approved sample · '+responses[brief][route]:'Waiting for approval. No delivery is simulated before the human gate.';}
    const artifact=$('.relay-artifact');artifact.replaceChildren();
    for(const [heading,value] of [['INPUT',input],[artifactLabel.toUpperCase(),output]]){let item=document.createElement('div');let small=document.createElement('small');small.textContent=heading;let p=document.createElement('p');p.textContent=value;item.append(small,p);artifact.append(item);}
    const log=$('.relay-log');const oldLength=log.children.length;if(oldLength>events.length)log.replaceChildren();
    if(log.children.length===events.length&&log.lastElementChild?.dataset.detail!==events.at(-1)?.detail)log.replaceChildren();
    events.slice(log.children.length).forEach((e,i)=>{const li=document.createElement('li');li.dataset.detail=e.detail;let seq=document.createElement('span');seq.textContent=String(log.children.length+1).padStart(2,'0');let group=document.createElement('div');let b=document.createElement('strong');b.textContent=e.title;let sm=document.createElement('small');sm.textContent=e.detail;group.append(b,sm);li.append(seq,group);log.append(li);});
  }
  $('.relay-brief').addEventListener('change',e=>{brief=e.target.value;route=briefs[brief].route;init();$('.relay-log').replaceChildren();render();});
  $$('.relay-node').forEach(n=>n.addEventListener('click',()=>{inspect=n.dataset.node;if(step===0&&roles[inspect]&&route!==inspect){route=inspect;add('Route adjusted',roles[route].name+' selected manually for the sample brief.');}render();}));
  $('.relay-primary').addEventListener('click',e=>{
    const keyboard=e.detail===0;
    if(step===0){step=1;inspect=route;add('Request routed',roles[route].name+' receives scope and sample brief.');}
    else if(step===1){step=2;inspect='review';add('Draft handed to human',roles[route].artifact+' generated from a fixed fictional example.');}
    render();if(keyboard&&step===2)$('.relay-approve').focus();
  });
  $('.relay-approve').addEventListener('click',e=>{if(step!==2)return;step=3;inspect='delivery';add('Human decision recorded','Approved for simulated handoff. No external action taken.');render();if(e.detail===0)$('.relay-reset').focus();});
  $('.relay-return').addEventListener('click',e=>{if(step!==2)return;returned++;step=1;inspect=route;add('Review returned','Reviewer requested a clearer checklist. Draft remains local and unapproved.');render();if(e.detail===0)$('.relay-primary').focus();});
  $('.relay-reset').addEventListener('click',()=>{route=briefs[brief].route;init();$('.relay-log').replaceChildren();render();});
  init();render();
}
