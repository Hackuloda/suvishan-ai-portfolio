// Fully local and deterministic. This is a UI simulation, not a real AI agent.
const form = document.querySelector('#agent-demo-form');
if (form) {
  const role = form.querySelector('#demo-role');
  const task = form.querySelector('#demo-task');
  const dispatch = form.querySelector('.demo-dispatch');
  const reset = form.querySelector('#demo-reset');
  const steps = [...document.querySelectorAll('.demo-steps li')];
  const state = document.querySelector('#demo-state');
  const request = document.querySelector('#demo-request');
  const events = document.querySelector('#demo-events');
  const roles = {
    network: {name:'Network specialist', tasks:[
      {id:'network-check',label:'Review a mock connectivity alert',progress:'Inspect sample link and routing indicators.',handoff:'Prepare an escalation note for review.',result:'Sample triage checklist prepared.'},
      {id:'network-report',label:'Prepare a mock network status report',progress:'Collect fictional health indicators.',handoff:'Send sample summary to review.',result:'Sample monitoring report prepared.'}
    ]},
    developer: {name:'Software developer', tasks:[
      {id:'dev-bug',label:'Triage a sample UI bug',progress:'Inspect a fictional issue and proposed fix.',handoff:'Route a mock patch description to QA.',result:'Sample fix checklist prepared.'},
      {id:'dev-feature',label:'Plan a sample feature',progress:'Define fictional acceptance criteria.',handoff:'Send mock plan to reviewer.',result:'Sample feature outline prepared.'}
    ]},
    analyst: {name:'Data analyst', tasks:[
      {id:'data-report',label:'Review a sample dashboard report',progress:'Review synthetic data definitions.',handoff:'Route sample findings for review.',result:'Sample report summary prepared.'},
      {id:'data-quality',label:'Check a mock data-quality issue',progress:'Inspect dummy fields and validation rules.',handoff:'Hand off a fictional quality checklist.',result:'Sample validation notes prepared.'}
    ]}
  };
  let timer = null;
  let run = 0;
  let serial = 0;
  const titles = ['Intake','In progress','Awaiting review','Completed'];
  function addEvent(label, detail) {
    const item = document.createElement('li'); const time = document.createElement('span');
    time.textContent = label; const desc = document.createElement('div'); desc.textContent = detail;
    item.append(time,desc); events.append(item);
  }
  function populate() {
    task.replaceChildren(...roles[role.value].tasks.map(t=> {
      const o=document.createElement('option');o.value=t.id;o.textContent=t.label;return o;
    }));
  }
  function clear() {
    run++; clearTimeout(timer); timer=null;
    role.disabled=task.disabled=dispatch.disabled=false;
    state.textContent='Ready';state.dataset.state='ready';request.textContent='NO TASK DISPATCHED';
    steps.forEach(s=>{s.classList.remove('is-current','is-done');s.removeAttribute('aria-current');});
    events.replaceChildren();addEvent('--','Awaiting a sample task.');
  }
  function stage(index,id,selectedRole,selectedTask) {
    if(id!==run)return;
    steps.forEach((s,i)=>{
      s.classList.toggle('is-current',i===index);
      s.classList.toggle('is-done',i<index || index===3);
      if(i===index) s.setAttribute('aria-current','step'); else s.removeAttribute('aria-current');
    });
    state.textContent=titles[index];state.dataset.state=index===3?'completed':'active';
    const messages=[selectedRole.name+' received: '+selectedTask.label+'.',selectedTask.progress,selectedTask.handoff,selectedTask.result+' No real action was taken.'];
    addEvent(String(index+1).padStart(2,'0'),messages[index]);
    if(index<3) timer=setTimeout(()=>stage(index+1,id,selectedRole,selectedTask),[750,1000,900][index]);
    else {timer=null;role.disabled=task.disabled=dispatch.disabled=false;}
  }
  role.addEventListener('change',populate);
  form.addEventListener('submit',e=>{
    e.preventDefault();clear();const selectedRole=roles[role.value],selectedTask=selectedRole.tasks.find(t=>t.id===task.value);if(!selectedTask)return;
    const id=run;serial++;request.textContent='SAMPLE / '+String(serial).padStart(3,'0')+' · '+selectedRole.name.toUpperCase();
    role.disabled=task.disabled=dispatch.disabled=true;events.replaceChildren();stage(0,id,selectedRole,selectedTask);
  });
  reset.addEventListener('click',clear);populate();clear();
}

