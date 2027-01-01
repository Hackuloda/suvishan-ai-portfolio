/* Browser-only synthetic operations demo. No requests or persistent changes. */
export function mountDispatch(el) {
  const workflows = [
    { id:'OPS-014', name:'Daily operations brief', owner:'Operations desk', team:'OPS', time:'09:04', age:'4 min', priority:'Normal', summary:'Collect handoff notes and prepare a single briefing for the room display.', input:'3 team updates', output:'Room briefing', steps:['Collect notes','Normalize updates','Review briefing','Display briefing'], trace:['Team notes received','Briefing assembled','Human review required','Room display updated'] },
    { id:'OPS-021', name:'Order exception review', owner:'Commerce desk', team:'COM', time:'09:01', age:'7 min', priority:'Review', summary:'Bring sample delivery exceptions into one queue for an operator decision.', input:'2 sample exceptions', output:'Exception handoff', steps:['Receive exceptions','Group by order','Review exceptions','Queue handoff'], trace:['Exception queue received','2 items grouped','Operator approval required','Handoff prepared'] },
    { id:'OPS-032', name:'Content release checklist', owner:'Creative desk', team:'CRE', time:'08:56', age:'12 min', priority:'Normal', summary:'Consolidate the mock release checklist and collect a sign-off before handoff.', input:'4 checklist items', output:'Release summary', steps:['Receive checklist','Validate fields','Review package','Prepare handoff'], trace:['Checklist received','4 fields verified','Human sign-off required','Release summary prepared'] }
  ];
  const progress = [1,2,0];
  let active = 0, view = 'control';
  const states = ['Queued','In progress','Awaiting review','Handed off'];
  const stateHue = ['idle','active','review','done'];
  const stateLabel = i => '<span class="dispatch-state dispatch-' + stateHue[progress[i]] + '"><i></i>' + states[progress[i]] + '</span>';
  const icons = {
    control:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M10 10v10"/></svg>',
    tv:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2" y="4" width="20" height="14" rx="2"/><path d="M8 21h8M12 18v3"/></svg>',
    arrow:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg>',
    check:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5L20 7"/></svg>',
  };
  /* An original isometric plan of the two views sharing the same simulated queue. */
  function roomIllustration(c,pct) {
    return `<button class="dispatch-room" type="button" data-room-tv aria-label="Open the read-only room display; ${3-c[3]} open, ${c[2]} awaiting review">
    <svg viewBox="0 0 396 132" aria-hidden="true" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <linearGradient id="dispatch-floor" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#2b2927"/><stop offset="1" stop-color="#15171d"/></linearGradient>
        <linearGradient id="dispatch-wall" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#433627"/><stop offset="1" stop-color="#1e2025"/></linearGradient>
        <linearGradient id="dispatch-desk" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#67523a"/><stop offset="1" stop-color="#303138"/></linearGradient>
      </defs>
      <!-- Floor plan and wall reveal; thin plotted lines remain static. -->
      <path d="M10 89 172 45 382 78 209 124Z" fill="url(#dispatch-floor)" stroke="#9a7851" stroke-width=".8"/>
      <path d="M10 89V95L209 130 382 84V78L209 124Z" fill="#27292f" stroke="#70604f" stroke-width=".65"/>
      <path d="M42 81 240 116M72 73 270 108M102 65 301 99M135 57 334 90M168 49 364 82M49 96 211 51M91 104 251 57M133 111 293 64M172 118 337 71" stroke="#806a524a" stroke-width=".55"/>
      <path d="M208 38 366 9 383 14 383 78 208 113Z" fill="url(#dispatch-wall)" stroke="#6b5d4e" stroke-width=".8"/>
      <path d="M366 9 383 14 383 78 366 74Z" fill="#25272e" stroke="#a08a6d" stroke-width=".6"/>
      <path d="M208 38 366 9 383 14 225 44Z" fill="#6f5b40" stroke="#c2a37a" stroke-width=".7"/>
      <path d="M213 100 366 73M224 42 224 105" stroke="#c5a17b44" stroke-width=".65"/>
      <!-- Angled broadcast wall, real values from the demo's synthetic state. -->
      <g transform="matrix(1,-.184,0,1,224,43)">
        <rect width="133" height="49" rx="2" fill="#0e1014" stroke="#e2bb87" stroke-width="1.05"/>
        <rect x="3" y="3" width="127" height="43" fill="#1b2027" stroke="#665643" stroke-width=".55"/>
        <text x="7" y="10" font-size="6.2" fill="#f6c482" font-weight="700">SHIFT / HANDOFF BOARD</text>
        <text x="7" y="25" font-size="13" fill="#f8e5ca" font-weight="700">${String(3-c[3]).padStart(2,'0')}</text>
        <text x="48" y="25" font-size="13" fill="#f6c482" font-weight="700">${String(c[2]).padStart(2,'0')}</text>
        <text x="91" y="25" font-size="13" fill="#8fdfba" font-weight="700">${String(c[3]).padStart(2,'0')}</text>
        <text x="7" y="32" font-size="5.8" fill="#b9bec7">OPEN</text><text x="48" y="32" font-size="5.8" fill="#b9bec7">REVIEW</text><text x="91" y="32" font-size="5.8" fill="#b9bec7">DONE</text>
        <path d="M7 36h119" stroke="#625745" stroke-width=".8"/>
        ${progress.map((v,i)=>`<rect x="${7+i*41}" y="40" width="37" height="2.3" rx=".6" fill="#414650"/><rect x="${7+i*41}" y="40" width="${Math.max(0,v/3*37)}" height="2.3" rx=".6" fill="${v===3?'#8fdfba':'#f6c482'}"/>`).join('')}
      </g>
      <path d="M221 97 359 70" stroke="#ae956d" stroke-width=".6" stroke-dasharray="1 3" />
      <!-- Wiring run from the workstation to the display wall. -->
      <path d="M132 99 169 110 225 96 225 86" stroke="#32291b" stroke-width="6"/>
      <path d="M132 99 169 110 225 96 225 86" stroke="#f6c482" stroke-width="1.2" stroke-dasharray="3 4"/>
      <circle cx="169" cy="110" r="3" fill="#191b20" stroke="#f6c482"/><circle cx="225" cy="86" r="2.2" fill="#f6c482" stroke="none"/>
      <!-- Multi-plane standing console; legs, monitor stand and terminal. -->
      <path d="M81 76V100L87 102V78M134 92V118L140 117 140 90M176 73V96L181 94V72" fill="#25282e" stroke="#a28a68" stroke-width=".7"/>
      <path d="M66 71 119 55 188 71 134 92Z" fill="url(#dispatch-desk)" stroke="#d0b082" stroke-width=".9"/>
      <path d="M66 71v7l68 20v-6z" fill="#37383d" stroke="#a48a64" stroke-width=".8"/><path d="M134 92v6l54-21v-6z" fill="#24272d" stroke="#8b7455" stroke-width=".7"/>
      <path d="M98 67 116 62 137 67 119 73Z" fill="#161a20" stroke="#e1b980" stroke-width=".7"/>
      <path d="M117 45v19l-5 3" stroke="#d9b481" stroke-width="1.8"/>
      <path d="M84 36 144 26 146 55 86 65Z" fill="#0e1014" stroke="#e5c08e" stroke-width=".9"/>
      <path d="M89 39 140 31 141 51 90 60Z" fill="#1c252d" stroke="#a7b1b044" stroke-width=".6"/>
      <path d="M93 43 112 39M93 47 134 40M93 51 121 46M93 55 130 48" stroke="#f6c482" stroke-width=".8" opacity=".75"/>
      <path d="M84 36 81 39 83 68 86 65" fill="#38404a" stroke="#a38c69" stroke-width=".6"/>
      <path d="M124 74 138 69 157 74 143 80Z" fill="#141820" stroke="#d4b489" stroke-width=".65"/>
      <path d="m128 74 13 4m-9-5 13 4m-9-5 13 4" stroke="#bdab8f" stroke-width=".55"/>
      <ellipse cx="164" cy="76" rx="4.5" ry="2.7" fill="#141820" stroke="#d4b489" stroke-width=".6"/>
      <!-- Isometric seat behind console, etched location markers. -->
      <path d="M43 100 54 96 72 102 61 106Z" fill="#292c33" stroke="#b8a487" stroke-width=".65"/>
      <path d="M60 107v10m-12 3 12-3 13 1" stroke="#b8a487" stroke-width=".65"/>
      <path d="M38 81 49 77 61 98 50 102Z" fill="#39363a" stroke="#d3b487" stroke-width=".7"/>
      <path d="M68 29h12L91 37M283 5h-23l-10 9" fill="none" stroke="#f6c482" stroke-width=".65"/>
      <text x="20" y="31" fill="#f6c482" font-size="8.8" font-weight="700" letter-spacing=".7">DESK</text>
      <path d="M367 93h20v10" fill="none" stroke="#f6c482" stroke-width=".65"/>
      <text x="381" y="112" text-anchor="end" fill="#f6c482" font-size="8.8" font-weight="700" letter-spacing=".7">ROOM DISPLAY</text>
      <text x="14" y="118" fill="#b9bec7" font-size="7.5" letter-spacing=".55">01 / SYNCED VIEW</text>
    </svg>
    <span>Explore room display ${icons.arrow}</span></button>`;
  }
  el.classList.add('dispatch-surface');
  el.innerHTML = `<div class="dispatch-top"><div class="dispatch-brand"><span class="dispatch-brand-icon"><i></i><i></i><i></i><i></i></span><div><b>MGMT / DISPATCH</b><small>OPERATIONS ROOM · SAMPLE DATA</small></div></div><div class="dispatch-switch" role="group" aria-label="Dashboard display mode"><button type="button" data-mode="control" aria-pressed="true">${icons.control}<span>Operator</span></button><button type="button" data-mode="tv" aria-pressed="false">${icons.tv}<span>TV overview</span></button></div></div>
  <div class="dispatch-body"></div><div class="dispatch-foot"><span><i></i> OFFLINE SIMULATION</span><span>Fictional tasks · no external system actions</span><button type="button" class="dispatch-reset" data-reset>Reset sample</button></div><div class="dispatch-sr" role="status" aria-live="polite"></div>`;
  const body = el.querySelector('.dispatch-body');
  function counts() {return progress.reduce((c,p) => (c[p]++,c), [0,0,0,0]);}
  function render(announce) {
    let oldFocus = el.contains(document.activeElement) && document.activeElement.dataset.focus;
    el.querySelectorAll('[data-mode]').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.mode === view)));
    const c = counts(), w = workflows[active], p = progress[active];
    const pct = Math.round(progress.reduce((a,b)=>a+b,0)/9*100);
    let metricTiles = `<div class="dispatch-metric"><span>OPEN WORK</span><strong>${String(3-c[3]).padStart(2,'0')}</strong><small>Across 3 desks</small></div><div class="dispatch-metric"><span>NEEDS REVIEW</span><strong class="dispatch-amber">${String(c[2]).padStart(2,'0')}</strong><small>Human checkpoint</small></div><div class="dispatch-metric"><span>HANDED OFF</span><strong class="dispatch-green">${String(c[3]).padStart(2,'0')}</strong><small>Prepared outputs</small></div>`;
    if(view === 'control') {
      body.innerHTML = `
      <div class="dispatch-lead"><div><span class="dispatch-overline">WORK QUEUE // SHIFT A</span><h4>The dispatch room.</h4><p>Move work through review. The shared room display stays in sync.</p><span class="dispatch-sim-time"><i></i> SAMPLE SHIFT · 09:08</span></div>${roomIllustration(c,pct)}</div>
      <div class="dispatch-metrics">${metricTiles}<div class="dispatch-metric dispatch-pulse"><span>WORKFLOW COMPLETION</span><strong>${pct}<em>%</em></strong><div class="dispatch-tickbar" aria-hidden="true">${Array.from({length:20},(_,i)=>'<i class="'+(i<Math.round(pct/5)?'lit':'')+'"></i>').join('')}</div></div></div>
      <div class="dispatch-workspace">
      <div class="dispatch-queue"><div class="dispatch-queuehead"><strong>Work queue</strong><span>03 TASKS</span></div>
      ${workflows.map((f,i)=>`<button type="button" class="dispatch-work" data-task="${i}" data-focus="task${i}" aria-pressed="${i===active}"><span class="dispatch-work-meta"><b>${f.id}</b><small>${f.time}</small></span><strong>${f.name}</strong><span class="dispatch-work-bottom">${stateLabel(i)} <small>${f.team}</small></span></button>`).join('')}
      </div>
      <div class="dispatch-detail"><div class="dispatch-detail-title"><div><span class="dispatch-overline">SELECTED REQUEST · ${w.id}</span><h5>${w.name}</h5></div>${stateLabel(active)}</div>
      <p class="dispatch-summary">${w.summary}</p><div class="dispatch-owner"><span><small>OWNER</small><b>${w.owner}</b></span><span><small>INPUT</small><b>${w.input}</b></span><span><small>OUTPUT</small><b>${w.output}</b></span></div>
      <ol class="dispatch-timeline" aria-label="Workflow progress">${w.steps.map((step,i)=>`<li class="${i<p||p===3?'dispatch-past':i===p?'dispatch-current':''}"><span class="dispatch-stepnum">${i<p||p===3?icons.check:String(i+1).padStart(2,'0')}</span><strong>${step}</strong><small>${i<p||p===3?'Complete':i===p?'Current':'Pending'}</small></li>`).join('')}</ol>
      <div class="dispatch-actionbar"><div><span class="dispatch-overline">NEXT ACTION</span><b>${p === 3?'Ready for display / handoff':p===2?'Human review required':w.steps[p]}</b></div><button type="button" data-advance data-focus="advance" ${p===3?'disabled':''}>${p===3?'Handed off':p===2?'Approve sample':'Advance sample'}${p===3?icons.check:icons.arrow}</button></div>
      <div class="dispatch-events"><span>EVENT TRACE</span><span>${w.trace[p]}</span></div>
      </div></div>`;
    } else {
      body.innerHTML = `<div class="dispatch-tv">
      <div class="dispatch-tv-head"><span class="dispatch-overline">ROOM DISPLAY // READ ONLY</span><span class="dispatch-sim-time"><i></i> SAMPLE SHIFT · 09:08</span></div>
      <h4>Operations at a glance.</h4><p>Shared awareness, without operator controls.</p>
      <div class="dispatch-tv-metrics">${metricTiles}</div>
      <div class="dispatch-tv-queue"><div class="dispatch-queuehead"><strong>Shift handoff board</strong><span>3 WORKSTREAMS · ${pct}% OVERALL</span></div>
      ${workflows.map((f,i)=>`<div class="dispatch-tv-item"><div><small>${f.id} / ${f.team}</small><b>${f.name}</b><span>${f.owner}</span></div><span class="dispatch-tv-track" aria-label="${progress[i]}/3 transitions complete">${Array.from({length:3},(_,j)=>'<i class="'+(j<progress[i]?'lit':'')+'"></i>').join('')}</span>${stateLabel(i)}</div>`).join('')}</div>
      <div class="dispatch-tv-summary"><span><i></i> ${c[2] ? c[2]+' request'+(c[2]!==1?'s':'')+' at a human review checkpoint':c[3]===3?'All sample work handed off':'No sample tasks awaiting review'}</span><span>DATA IS ILLUSTRATIVE</span></div></div>`;
    }
    if (oldFocus) {const target=body.querySelector('[data-focus="'+oldFocus+'"]'); if(target){if(target.disabled) body.querySelector('[data-task="'+active+'"]')?.focus({preventScroll:true});else target.focus({preventScroll:true});}}
    if(announce) el.querySelector('.dispatch-sr').textContent = announce;
  }
  el.addEventListener('click', e => {
    const b=e.target.closest('button');if(!b||b.disabled)return;
    if(b.hasAttribute('data-room-tv')) {view='tv';render('TV overview, read only.');el.querySelector('[data-mode=tv]')?.focus({preventScroll:true});}
    else if(b.dataset.mode) {view=b.dataset.mode;render(view==='tv'?'TV overview, read only.':'Operator view.');}
    else if(b.dataset.task !== undefined) {active=Number(b.dataset.task);render(workflows[active].name+' selected. '+states[progress[active]]);}
    else if(b.hasAttribute('data-advance')) {progress[active]=Math.min(3,progress[active]+1);render(workflows[active].name+': '+states[progress[active]]);}
    else if(b.hasAttribute('data-reset')) {progress.splice(0,3,1,2,0);active=0;render('Sample reset to original state.');}
  });
  render();
}
