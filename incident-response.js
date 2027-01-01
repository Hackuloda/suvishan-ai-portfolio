// Deterministic Tier-3 training exercise. All input, actions and results are fictional.
const m=(label,unit,before,pass,fail,operator,target,precision=0)=>({label,unit,before,pass,fail,operator,target,precision});
const scenarios={
 'INC-1042':{
  discipline:'DATABASE',label:'Database connection pressure',owner:'Database on-call + application owner',
  scope:'Checkout and order history',decision:'Return traffic to verified healthy connection capacity',
  premise:'The sample points toward connection-pool pressure. Confirm query waits, healthy alternate capacity and transaction ownership before requesting a change.',
  plan:'Exercise a controlled traffic shift to a known healthy pool. Keep active transactions intact; stage the change with the database and application owners.',
  guard:'Owner acceptance · available alternate capacity · no retry of unresolved transactions · agreed stop condition.',
  risk:'A shift could increase pressure elsewhere or affect in-flight requests.',
  rollback:'Restore the prior routing state; freeze further simulated changes and re-escalate the original incident.',
  prevention:'Add pool-wait alerting, capacity review, ownership and a documented test of the traffic-shift plan.',
  metrics:[m('API response · p95',' ms',1820,220,950,'≤',300),m('Pool utilization','%',96,58,92,'≤',75),m('Checkout success','%',97.1,99.95,98.2,'≥',99.9,2)],
  recovery:{edge:'42 ms',api:'220 ms',database:'35 ms'},degraded:{edge:'112 ms',api:'950 ms',database:'690 ms'}
 },
 'INC-1043':{
  discipline:'SERVER / COMPUTE',label:'Report worker saturation',owner:'Compute on-call + reporting owner',
  scope:'Daily reporting and exports',decision:'Shift new jobs to validated healthy capacity',
  premise:'Arrival rate exceeds completion rate and queue age rises. Check worker health, capacity availability and whether long-running jobs are blocking progress.',
  plan:'Exercise a staged shift of new assignments to validated healthy worker capacity. Preserve jobs already running; verify queue status and completion rate.',
  guard:'Reporting owner acceptance · healthy target capacity · in-flight job protection · stop criterion.',
  risk:'Redistribution may add contention or create delayed/duplicate output if job ownership is unclear.',
  rollback:'Return new assignments to the prior schedule; preserve unfinished work and escalate capacity constraints.',
  prevention:'Alert on queue age and completion-to-arrival ratio; document capacity thresholds and safe ownership of in-flight jobs.',
  metrics:[m('Outstanding jobs',' jobs',286,24,190,'≤',50),m('Completion rate','/min',14,52,18,'≥',34),m('Worker CPU utilization','%',94,58,91,'≤',80)],
  recovery:{worker:'52 jobs/min',queue:'24 jobs'},degraded:{worker:'18 jobs/min',queue:'190 jobs'}
 },
 'INC-1044':{
  discipline:'IDENTITY / ACCESS',label:'Identity latency drift',owner:'Identity on-call + service owner',
  scope:'Staff sign-in and session renewal',decision:'Rehearse failback to validated healthy identity capacity',
  premise:'Renewals are successful but the sample shows sustained latency. Verify session continuity and investigate the recent change before intervention.',
  plan:'Exercise a gradual return of new sign-ins to the baseline healthy identity capacity. Do not modify credentials, permissions or current sessions.',
  guard:'Identity owner approval · confirmed alternate capacity · protected current sessions · compare renewal success.',
  risk:'Changing service routing can disrupt active sessions or mask the original latency cause.',
  rollback:'Restore prior routing and monitor renewal behavior; keep the advisory open for further investigation.',
  prevention:'Trend renewal latency and success separately; maintain a testable, approved identity recovery plan.',
  metrics:[m('Identity response',' ms',284,38,210,'≤',80),m('API response',' ms',180,95,160,'≤',150),m('Renewal success','%',99.5,99.95,99.4,'≥',99.9,2)],
  recovery:{identity:'38 ms',api:'95 ms',edge:'15 ms'},degraded:{identity:'210 ms',api:'160 ms',edge:'51 ms'}
 },
 'INC-1045':{
  discipline:'NETWORK',label:'Intermittent edge packet loss',owner:'Network on-call + application owner',
  scope:'Ingress / checkout connectivity',decision:'Rehearse controlled path isolation to a verified alternate',
  premise:'Loss and RTT rose together at the edge while downstream compute and storage are nominal. Correlate interface error samples and redundant-path health.',
  plan:'Exercise moving a small sample of traffic to the prevalidated healthy alternate path. Maintain management reachability and check downstream service health.',
  guard:'Network owner approval · alternate path validated · management access preserved · agreed stop criterion.',
  risk:'An alternate path may lack capacity or cause route instability; degraded application requests could continue.',
  rollback:'Restore the prior forwarding choice, stop the exercise change and re-escalate to network owners if thresholds still fail.',
  prevention:'Monitor error/loss/latency by path, record change context and periodically exercise an approved alternate-path recovery.',
  metrics:[m('Edge packet loss','%',3.8,.12,2.1,'≤',.5,2),m('Network RTT · p95',' ms',210,32,120,'≤',50),m('Request success','%',97.3,99.95,98.1,'≥',99.9,2)],
  recovery:{edge:'32 ms',api:'118 ms'},degraded:{edge:'120 ms',api:'240 ms'}
 }
};
const stages={
 locked:['INVESTIGATION','Evidence not yet correlated'],
 ready:['PLAN','Ready to propose a controlled exercise'],
 proposed:['AUTHORIZATION','Plan awaits a human decision'],
 rejected:['HOLD','Plan rejected; no change simulated'],
 approved:['AUTHORIZED','Human approval recorded'],
 ran:['EXERCISE','Simulated change staged; verify before closure'],
 verified:['VERIFIED','All sample acceptance criteria met'],
 failed:['DEGRADED','One or more criteria failed; rollback required'],
 rolledBack:['ROLLED BACK','Prior sample state restored; incident remains open'],
 closed:['CLOSED','Exercise complete; RCA draft available']
};
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const format=(v,metric)=>v.toLocaleString('en-US',{maximumFractionDigits:metric.precision})+metric.unit;
const check=(v,metric)=>metric.operator==='≤'?v<=metric.target:v>=metric.target;
const hasRun=s=>['ran','verified','failed','closed'].includes(s);
const hasVerified=s=>['verified','failed','closed'].includes(s);
const svgMark=()=>`<svg viewBox="0 0 280 126" class="ir-instrument-art" aria-hidden="true"><defs><pattern id="irGrid" width="14" height="14" patternUnits="userSpaceOnUse"><path d="M14 0H0v14" fill="none" stroke="#7bcac8" stroke-opacity=".11"/></pattern></defs><rect x="0" y="0" width="280" height="126" fill="url(#irGrid)"/><path d="M7 96L70 118 273 62 210 41Z" fill="#172f35" stroke="#486e73"/><path d="M22 91 70 108 258 57M70 118v-10M273 62v-5" fill="none" stroke="#739b99" opacity=".55"/><g stroke="#8ac6c4" stroke-width="1"><path d="M32 48l47 16 40-15-47-17Z" fill="#244950"/><path d="M32 48v30l47 16V64Z" fill="#142f33"/><path d="M79 64v30l40-15V49Z" fill="#1d3a42"/><path d="M39 58l33 11m-33-2 33 11m-33-2 33 11M89 68l21-8m-21 16 21-8" opacity=".8"/></g><g stroke="#b8c9bd"><path d="M147 20l52-17 63 23-52 18Z" fill="#3d5f5a"/><path d="M147 20v43l63 24V44Z" fill="#172d31"/><path d="M210 44v43l52-17V26Z" fill="#29433f"/><path d="M154 31l49 18v27l-49-18Z" fill="#10201f"/><path d="M158 52l6-6 7 7 6-2 8 12 10-4" fill="none" stroke="#b9efe0" stroke-width="1.5"/></g><path d="M119 70l16 5 12-4" stroke="#ffcb7d" stroke-width="2" stroke-dasharray="4 3" fill="none"/><path d="M134 78l3-7 7 3" stroke="#ffcb7d" fill="none"/><circle cx="32" cy="48" r="3" fill="#6ce8cd"/><text x="2" y="17" fill="#a9e0d8" font-size="9">01 / SIGNAL</text><path d="M37 21v13l-5 14" fill="none" stroke="#81c3bc"/><text x="173" y="110" fill="#ffc985" font-size="9">02 / DECISION</text><path d="M225 100v-9l15-12" fill="none" stroke="#ffc985"/></svg>`;
export function mountResponse(host, hooks){
 const box=document.createElement('section');box.className='ir-console';box.id='incident-response';box.setAttribute('aria-labelledby','ir-title');
 host.append(box);
 box.innerHTML=`
 <header class="ir-header"><span class="ir-brand"><i aria-hidden="true">⌘</i><b>INCIDENT / RESPONSE</b></span><span class="ir-safety"><i></i> TIER 3 TRAINING · OFFLINE</span></header>
 <div class="ir-hero"><div><p class="ir-kicker">RESOLUTION WORKBENCH / 01</p><h4 id="ir-title">Make the call.<br><em>Verify before closure.</em></h4><p>Follow a fictional incident from signal to recovery. Explore the evidence, authorize a controlled exercise, and verify the outcome against explicit acceptance criteria.</p></div><div class="ir-art">${svgMark()}<span>ILLUSTRATED CONTROL PLANE · NOT LIVE</span></div></div>
 <div class="ir-selector"><label><span class="ir-kicker">SCENARIO</span><select id="ir-scenario" aria-label="Choose incident scenario"></select></label><div class="ir-scope"><span class="ir-kicker">BUSINESS IMPACT / OWNER</span><strong class="ir-scope-label"></strong><small class="ir-owner"></small></div><div class="ir-clock"><span class="ir-kicker">SCENARIO CLOCK</span><b>+00m</b><small>Illustrative, not measured</small></div></div>
 <ol class="ir-rail" aria-label="Incident response lifecycle"><li data-ir-phase="0"><span>01</span><b>Evidence</b></li><li data-ir-phase="1"><span>02</span><b>Plan</b></li><li data-ir-phase="2"><span>03</span><b>Authorize</b></li><li data-ir-phase="3"><span>04</span><b>Exercise</b></li><li data-ir-phase="4"><span>05</span><b>Verify / RCA</b></li></ol>
 <div class="ir-status-line"><span class="ir-led"><i></i><b id="ir-status"></b></span><span class="ir-status-detail" role="status" aria-live="polite"></span></div>
 <div class="ir-grid"><section class="ir-plan" aria-labelledby="ir-plan-title"><div class="ir-label"><span>01 / DECISION RECORD</span><span class="ir-domain"></span></div><h5 id="ir-plan-title">Evidence &amp; proposed change</h5><div class="ir-finding"><span class="ir-kicker">OBSERVATION</span><p class="ir-detection"></p></div><div class="ir-finding"><span class="ir-kicker">CORRELATION / HYPOTHESIS</span><p class="ir-correlation"></p></div>
 <div class="ir-plan-detail"><span class="ir-kicker">PROPOSED EXERCISE</span><strong class="ir-decision"></strong><p class="ir-plan-copy"></p><div class="ir-guards"><span class="ir-kicker">PRECONDITIONS</span><p class="ir-guard"></p><span class="ir-kicker">RISK / REVERSAL</span><p class="ir-risk"></p><p class="ir-rollback-note"></p></div></div>
 <label class="ir-branch"><span>Outcome to rehearse</span><select id="ir-branch"><option value="pass">Recovery meets the criteria</option><option value="fail">Degraded result → rollback</option></select><small>Training branch, not an AI prediction.</small></label><div class="ir-gate"><span class="ir-kicker">HUMAN CHANGE GATE</span><b class="ir-gate-label"></b><p class="ir-gate-copy"></p><div class="ir-actions"><button type="button" data-ir-action="investigate">Correlate evidence →</button><button type="button" data-ir-action="propose">Propose plan →</button><button type="button" data-ir-action="approve">Approve plan</button><button type="button" data-ir-action="reject">Reject / hold</button><button type="button" data-ir-action="run">Run simulation →</button><button type="button" data-ir-action="verify">Verify criteria →</button><button type="button" data-ir-action="close">Close exercise / RCA →</button><button type="button" data-ir-action="rollback">Rollback exercise</button><button type="button" data-ir-action="revise">Review &amp; resubmit →</button></div><button type="button" class="ir-jump-checks">Inspect acceptance checks ↓</button></div></section>
 <section class="ir-validation" aria-labelledby="ir-validation-title"><div class="ir-label"><span>02 / ACCEPTANCE TEST</span><span>FICTIONAL METRICS</span></div><h5 id="ir-validation-title">Recovery verification</h5><button type="button" class="ir-jump-plan">↑ Review decision record</button><div class="ir-verdict"><div class="ir-dial" aria-hidden="true"><svg viewBox="0 0 100 100"><circle class="ir-dial-track" cx="50" cy="50" r="40"/><circle class="ir-dial-value" cx="50" cy="50" r="40" pathLength="100"/></svg><b class="ir-dial-count">—</b></div><div><strong class="ir-verdict-title">Not evaluated</strong><p class="ir-verdict-copy">Approval and a simulated change are required before verification.</p></div></div><div class="ir-metrics"></div><p class="ir-metric-note">All readings are fixed training examples. Sample acceptance criteria are illustrative; no live measurement, RTO/RPO result or actual recovery is implied.</p>
 <div class="ir-rca" hidden><span class="ir-kicker">03 / RCA DRAFT · TRAINING</span><h5 class="ir-rca-title"></h5><dl class="ir-rca-list"></dl><p>Hypothesis and proposed follow-up, not evidence from a real incident.</p></div></section></div>
 <section class="ir-ledger" aria-labelledby="ir-ledger-title"><div class="ir-ledger-head"><div><span class="ir-kicker">04 / OPERATOR JOURNAL</span><h5 id="ir-ledger-title">Decision trail</h5></div><div><button class="ir-export" type="button">Download journal ↓</button><button class="ir-reset" type="button">Reset exercise</button></div></div><ol class="ir-events" aria-label="Simulated incident audit trail"></ol></section><footer class="ir-footer"><span><i></i> NO REAL CHANGES</span><span>Approval, run, verification and rollback are all local simulations.</span></footer>`;
 const $=s=>box.querySelector(s), $$=s=>[...box.querySelectorAll(s)];
 let incident=null,model=null,stage=0,state='locked',branch='pass',events=[],minutes=0,results=null;
 const add=(name,detail,advance=2)=>{minutes+=advance;events.push({minute:minutes,name,detail});};
 const currentPhase=()=>state==='locked'?0:['ready','rejected'].includes(state)?1:state==='proposed'||state==='approved'?2:state==='ran'?3:4;
 function snapshot(){return {state,verified:hasVerified(state),passed:results?results.every(r=>r.pass):false,values:hasRun(state)?(branch==='pass'?model.recovery:model.degraded):null,rolledBack:state==='rolledBack'};}
 function reset(newIncident){incident=newIncident;model=scenarios[incident.id];stage=0;state='locked';branch='pass';events=[];minutes=0;results=null;add('Incident received',incident.id+' · '+incident.severity+' · '+incident.impact,0);}
 function render(){
  if(!incident)return;
  box.dataset.state=state;box.dataset.branch=branch;
  $('#ir-scenario').value=incident.id;$('.ir-scope-label').textContent=model.scope;$('.ir-owner').textContent=model.owner;$('.ir-clock b').textContent='+'+String(minutes).padStart(2,'0')+'m';
  $('#ir-status').textContent=stages[state][0];$('.ir-status-detail').textContent=stages[state][1];$('.ir-domain').textContent=model.discipline;
  $$('.ir-rail li').forEach((li,i)=>{const p=currentPhase();li.dataset.phase=i<p?'done':i===p?'active':'waiting';if(i===p)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');});
  $('.ir-detection').textContent=incident.detection;
  $('.ir-correlation').textContent=stage===0?'Correlate the sample telemetry before forming a hypothesis.':stage===1?incident.evidence:incident.evidence+' '+incident.hypothesis;
  $('.ir-plan-detail').hidden=stage!==2;$('.ir-decision').textContent=model.decision;$('.ir-plan-copy').textContent=model.plan;
  $('.ir-guard').textContent=model.guard;$('.ir-risk').textContent=model.risk;$('.ir-rollback-note').textContent='Rollback: '+model.rollback;
  $('.ir-branch').hidden=stage!==2;$('#ir-branch').value=branch;$('#ir-branch').disabled=!['ready','rejected','rolledBack'].includes(state);
  $('.ir-gate-label').textContent=stages[state][1];
  $('.ir-gate-copy').textContent={
    locked:'Use the Atlas evidence stages here or above. No change can be proposed before the hypothesis.',
    ready:'Choose a training outcome, review the preconditions and submit the fictional plan for a human decision.',
    proposed:'Inspect the guardrails. Approve to authorize the exercise, or reject to keep the incident open without a change.',
    rejected:'Nothing changed. Review the proposed plan and choose whether to resubmit.',
    approved:'The human gate is recorded. Only now can the local exercise be run.',
    ran:'The selected training result is staged. Compare all criteria before accepting closure.',
    verified:'The simulated result met every threshold. Close the exercise to record a draft RCA, or rehearse rollback.',
    failed:'Do not close as recovered. Restore the prior scenario state and leave the incident open.',
    rolledBack:'The scenario is back at its pre-change values. Record unresolved impact or prepare a revised exercise.',
    closed:'Record the outcome and review preventive work. Reset to try another incident.'
  }[state];
  const actions={locked:['investigate'],ready:['propose'],proposed:['approve','reject'],rejected:['revise'],approved:['run','reject'],ran:['verify','rollback'],verified:['close','rollback'],failed:['rollback'],rolledBack:['revise'],closed:[]}[state];
  $$('.ir-actions button').forEach(b=>b.hidden=!actions.includes(b.dataset.irAction));
  $('[data-ir-action="investigate"]').textContent=stage===0?'Correlate evidence →':'Form hypothesis →';
  const evaluated=hasVerified(state)&&results;
  const count=evaluated?results.filter(r=>r.pass).length:null;
  $('.ir-dial-count').textContent=evaluated?count+'/'+model.metrics.length:'—';
  $('.ir-dial-value').style.strokeDasharray=(evaluated?count/model.metrics.length*100:0)+' 100';
  $('.ir-verdict-title').textContent=state==='rolledBack'?'Incident remains open':evaluated?(count===model.metrics.length?'Criteria met':'Verification failed'):hasRun(state)?'Awaiting verification':'Not evaluated';
  $('.ir-verdict-copy').textContent=state==='rolledBack'?'Prior sample readings restored. A rollback is not recovery.':evaluated?'Each criterion evaluated against the stated sample threshold.':hasRun(state)?'The staged conditions are examples, not measured production results.':'Approval and a simulated change are required before verification.';
  $('.ir-metrics').innerHTML=model.metrics.map((metric,i)=>{
    const value=hasRun(state)?(branch==='pass'?metric.pass:metric.fail):null;
    const pass=evaluated?results[i].pass:null;
    const pct=(v)=>Math.min(100,Math.max(2,(v/Math.max(metric.before,metric.target,metric.pass,metric.fail))*100));
    const polarity=metric.operator==='≤'?'low':'high';
    const currentLabel=state==='rolledBack'?format(metric.before,metric):value===null?'—':format(value,metric);
    const test=state==='rolledBack'?'RESTORED':pass===null?'NOT CHECKED':pass?'PASS':'FAIL';
    return `<article class="ir-metric" data-result="${pass===null?'pending':pass?'pass':'fail'}"><div class="ir-metric-label"><strong>${esc(metric.label)}</strong><span>${esc(test)}</span></div><div class="ir-reading"><div><small>INITIAL SAMPLE</small><b>${format(metric.before,metric)}</b></div><span aria-hidden="true">→</span><div><small>${state==='rolledBack'?'RESTORED SAMPLE':'EXERCISE SAMPLE'}</small><b>${currentLabel}</b></div></div><div class="ir-scale" aria-hidden="true"><span style="--ir-before:${pct(metric.before)}%;--ir-current:${pct(value??metric.before)}%;--ir-threshold:${pct(metric.target)}%" data-polarity="${polarity}"><i></i><b></b><em></em></span></div><small>Acceptance criterion: ${metric.operator} ${format(metric.target,metric)} · ${pass===null?'evaluate after run':pass?'meets criterion':'outside criterion'}</small></article>`;
  }).join('');
  const rca=['closed','rolledBack','failed','verified'].includes(state);
  $('.ir-rca').hidden=!rca;
  if(rca){
   $('.ir-rca-title').textContent=state==='closed'?'Exercise passed · close record':state==='rolledBack'?'Change reversed · incident open':state==='failed'?'Unresolved · rollback required':'Verification passed · awaiting closure';
   const facts=[['Impact',model.scope],['Candidate cause',model.premise],['Disposition',state==='closed'?'Closed as a successful simulation only.':state==='rolledBack'?'Prior sample restored; no resolution claimed.':state==='failed'?'Failed one or more sample acceptance checks.':'Sample thresholds met; operator has not closed the exercise.'],['Prevention',model.prevention],['Owner',model.owner]];
   $('.ir-rca-list').innerHTML=facts.map(f=>`<div><dt>${esc(f[0])}</dt><dd>${esc(f[1])}</dd></div>`).join('');
  }
  $('.ir-events').innerHTML=events.slice().reverse().map((event,i)=>`<li><span class="ir-time">+${String(event.minute).padStart(2,'0')}m</span><i></i><div><strong>${esc(event.name)}</strong><small>${esc(event.detail)}</small></div></li>`).join('');
  hooks.onState(snapshot());
 }
 function sync(newIncident, newStage){
  if(!incident||newIncident.id!==incident.id){reset(newIncident);stage=0;}
  if(newStage<stage){reset(newIncident);}
  if(newStage>stage){
   if(newStage>=1&&stage<1)add('Signals correlated',newIncident.evidence,2);
   if(newStage===2){add('Candidate cause identified',newIncident.hypothesis,3);state='ready';}
  }
  stage=newStage;
  render();
 }
 function trigger(action){
  if(action==='investigate'&&state==='locked'){hooks.investigate();return;}
  if(action==='propose'&&state==='ready'){state='proposed';add('Plan submitted for review',model.decision);}
  else if(action==='approve'&&state==='proposed'){state='approved';add('Human approval recorded','Accepted training plan and preconditions. No real change.');}
  else if(action==='reject'&&['proposed','approved'].includes(state)){const wasApproved=state==='approved';state='rejected';add('Plan withheld',wasApproved?'Human approval withdrawn before the run. No state or telemetry changed.':'Human rejected/held the exercise. No state or telemetry changed.');}
  else if(action==='revise'&&['rejected','rolledBack'].includes(state)){state='ready';results=null;add('Plan reopened','Review preconditions and select the rehearsal outcome before resubmission.');}
  else if(action==='run'&&state==='approved'){state='ran';add('Simulated change staged',branch==='pass'?'Predetermined recovery branch selected; verify all criteria.':'Predetermined degraded branch selected; verify before closure.',5);}
  else if(action==='verify'&&state==='ran'){results=model.metrics.map(metric=>({pass:check(branch==='pass'?metric.pass:metric.fail,metric)}));state=results.every(r=>r.pass)?'verified':'failed';add('Acceptance checks completed',results.filter(r=>r.pass).length+'/'+results.length+' fictional criteria met.',3);}
  else if(action==='rollback'&&['ran','verified','failed'].includes(state)){state='rolledBack';add('Rollback exercise completed',model.rollback,4);}
  else if(action==='close'&&state==='verified'){state='closed';add('Exercise closed','All predetermined acceptance conditions met. RCA draft available; no production claim.',1);}
  else return;
  render();
 }
 $('#ir-scenario').innerHTML=hooks.cases.map(c=>`<option value="${esc(c.id)}">${esc(c.id)} · ${esc(scenarios[c.id].label)}</option>`).join('');
 $('#ir-scenario').addEventListener('change',e=>hooks.choose(e.target.value));
 $('#ir-branch').addEventListener('change',e=>{if(['ready','rejected','rolledBack'].includes(state)){branch=e.target.value;render();}});
 $('.ir-reset').addEventListener('click',()=>hooks.reset());
 function jumpTo(selector){const target=$(selector);target.tabIndex=-1;target.focus({preventScroll:true});target.scrollIntoView({block:'start',behavior:'instant'});}
 $('.ir-jump-checks')?.addEventListener('click',()=>jumpTo('.ir-validation'));$('.ir-jump-plan')?.addEventListener('click',()=>jumpTo('.ir-plan'));
 box.addEventListener('click',e=>{
   const button=e.target.closest('[data-ir-action]');if(!button||button.hidden)return;
   trigger(button.dataset.irAction);
   if(button.hidden)($$('.ir-actions button').find(b=>!b.hidden)||$('.ir-export')).focus({preventScroll:true});
 });
 $('.ir-export').addEventListener('click',()=>{
  const heading=['INCIDENT RESPONSE · OFFLINE TRAINING','Fictional input and results; no actual infrastructure activity.',incident.id+' / '+model.label,'Current disposition: '+stages[state][1],'Scenario time (illustrative): +'+minutes+'m',''];
  const readings=model.metrics.map((metric,i)=>metric.label+': '+format(metric.before,metric)+' -> '+(hasRun(state)?format(branch==='pass'?metric.pass:metric.fail,metric):state==='rolledBack'?format(metric.before,metric)+' (restored)':'not exercised')+'; criterion '+metric.operator+' '+format(metric.target,metric)+(hasVerified(state)&&results?' · '+(results[i].pass?'PASS':'FAIL'):''));
  const lines=heading.concat(readings,'','DECISION TRAIL',events.map(e=>'+'+e.minute+'m | '+e.name+' | '+e.detail));
  if(['verified','failed','rolledBack','closed'].includes(state))lines.push('','RCA DRAFT / SIMULATION','Candidate cause: '+model.premise,'Prevention: '+model.prevention,'Responsible role: '+model.owner);
  const blob=new Blob([lines.join('\n')],{type:'text/plain;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=url;a.download=incident.id+'-simulated-journal.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000);
 });
 return {sync,jump:()=>box.scrollIntoView({block:'start',behavior:'instant'})};
}