// Short, opt-in illustrative walkthroughs; no real backend, no autoplay.
const walkthroughs = {
  dashboard: [
    {selector:'.mock-metrics>div:first-child,.mock-row:nth-of-type(4)',label:'1 / 3 · A sample request enters the control view.'},
    {selector:'.mock-row:nth-of-type(5),.mock-metrics>div:nth-child(2)',label:'2 / 3 · The sample workflow is ready for review.'},
    {selector:'.mock-metrics>div:last-child,.visual-caption',label:'3 / 3 · The room-scale display surfaces the sample status.'}
  ],
  aiops: [
    {selector:'.topology-grid>div:nth-child(2),.incident-flow>span:nth-of-type(1)',label:'1 / 4 · Detect: a fictional server needs review.'},
    {selector:'.topology-core,.incident-flow>span:nth-of-type(2)',label:'2 / 4 · Triage: inspect the sample service context.'},
    {selector:'.incident-flow>span:nth-of-type(3)',label:'3 / 4 · Recover: show the approved recovery checkpoint.'},
    {selector:'.incident-flow>span:nth-of-type(4),.topology-grid>div:first-child',label:'4 / 4 · Verify: close the illustrative incident review.'}
  ],
  agents: [
    {selector:'.map-node:nth-of-type(1)',label:'1 / 4 · Intake: accept a fictional request.'},
    {selector:'.map-node:nth-of-type(2)',label:'2 / 4 · Routing: select a role and its permitted scope.'},
    {selector:'.map-node:nth-of-type(3)',label:'3 / 4 · Execution: show the mock task workspace.'},
    {selector:'.map-node:nth-of-type(4)',label:'4 / 4 · Review: explicit human handoff.'}
  ]
};
document.querySelectorAll('[data-walkthrough]').forEach(control=>{
  const key=control.dataset.walkthrough;
  const screen=document.querySelector('[data-walkthrough-visual="'+key+'"]');
  const button=control.querySelector('button'),icon=button.querySelector('span'),text=button.querySelector('b'),caption=control.querySelector('p');
  const stages=walkthroughs[key];
  const original=caption.textContent;
  let playing=false,index=-1,timer=null,done=false;
  function setButton() {
    const title=playing?'Pause walkthrough':done?'Replay walkthrough':index>=0?'Resume walkthrough':'Play walkthrough';
    text.textContent=title;icon.textContent=playing?'Ⅱ':'▶';
    button.setAttribute('aria-label',title+' for '+(key==='aiops'?'AIOps':key==='agents'?'Agent design':'Dashboard MGMT'));
  }
  function stop() {playing=false;clearTimeout(timer);timer=null;setButton();}
  function next() {
    if(!playing)return;
    index++;
    screen.querySelectorAll('.walk-active').forEach(node=>node.classList.remove('walk-active'));
    if(index>=stages.length) {done=true;index=-1;caption.textContent='Walkthrough complete. '+original;stop();return;}
    screen.querySelectorAll(stages[index].selector).forEach(node=>node.classList.add('walk-active'));
    caption.textContent=stages[index].label;
    timer=setTimeout(next,2000);
  }
  button.addEventListener('click',()=>{
    if(playing){stop();return;}
    playing=true;done=false;setButton();
    if(index<0)next();
    else timer=setTimeout(next,2000);
  });
  if('IntersectionObserver' in window) {
    new IntersectionObserver(([entry])=>{if(!entry.isIntersecting&&playing)stop();},{threshold:0}).observe(screen);
  }
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()});
});
