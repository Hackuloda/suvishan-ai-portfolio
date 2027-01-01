import {mountResponse} from './incident-response.js?v=2';
// Browser-only fictional incident replay. No connection to infrastructure.
const services = [
  {id:'edge', label:'Edge gateway', sub:'Ingress / routing', base:'12 ms', icon:'M3 7h12M10 3l5 4-5 4M21 17H9m5-4-5 4 5 4'},
  {id:'api', label:'Order API', sub:'Service / compute', base:'84 ms', icon:'M4 4h16v16H4zM4 10h16M8 7h.1M12 7h.1m-4 7 2 3 4-4'},
  {id:'database', label:'Order database', sub:'Data / storage', base:'18 ms', icon:'M4 6c0-4 16-4 16 0v12c0 4-16 4-16 0ZM4 6c0 4 16 4 16 0M4 12c0 4 16 4 16 0'},
  {id:'identity', label:'Identity', sub:'Auth / directory', base:'22 ms', icon:'M12 2 4 6v6c0 6 8 10 8 10s8-4 8-10V6zM9 12l2 2 4-5'},
  {id:'worker', label:'Report worker', sub:'Batch / compute', base:'34 jobs/min', icon:'M9 3h6l1 3 3 1 2 4-2 3v4l-4 3-3-1-3 1-4-3v-4l-2-3 2-4 3-1zM15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0'},
  {id:'queue', label:'Job queue', sub:'Async / messaging', base:'7 jobs', icon:'M4 5h16v4H4zM4 10h16v4H4zM4 15h16v4H4zM8 7h.1M8 12h.1M8 17h.1'}
];
const links = [
  {id:'edge-api', a:'edge', b:'api', path:'M33.5 25 H66.5'},
  {id:'api-database', a:'api', b:'database', path:'M66.67 25 H100'},
  {id:'identity-api', a:'identity', b:'api', path:'M33.5 75 H50 V25 H66.5'},
  {id:'api-queue', a:'api', b:'queue', path:'M66.67 25 H83.33 V75 H100'},
  {id:'worker-queue', a:'worker', b:'queue', path:'M66.67 75 H100'}
];
// Paths use units of (100/3) per column. Overlay originates inside the card centers.
const cases = [
  {id:'INC-1042', severity:'Critical', domain:'DATABASE', title:'Order latency spike', impact:'Checkout / order history', affected:['edge','api','database'], root:'database', values:{edge:'180 ms',api:'1.82 s',database:'1.43 s'}, paths:['edge-api','api-database'], detection:'p95 API response time crosses its sample SLO: 1.82 s vs 300 ms target.', evidence:'Ingress is reachable. API traces spend 78% of their time waiting on the database. Connection-pool utilization is 96%.', hypothesis:'Database connection pressure is the likely bottleneck. Confirm with the database owner before changing anything.', recommendation:'Escalate to database on-call · Review pool and query metrics · Confirm scope before intervention.', stamp:'09:41:08', signal:'API latency', baseline:'84 ms', current:'1.82 s', trend:[11,20,15,24,19,26,23,29,41,68,81,72,96,88,100]},
  {id:'INC-1043', severity:'Warning', domain:'SERVER', title:'Report jobs delayed', impact:'Daily reporting / exports', affected:['worker','queue'], root:'worker', values:{worker:'14 jobs/min',queue:'286 jobs'}, paths:['worker-queue'], detection:'Report backlog grows from 7 to 286 jobs while the order API remains responsive.', evidence:'Sample worker CPU reaches 94% versus a 60% baseline. Completion rate drops to 14 jobs per minute while arrivals remain near 34; queue age climbs to 18 minutes.', hypothesis:'Worker resource saturation or a trapped job may explain backlog growth. Confirm job duration and worker health.', recommendation:'Notify reporting owner · Inspect stuck-job samples · Validate capacity before recovery.', stamp:'09:42:36', signal:'Queue backlog', baseline:'7 jobs', current:'286 jobs', trend:[3,7,4,10,14,20,27,41,44,48,56,68,73,83,97]},
  {id:'INC-1044', severity:'Advisory', domain:'IDENTITY', title:'Identity latency drift', impact:'Staff sign-in / sessions', affected:['edge','identity','api'], root:'identity', values:{identity:'284 ms',api:'180 ms',edge:'68 ms'}, paths:['identity-api','edge-api'], detection:'Identity service latency is elevated relative to its 22 ms sample baseline.', evidence:'No failed authentication events are shown. Renewal requests remain successful but slower. Data services appear nominal.', hypothesis:'Identity response delay may contribute to a slower sign-in experience. Sample evidence does not prove an outage.', recommendation:'Review identity health · Correlate renewal timestamps · Continue observation.', stamp:'09:43:10', signal:'Auth latency', baseline:'22 ms', current:'284 ms', trend:[20,25,23,28,33,26,35,43,39,45,36,40,54,50,58]},
  {id:'INC-1045', severity:'Critical', domain:'NETWORK', title:'Intermittent edge loss', impact:'Ingress / checkout connectivity', affected:['edge','api'], root:'edge', values:{edge:'210 ms',api:'320 ms'}, paths:['edge-api'], detection:'Synthetic edge packet loss reaches 3.8% and p95 RTT rises to 210 ms; request success falls to 97.3%.', evidence:'Sample interface errors rise with loss and RTT. Compute utilization and database latency remain within the fictional baseline. Alternate-path capacity must be confirmed.', hypothesis:'Edge path or interface degradation is a candidate source. Validate redundant-path health and escalation ownership before any change.', recommendation:'Notify network on-call · Confirm affected path · Preserve management access · Agree stop condition.', stamp:'09:44:12', signal:'Edge RTT · p95', baseline:'12 ms', current:'210 ms', trend:[5,8,6,10,11,19,14,35,22,48,40,68,55,88,94]}
];
// Individually drawn, isometric service illustrations. Decorative; the buttons supply accessible labels.
const isoCube=(x,y,w=34,h=34,d=13)=>`<g transform="translate(${x},${y})"><path class="signal-iso-top" d="M0 0 ${w} 0 ${w+d} -${d} ${d} -${d}Z"/><path class="signal-iso-front" d="M0 0h${w}v${h}H0Z"/><path class="signal-iso-side" d="M${w} 0 ${w+d} -${d}v${h}L${w} ${h}Z"/></g>`;
const art={
 edge:`${isoCube(15,36,41,19,14)}<g class="signal-iso-detail"><path d="M20 40h7v6h-7zM30 40h7v6h-7zM40 40h7v6h-7zM50 40h3v6h-3zM61 39l6-6M61 44l6-6M61 49l6-6M27 28h15m-6-4 6 4-6 4"/><path class="signal-iso-accent" d="M19 51h34"/></g>`,
 api:`${isoCube(22,17,37,43,15)}<g class="signal-iso-detail"><path d="M27 23h27v9H27zM27 35h27v9H27zM27 47h27v8H27zM32 26h5m3 0h2m-10 12h5m3 0h2m-10 12h5m3 0h2M64 24l7-6M64 38l7-6M64 51l7-6"/><path class="signal-iso-accent" d="M48 27h3m-3 12h3m-3 12h3"/></g>`,
 database:`<path class="signal-iso-side" d="M18 20a25 11 0 0 1 50 0v36a25 11 0 0 1-50 0z"/><ellipse class="signal-iso-top" cx="43" cy="20" rx="25" ry="11"/><g class="signal-iso-detail"><path d="M18 32c0 14 50 14 50 0M18 44c0 14 50 14 50 0M18 56c0 14 50 14 50 0"/><path d="M28 34v4m0 8v4m0 8v3M55 37l4-2m-4 14 4-2"/><path class="signal-iso-accent" d="M34 18h18m-9-5v10"/></g>`,
 identity:`${isoCube(20,20,40,40,13)}<path class="signal-iso-detail" d="M25 26h30v28H25zM52 36v10"/><path class="signal-iso-top" d="M39 31l9 4v8c0 5-9 10-9 10s-9-5-9-10v-8z"/><path class="signal-iso-accent" d="m35 42 3 3 6-7M65 28l4-4m-4 9 4-4"/>`,
 worker:`${isoCube(17,35,43,18,14)}<path class="signal-iso-top" d="M29 26l25 0 10-10-25 0z"/><path class="signal-iso-front" d="M29 26h25v8H29z"/><path class="signal-iso-side" d="M54 26l10-10v8L54 34Z"/><g class="signal-iso-detail"><path d="M34 29h15M26 40v7m6-7v7m6-7v7m6-7v7m6-7v7M63 38l6-6M63 44l6-6"/><path class="signal-iso-accent" d="M38 22h12m-5-4 5 4-5 4"/></g>`,
 queue:`${isoCube(17,41,43,13,14)}${isoCube(20,27,40,10,12)}${isoCube(23,15,37,8,10)}<g class="signal-iso-detail"><path d="M27 19h13m4 0h5M25 31h15m4 0h6M22 45h18m4 0h10M64 44l6-6M64 49l6-6"/><path class="signal-iso-accent" d="M26 49h18"/></g>`
};
const glyph = id => `<svg viewBox="0 0 88 76" class="signal-iso" aria-hidden="true"><ellipse cx="44" cy="65" rx="34" ry="9" class="signal-iso-shadow"/><path class="signal-iso-platform" d="M6 61 36 72 82 50 52 39Z"/>${art[id]}</svg>`;
export function mountSignal(el) {
  const scene=document.createElement('div');
  scene.className='signal-console';
  el.append(scene);
  scene.innerHTML=`
    <div class="signal-header"><span class="signal-product"><span class="signal-mark" aria-hidden="true">⌁</span> SIGNAL<span>/</span>ATLAS</span><span class="signal-sandbox">● OFFLINE INCIDENT LAB</span><button type="button" class="signal-open-response">Incident response ↘</button><span class="signal-header-meta">SYNTHETIC TELEMETRY · 09:43</span></div>
    <div class="signal-main">
      <aside class="signal-inbox" aria-label="Sample incident queue">
        <div class="signal-inbox-title"><div><p class="signal-eyebrow">01 / INCIDENTS</p><h4>Triage queue</h4></div><span class="signal-count" aria-live="polite">${String(cases.length).padStart(2,"0")}</span></div>
        <label class="signal-filter-label" for="signal-filter">Severity filter</label>
        <select id="signal-filter" class="signal-filter"><option value="All">All severities</option><option>Critical</option><option>Warning</option><option>Advisory</option></select>
        <div class="signal-cases">${cases.map(c=>`<button type="button" class="signal-case" data-incident="${c.id}" aria-pressed="false"><span class="signal-case-kicker"><i data-severity="${c.severity}"></i><span>${c.severity}</span><small>${c.domain} · ${c.id}</small></span><strong>${c.title}</strong><span>${c.impact}</span><small>${c.stamp}</small></button>`).join('')}</div>
        <div class="signal-inbox-foot"><span>READ-ONLY</span><p>Explore sample signals. This lab never runs an infrastructure command.</p></div>
      </aside>
      <div class="signal-map-column">
        <div class="signal-map-header"><div><p class="signal-eyebrow">02 / SERVICE TOPOLOGY</p><h4>Trace the dependency</h4></div><span class="signal-map-legend"><i></i> Impact path</span></div>
        <div class="signal-map" aria-label="Select a service from the sample topology">
          <div class="signal-map-labels"><span>01 · ACCESS</span><span>02 · SERVICES</span><span>03 · STATE</span></div>
          <div class="signal-map-body">
            <svg class="signal-paths" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              ${links.map((l,i)=>`<path class="signal-link" data-path="${l.id}" d="${['M16.67 20 H50','M50 20 H83.33','M16.67 70 H33.33 V20 H50','M50 20 H66.67 V70 H83.33','M50 70 H83.33'][i]}" vector-effect="non-scaling-stroke"/>`).join('')}
            <circle cx="33.33" cy="20" r=".55" class="signal-junction"/><circle cx="66.67" cy="70" r=".55" class="signal-junction"/>
            </svg>
            <div class="signal-nodes">${services.map(s=>`<button type="button" class="signal-node" data-service="${s.id}" aria-pressed="false"><span class="signal-node-top">${glyph(s.id)}</span><strong><i class="signal-node-dot"></i>${s.label}</strong><span class="signal-node-metric">${s.base}</span></button>`).join('')}</div>
          </div>
        </div>
        <div class="signal-inspector" aria-live="polite"><div><p class="signal-eyebrow">SERVICE INSPECTOR</p><h5 class="signal-service-name"></h5><span class="signal-service-sub"></span></div><div class="signal-inspector-data"><span class="signal-service-state"></span><strong class="signal-service-metric"></strong><small class="signal-service-baseline"></small></div></div>
        <p class="signal-trend-label signal-eyebrow"></p><div class="signal-strip"><span>BASELINE <strong class="signal-base"></strong></span><svg viewBox="0 0 210 42" preserveAspectRatio="none" class="signal-chart" aria-hidden="true"><defs><linearGradient id="signal-fill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#5be3d6" stop-opacity=".24"/><stop offset="100%" stop-color="#5be3d6" stop-opacity="0"/></linearGradient></defs><path class="signal-area" fill="url(#signal-fill)"/><polyline class="signal-trend" fill="none" stroke="#66e9dc" stroke-width="1.4" vector-effect="non-scaling-stroke"/></svg><span>OBSERVED <strong class="signal-observed"></strong></span></div>
      </div>
      <aside class="signal-evidence" aria-label="Sample incident investigation">
        <p class="signal-eyebrow">03 / INVESTIGATION</p><h4>Build the evidence</h4>
        <div class="signal-context"><span class="signal-incident-label"></span><strong class="signal-incident-title"></strong><small class="signal-impact"></small></div>
        <ol class="signal-steps">
          <li data-stage="0"><span class="signal-step-dot">01</span><div><b>Detect</b><p class="signal-step-copy"></p></div></li>
          <li data-stage="1"><span class="signal-step-dot">02</span><div><b>Correlate</b><p class="signal-step-copy"></p></div></li>
          <li data-stage="2"><span class="signal-step-dot">03</span><div><b>Hypothesize</b><p class="signal-step-copy"></p></div></li>
        </ol>
        <div class="signal-recommendation" hidden><b>HUMAN HANDOFF</b><p></p></div>
        <div class="signal-actions"><button type="button" class="signal-next">Correlate signals <span aria-hidden="true">→</span></button><button type="button" class="signal-reset" aria-label="Reset incident replay">Reset</button></div>
        <span class="signal-announce signal-sr" role="status" aria-live="polite"></span>
      </aside>
    </div>
    <footer class="signal-footer"><span>ILLUSTRATIVE SCENARIOS</span><span>DETECT → CORRELATE → HYPOTHESIZE → RESPONSE</span><span>NO LIVE SYSTEMS</span></footer>`;
  const $=s=>scene.querySelector(s);
  const $$=s=>[...scene.querySelectorAll(s)];
  let current=cases[0], selected='api', stage=0, responseState=null, response;
  function update(){
    const severity=current.severity;
    const recovered=!!(responseState?.verified&&responseState?.passed), staged=responseState?.values;
    const values=staged||current.values;
    scene.dataset.severity=severity;
    $$('.signal-case').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.incident===current.id)));
    $$('.signal-node').forEach(b=>{
      const id=b.dataset.service, service=services.find(s=>s.id===id), impact=current.affected.includes(id);
      b.dataset.impact=impact&&!recovered?'true':'false'; b.dataset.root=String(stage===2 && id===current.root && !recovered);
      b.setAttribute('aria-pressed',String(id===selected));
      const metric=values[id]??service.base;
      b.querySelector('.signal-node-metric').textContent=metric;
      b.setAttribute('aria-label',`${service.label}, ${impact?(recovered?'sample recovered':'affected'):'nominal'}, ${metric}`);
    });
    $$('.signal-link').forEach(p=>{p.dataset.active=String(current.paths.includes(p.dataset.path)&&!recovered);const link=links.find(l=>l.id===p.dataset.path);p.dataset.related=String(link.a===selected||link.b===selected);});
    const service=services.find(s=>s.id===selected), impact=current.affected.includes(selected);
    $('.signal-service-name').textContent=service.label;
    $('.signal-service-sub').textContent=service.sub;
    $('.signal-service-state').textContent=impact&&recovered?'Sample recovery verified':impact&&staged?'Exercise sample':stage===2&&selected===current.root?'Candidate source':impact?'Affected':'Nominal';
    $('.signal-service-state').dataset.impact=String(impact&&!recovered);
    $('.signal-service-metric').textContent=values[selected]??service.base;
    $('.signal-service-baseline').textContent='Baseline · '+service.base;
    $('.signal-trend-label').textContent='INITIAL INCIDENT TREND / '+current.signal;
    $('.signal-base').textContent=current.baseline;
    $('.signal-observed').textContent=current.current;
    const points=current.trend.map((v,i)=>[i*15,41-v*.36]);
    $('.signal-trend').setAttribute('points',points.map(p=>p.join(',')).join(' '));
    $('.signal-area').setAttribute('d','M0 42 L'+points.map(p=>p.join(' ')).join(' L')+' L210 42 Z');
    $('.signal-chart').setAttribute('aria-label',current.signal+' fictional trend');
    $('.signal-incident-label').textContent=current.severity+' / '+current.id;
    $('.signal-incident-title').textContent=current.title;
    $('.signal-impact').textContent='Scope · '+current.impact;
    const content=[current.detection,current.evidence,current.hypothesis];
    const placeholders=['','Inspect the related service evidence.','Review the likely cause and escalation path.'];
    $$('.signal-steps li').forEach((li,i)=>{
      li.dataset.status=i===stage?'active':i<stage?'complete':'pending';
      li.querySelector('.signal-step-copy').textContent=i<=stage?content[i]:placeholders[i];
      if(i===stage)li.setAttribute('aria-current','step');else li.removeAttribute('aria-current');
    });
    $('.signal-recommendation').hidden=stage!==2;
    $('.signal-recommendation p').textContent=current.recommendation;
    $('.signal-next').innerHTML=['Correlate signals <span aria-hidden="true">→</span>','Form hypothesis <span aria-hidden="true">→</span>','Open response exercise <span aria-hidden="true">→</span>'][stage];
    $('.signal-next').setAttribute('aria-disabled','false');
  }
  function sync(){response.sync(current,stage);update();}
  function load(id){current=cases.find(c=>c.id===id);selected=current.affected[1]||current.affected[0];stage=0;responseState=null;sync();$('.signal-announce').textContent=current.title+' loaded. Detection stage.';}
  function investigate(){if(stage>=2)return;stage++;if(stage===2)selected=current.root;sync();$('.signal-announce').textContent=stage===2?'Hypothesis formed. Incident response exercise is ready.':'Evidence correlated.';}
  scene.addEventListener('click',e=>{
    const button=e.target.closest('button');if(!button)return;
    if(button.dataset.incident){load(button.dataset.incident);return;}
    if(button.dataset.service){selected=button.dataset.service;update();return;}
    if(button.classList.contains('signal-open-response')){response.jump();hostFocus();return;}
    if(button.classList.contains('signal-next')){
      if(stage<2)investigate();
      else{response.jump();hostFocus();}
      return;
    }
    if(button.classList.contains('signal-reset'))load(current.id);
  });
  function hostFocus(){const target=el.querySelector('#ir-title');target.tabIndex=-1;target.focus({preventScroll:true});}
  $('.signal-filter').addEventListener('change',e=>{
    const severity=e.target.value;
    const filtered=cases.filter(c=>severity==='All'||c.severity===severity);
    $$('.signal-case').forEach(b=>b.hidden=!filtered.some(c=>c.id===b.dataset.incident));
    $('.signal-count').textContent=String(filtered.length).padStart(2,'0');
    if(!filtered.some(c=>c.id===current.id))load(filtered[0].id);
  });
  response=mountResponse(el,{cases,investigate,choose(id){$('.signal-filter').value='All';$$('.signal-case').forEach(b=>b.hidden=false);$('.signal-count').textContent=String(cases.length).padStart(2,'0');load(id);},reset(){load(current.id);},onState(snapshot){responseState=snapshot;update();}});
  sync();
}
