// Transparent source-backed motion loop. No WebGL/model required.
const avatar = document.querySelector('.papa');
const poster = avatar?.querySelector('.papa-poster');
const video = avatar?.querySelector('.papa-video');
const toggle = document.querySelector('.papa-motion');
const motion = matchMedia('(prefers-reduced-motion: reduce)');

if (avatar && poster && video && toggle) {
  const still = poster.getAttribute('src');
  const fallback = video.dataset.fallback;
  let mode = 'unknown';
  let paused = motion.matches;
  let visible = false;
  let started = false;
  let showingFallback = false;
  let generation = 0;

  function setToggle() {
    toggle.hidden = mode === 'static';
    toggle.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    toggle.firstElementChild.textContent = paused ? '▶' : 'Ⅱ';
  }

  function showPoster() {
    avatar.classList.remove('is-video');
    if (showingFallback) {
      poster.src = still;
      showingFallback = false;
    }
  }

  function chooseFallback() {
    if (mode === 'fallback' || mode === 'static') return;
    mode = 'fallback';
    generation++;
    video.pause();
    video.removeAttribute('src');
    video.load();
    showPoster();
    sync();
  }

  function checkAlpha() {
    // Some browsers can decode VP9 but discard alpha. The source has a fully
    // transparent corner on every frame; test actual decoded alpha.
    if (mode !== 'unknown' || video.readyState < 2) return;
    try {
      const probe = document.createElement('canvas');
      probe.width = probe.height = 1;
      const context = probe.getContext('2d', {willReadFrequently: true});
      context.clearRect(0, 0, 1, 1);
      context.drawImage(video, 0, 0, 1, 1, 0, 0, 1, 1);
      if (context.getImageData(0, 0, 1, 1).data[3] > 12) {
        chooseFallback();
        return;
      }
      mode = 'video';
      if (visible && !paused && !document.hidden) avatar.classList.add('is-video');
      sync();
    } catch (_) {
      chooseFallback();
    }
  }

  function sync() {
    setToggle();
    const shouldPlay = visible && !paused && !document.hidden;
    if (!shouldPlay || mode === 'static') {
      video.pause();
      if (showingFallback || motion.matches) showPoster();
      return;
    }
    if (mode === 'fallback') {
      avatar.classList.remove('is-video');
      if (!showingFallback) {
        showingFallback = true;
        poster.src = fallback;
      }
      return;
    }
    if (!started) {
      started = true;
      if (!video.canPlayType('video/webm; codecs="vp9"')) {
        chooseFallback();
        return;
      }
      video.muted = true;
      video.defaultMuted = true;
      video.src = video.dataset.src;
    }
    if (mode === 'video') avatar.classList.add('is-video');
    const token = ++generation;
    video.play().then(() => {
      if (token !== generation || !visible || paused || document.hidden) {
        if (!visible || paused || document.hidden) video.pause();
      } else {
        checkAlpha();
      }
    }).catch(error => {
      if (token !== generation || mode === 'fallback' || mode === 'static') return;
      // Autoplay policy is not a decode error; allow explicit Play instead.
      if (error.name === 'NotAllowedError') {
        paused = true;
        showPoster();
        setToggle();
      } else {
        chooseFallback();
      }
    });
  }

  video.addEventListener('loadeddata', checkAlpha);
  video.addEventListener('error', () => {
    if (mode !== 'fallback' && mode !== 'static') chooseFallback();
  });
  poster.addEventListener('error', () => {
    if (showingFallback) {
      mode = 'static';
      showPoster();
      setToggle();
    }
  });
  toggle.addEventListener('click', () => {
    paused = !paused;
    sync();
  });
  const onMotion = () => {
    paused = motion.matches;
    if (paused) showPoster();
    sync();
  };
  if (motion.addEventListener) motion.addEventListener('change', onMotion);
  else motion.addListener(onMotion);
  document.addEventListener('visibilitychange', sync);

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && entry.intersectionRatio > 0.1;
      sync();
    }, {threshold: [0, 0.11, 0.5]});
    observer.observe(avatar);
  } else {
    visible = true;
  }
  setToggle();
  sync();
}
