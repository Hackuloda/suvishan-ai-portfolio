const button = document.querySelector('.papa');
const toggle = document.querySelector('.papa-motion');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

async function start() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!context) return;
  const T = await import('./assets/portfolio/viewer.js');
  const renderer = new T.WebGLRenderer({canvas, context, alpha:true, antialias:true});
  const loader = new T.GLTFLoader();
  const load = file => loader.loadAsync(new URL('assets/portfolio/'+file, import.meta.url).href);
  const [{scene:model}, wave] = await Promise.all([
    load('Papa-Studio.glb'), load('WelcomePalm.glb').catch(()=>null)
  ]);
  const scene = new T.Scene();
  scene.add(model, new T.HemisphereLight(0xfffaf7, 0xffe7de, 1.48));
  const camera = new T.OrthographicCamera(-.591, .591, .955, -.955, .1, 20);
  camera.position.set(0,.9,6);
  for (const [x,y,z,power,color] of [[-3,4,4,1.85,0xfff4eb],[3,1,4,.82,0xf4f7ff],[2,3,-3,2.1,0xfff7f2]]) {
    const light = new T.DirectionalLight(color,power);
    light.position.set(x,y,z);
    scene.add(light);
  }

  const head = model.getObjectByName('Greeting');
  const blink = model.getObjectByName('Blink');
  const arm = model.getObjectByName('Thumbs_up');
  const palm = wave?.scene.getObjectByName('WelcomePalm');
  if (palm) model.add(palm);
  const eyes = blink.children;
  const shirt = model.getObjectByName('Oversized_cotton');
  const sleeves = model.children.filter(part=>/^(Relaxed_sleeve|Sleeve_seam)/.test(part.name));
  // Move the eye artwork slightly inside each lid. Use the eye pivot for independent blinks.
  const gaze = eyes[0].material.map;
  const aim = {x:0, y:0};
  let x=0, y=0, elapsed=0, nextBlink=3, reaction=3;
  let paused=motion.matches, visible=false, last=0, frame=0;
  let greeting=!!palm && !paused;
  const clamp = v => Math.max(-1,Math.min(1,v));
  const pulse = (t,start,duration) => Math.sin(Math.PI*Math.max(0,Math.min(1,(t-start)/duration)))**2;
  function draw(dt) {
    elapsed+=dt;
    reaction+=dt;
    const breath = Math.sin(elapsed*1.65);
    const cheer = pulse(reaction,0,1.12);
    if (elapsed>nextBlink+.19) nextBlink=elapsed+2.4+Math.random()*3;
    const close = reaction>1 ? pulse(elapsed,nextBlink,.18) : 0;
    const wink = pulse(reaction,.19,.37);
    const k=1-Math.exp(-6*dt);
    x+=(aim.x-x)*k;
    y+=(aim.y-y)*k;
    // Set an absolute pose every frame, including the transition between hands.
    const handoff = reaction > 1.2 && palm ? pulse(elapsed,1.68,.94) : 0;
    arm.rotation.set(.1-.33*cheer+.23*handoff,0,.06*cheer);
    model.rotation.y=x*(greeting ? .035 : .12);
    head.rotation.set(y*.1+.025*breath+.1*cheer, x*.18, -.035+.018*breath-.125*cheer);
    head.position.y=1.29+breath*.004;
    shirt.scale.y=1+breath*.003;
    for (const part of sleeves) part.position.y=breath*.003;
    blink.scale.y=1;
    gaze.offset.set(-x*.006,-y*.003);
    eyes.forEach((eye,i)=>{
      const amount = i===0 ? Math.max(close,wink) : close;
      eye.scale.y=1-.965*amount;
      eye.position.y=-1.489*eye.scale.y;
    });
    if (palm) {
      greeting=greeting && elapsed<2.15;
      palm.visible=greeting;
      arm.visible=!greeting;
      const sway = Math.sin(2*Math.PI*elapsed)*pulse(elapsed,0,2);
      palm.position.x=-.28;
      palm.rotation.z=.06+.14*sway;
      palm.rotation.x=.31*handoff;
    }
    renderer.render(scene,camera);
  }
  function tick(time) {
    if (time-last>=32) {
      draw(Math.min((time-last)/1000,.08));
      last=time;
    }
    frame=requestAnimationFrame(tick);
  }
  function update() {
    cancelAnimationFrame(frame);
    toggle.setAttribute('aria-label',paused?'Play animation':'Pause animation');
    toggle.firstElementChild.textContent=paused?'▶':'Ⅱ';
    if (!paused && visible && !document.hidden) frame=requestAnimationFrame(tick);
  }
  function resize() {
    const w=Math.min(850, button.clientWidth*Math.min(2,devicePixelRatio));
    renderer.setSize(w,w*840/520,false);
    draw(0);
  }
  resize();
  button.append(canvas);
  button.classList.add('ready');
  button.disabled=false;
  button.setAttribute('aria-label','Greet Suvishan for a wink and thumbs-up');
  toggle.hidden=false;
  const lifecycle=new AbortController();
  const options={signal:lifecycle.signal};
  const size=new ResizeObserver(resize);
  const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;update();});
  size.observe(button);
  view.observe(button);
  window.addEventListener('pointermove',e=>{
    if (!visible || paused || e.pointerType==='touch') return;
    const r=button.getBoundingClientRect();
    aim.x=clamp((e.clientX-r.left-r.width*.5)/r.width);
    aim.y=clamp((e.clientY-r.top-r.height*.18)/r.height);
  },options);
  document.documentElement.addEventListener('pointerleave',()=>{aim.x=aim.y=0;},options);
  button.onclick=()=>{greeting=false;reaction=0;paused=false;update();};
  toggle.onclick=()=>{paused=!paused;update();};
  motion.addEventListener('change',()=>{paused=motion.matches;update();},options);
  document.addEventListener('visibilitychange',update,options);
  canvas.addEventListener('webglcontextlost',()=>{
    lifecycle.abort();
    size.disconnect();
    view.disconnect();
    cancelAnimationFrame(frame);
    button.classList.remove('ready');
    button.disabled=true;
    toggle.hidden=true;
  });
  update();
}
start().catch(error=>console.warn('Showing static Papa Studio portrait',error));
