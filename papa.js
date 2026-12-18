const button = document.querySelector('.papa');
const still = button.querySelector('img');
const motion = matchMedia('(prefers-reduced-motion: reduce)');
let paused = motion.matches;
let visible = true;
let last = 0;
let frame = 0;
let draw;

function tick(time) {
  if (time - last >= 32) {
    draw(Math.min((time - last) / 1000, .08));
    last = time;
  }
  frame = requestAnimationFrame(tick);
}
function update() {
  cancelAnimationFrame(frame);
  button.setAttribute('aria-label', (paused ? 'Play' : 'Pause') + ' Suvishan’s animated greeting');
  if (!paused && visible && !document.hidden && draw) frame = requestAnimationFrame(tick);
}
button.onclick = () => { paused = !paused; update(); };
motion.onchange = () => { paused = motion.matches; update(); };
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  update();
}).observe(button);
document.addEventListener('visibilitychange', update);

async function start() {
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', {alpha:true, antialias:true});
  if (!context) return fallback();
  const T = await import('./assets/portfolio/viewer.js');
  const renderer = new T.WebGLRenderer({canvas, context, alpha:true, antialias:true});
  const {scene:model, animations} = await new T.GLTFLoader().loadAsync(
    new URL('assets/portfolio/Papa-Portfolio.glb', import.meta.url).href);
  const scene = new T.Scene();
  scene.add(model, new T.HemisphereLight(0xfff8f4, 0xffe5df, 1.55));
  const camera = new T.OrthographicCamera(-.607, .607, .98, -.98, .1, 20);
  camera.position.set(.28, 1.24, 6);
  camera.lookAt(0, .9, 0);
  for (const [x,y,z,power,color] of [[-3,4,4,2.05,0xfff1e8],[3,1,4,.78,0xe9efff],[2,3,-3,3,0xfff7f2]]) {
    const light = new T.DirectionalLight(color,power);
    light.position.set(x,y,z);
    scene.add(light);
  }
  const mixer = new T.AnimationMixer(model);
  for (const clip of animations) mixer.clipAction(clip).play();
  mixer.setTime(1.58);
  let target = 0;
  button.addEventListener('pointermove', event => {
    const rect = button.getBoundingClientRect();
    target = ((event.clientX - rect.left) / rect.width - .5) * .56;
  });
  button.addEventListener('pointerleave', () => target = 0);
  draw = dt => {
    model.rotation.y += (target-model.rotation.y) * (1-Math.exp(-7*dt));
    mixer.update(dt);
    renderer.render(scene,camera);
  };
  const resize = () => {
    const w = Math.min(850, button.clientWidth * Math.min(2,devicePixelRatio));
    renderer.setSize(w,w*840/520,false);
    draw(0);
  };
  resize();
  new ResizeObserver(resize).observe(button);
  canvas.addEventListener('webglcontextlost', () => {
    button.classList.remove('ready');
    fallback();
  });
  button.append(canvas);
  button.classList.add('ready');
  button.disabled = false;
  update();
}
function fallback() {
  draw = undefined;
  button.disabled = false;
  const poster = still.src;
  const animation = new URL('assets/portfolio/Papa-Portfolio.webp', import.meta.url).href;
  function sync() {
    update();
    still.src = paused ? poster : animation;
  }
  button.onclick = () => { paused = !paused; sync(); };
  motion.onchange = () => { paused = motion.matches; sync(); };
  still.onerror = () => {
    still.onerror = null;
    still.src = poster;
    button.disabled = true;
  };
  sync();
}
start().catch(fallback);
