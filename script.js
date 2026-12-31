(() => {
  const page = document.getElementById('winterPage');
  const greeting = document.getElementById('greeting');
  const cover = document.getElementById('coverContent');
  const inside = document.getElementById('insideContent');
  const openButton = document.getElementById('openCard');
  const backButton = document.getElementById('backCover');
  const gallery = document.getElementById('photoGallery');
  const galleryPhoto = document.getElementById('galleryPhoto');
  const galleryCaption = document.getElementById('galleryCaption');
  const galleryCounter = document.getElementById('galleryCounter');
  const galleryHint = document.getElementById('galleryHint');
  const giftButton = document.getElementById('giftButton');
  const music = document.getElementById('backgroundMusic');
  const videoModal = document.getElementById('giftVideoModal');
  const giftVideo = document.getElementById('giftVideo');
  const toggle = document.getElementById('effectsToggle');
  const santa = document.getElementById('flyingSanta');
  const modal = document.getElementById('santaModal');
  let opened = false;
  let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Decorative stars and the curved string of festive lights.
  const stars = document.getElementById('skyStars');
  for (let i = 0; i < 24; i++) {
    const star = document.createElement('span');
    star.className = 'sky-star'; star.textContent = '✦';
    star.style.left = `${(i * 37 + 8) % 97}%`; star.style.top = `${(i * 19 + 13) % 75}%`;
    star.style.fontSize = `${i % 3 === 0 ? 20 : 10}px`; star.style.animationDelay = `${-i * .4}s`;
    stars.appendChild(star);
  }
  const bulbs = document.getElementById('garlandBulbs');
  for (let i = 0; i < 25; i++) {
    const bulb = document.createElement('i'); bulb.className = `bulb bulb-${i % 4}`;
    const t = (i % 12) / 12; const y = 20 + 220 * t * (1 - t);
    bulb.style.left = `${i * 100 / 24}%`; bulb.style.top = `${y}px`; bulb.style.animationDelay = `${i * -.31}s`;
    bulbs.appendChild(bulb);
  }

  function showCard(value) {
    opened = value;
    cover.hidden = value; inside.hidden = !value;
    greeting.classList.toggle('greeting-open', value);
    santa.hidden = value;
    if (value) {
      window.scrollTo({ top: 0, behavior: paused ? 'auto' : 'smooth' });
      document.querySelector('.inside-heading').focus?.();
    } else window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  // Try immediate playback; browsers that block autoplay will start it on the first card-opening tap.
  music.play().catch(() => {});
  openButton.addEventListener('click', () => {
    showCard(true);
    // Mobile browsers block sound autoplay until a user gesture; this click unlocks playback.
    music.play().catch(() => {});
  });
  backButton.addEventListener('click', () => showCard(false));

  const photos = [
    { src: 'assets/photo-1.jpeg', caption: 'Спасибо, что сделала меня крутым ❤️' },
    { src: 'assets/photo-2.jpeg', caption: 'Спасибо за то, что убедила меня в том, что я красивый 😍' },
    { src: 'assets/photo-3.jpeg', caption: 'Спасибо за то, что говорила, что я милый' },
    { src: 'assets/photo-4.jpeg', caption: 'Спасибо за то, что называла меня красивым' },
    { src: 'assets/photo-5.jpeg', caption: 'Спасибо за то, что соответствовала😍' }
  ];
  let photoIndex = 0;
  let hintDismissed = false;
  function renderPhoto() {
    const photo = photos[photoIndex];
    galleryPhoto.src = photo.src;
    galleryPhoto.alt = `Фотография ${photoIndex + 1}`;
    galleryCaption.textContent = photo.caption;
    galleryCounter.textContent = `${photoIndex + 1} / ${photos.length}`;
    giftButton.hidden = photoIndex !== photos.length - 1;
  }
  function showGallery() {
    inside.hidden = true;
    gallery.hidden = false;
    photoIndex = 0;
    hintDismissed = false;
    galleryHint.hidden = false;
    renderPhoto();
    window.scrollTo({ top: 0, behavior: 'auto' });
  }
  document.getElementById('openGallery').addEventListener('click', showGallery);
  gallery.addEventListener('click', event => {
    if (event.target.closest('button')) return;
    if (!hintDismissed) {
      hintDismissed = true;
      galleryHint.hidden = true;
      return;
    }
    if (photoIndex < photos.length - 1) {
      photoIndex += 1;
      renderPhoto();
    }
  });
  document.getElementById('galleryBack').addEventListener('click', () => {
    gallery.hidden = true;
    inside.hidden = false;
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  giftButton.addEventListener('click', async () => {
    music.pause();
    music.currentTime = 0;
    videoModal.hidden = false;
    try { await giftVideo.play(); } catch (error) { /* Controls remain available if autoplay is blocked. */ }
  });
  function closeGiftVideo() {
    giftVideo.pause();
    giftVideo.currentTime = 0;
    videoModal.hidden = true;
  }
  document.getElementById('closeGiftVideo').addEventListener('click', closeGiftVideo);
  videoModal.addEventListener('click', event => { if (event.target === videoModal) closeGiftVideo(); });

  function setPaused(value) {
    paused = value; page.classList.toggle('effects-paused', value);
    toggle.textContent = value ? '▶' : 'Ⅱ';
    toggle.setAttribute('aria-label', value ? 'Включить анимацию' : 'Приостановить анимацию');
    toggle.title = value ? 'Включить анимацию' : 'Приостановить анимацию';
    if (!value) startSnow(); else stopSnow();
  }
  toggle.addEventListener('click', () => setPaused(!paused));

  // Stable viewport size. On phones the address bar hides/shows while scrolling and
  // changes innerHeight; the snow and the sleigh must not react to that, so we measure
  // the "large" viewport (100lvh), which stays the same while the page is scrolled.
  const probe = document.createElement('div');
  probe.style.cssText = 'position:fixed;top:0;left:0;width:0;height:100vh;height:100lvh;visibility:hidden;pointer-events:none';
  document.body.appendChild(probe);
  let width = 0, height = 0;
  function measure() {
    const w = document.documentElement.clientWidth || innerWidth;
    const h = clipped ? stableVisible : (probe.offsetHeight || innerHeight);
    if (w === width && h === height) return false;
    const old = { width, height }; width = w; height = h; return old;
  }

  // Some previews show the page inside a frame stretched to the full page height and
  // scroll that frame instead of the page. "position: fixed" then sticks to the page,
  // not to the screen. To stay glued to the screen anyway we ask the browser which part
  // of the page is really visible (IntersectionObserver works across frames) and move
  // the sky layer there. In a normal browser tab this block does nothing.
  const sky = document.getElementById('skyLayer');
  const framed = (() => { try { return window.self !== window.top; } catch (e) { return true; } })();
  let clipped = false, stableVisible = 0, visibleTop = 0, visibleBottom = 0;
  if (framed && 'IntersectionObserver' in window) {
    const STRIP = 16;
    const ruler = document.createElement('div');
    ruler.style.cssText = 'position:fixed;top:0;left:0;width:2px;height:100%;visibility:hidden;pointer-events:none';
    document.body.appendChild(ruler);
    let observer = null, tops = [], bottoms = [], layoutH = 0, rulerW = 0, queued = false;
    function applyVisible() {
      queued = false;
      let top = Infinity, bottom = -Infinity;
      for (let i = 0; i < tops.length; i++) if (tops[i] === tops[i]) { if (tops[i] < top) top = tops[i]; if (bottoms[i] > bottom) bottom = bottoms[i]; }
      if (bottom <= top) return;
      visibleTop = top; visibleBottom = bottom;
      const visible = bottom - top;
      clipped = layoutH - visible > 24 || top > 1;
      if (clipped) {
        if (visible > stableVisible) stableVisible = visible;
        sky.style.height = stableVisible + 'px';
        sky.style.transform = `translate3d(0,${top.toFixed(1)}px,0)`;
        modal.style.top = top + 'px'; modal.style.bottom = 'auto'; modal.style.height = visible + 'px';
      } else {
        sky.style.height = ''; sky.style.transform = '';
        modal.style.top = ''; modal.style.bottom = ''; modal.style.height = '';
      }
      relayout();
    }
    function buildRuler() {
      const h = ruler.offsetHeight, w = document.documentElement.clientWidth;
      if (h === layoutH && w === rulerW) return;
      if (w !== rulerW) stableVisible = 0;
      layoutH = h; rulerW = w;
      if (observer) observer.disconnect();
      ruler.textContent = ''; tops = []; bottoms = [];
      observer = new IntersectionObserver(entries => {
        for (const e of entries) {
          const i = +e.target.dataset.i;
          if (e.isIntersecting && e.intersectionRect.height > 0) { tops[i] = e.intersectionRect.top; bottoms[i] = e.intersectionRect.bottom; }
          else { tops[i] = NaN; bottoms[i] = NaN; }
        }
        if (!queued) { queued = true; applyVisible(); }
      }, { threshold: [0, .25, .5, .75, 1] });
      const count = Math.ceil(h / STRIP);
      for (let i = 0; i < count; i++) {
        const strip = document.createElement('i');
        strip.dataset.i = i; tops.push(NaN); bottoms.push(NaN);
        strip.style.cssText = `position:absolute;left:0;width:100%;top:${i * STRIP}px;height:${STRIP}px`;
        ruler.appendChild(strip); observer.observe(strip);
      }
    }
    window.addEventListener('resize', buildRuler);
    if ('ResizeObserver' in window) new ResizeObserver(buildRuler).observe(ruler);
    buildRuler();
  }

  // Snowfall on a high-DPI canvas. Flakes live on their own clock and are never
  // re-created by scrolling.
  const canvas = document.getElementById('snowfall'); const ctx = canvas.getContext('2d');
  let frame = 0, last = 0, snowTime = 0, flakes = [];
  const newFlake = () => ({ x: Math.random() * width, y: Math.random() * height, r: Math.random() * 2 + .6, speed: Math.random() * 25 + 15, drift: Math.random() * Math.PI * 2 });
  function layoutSnow(old) {
    const dpr = Math.min(devicePixelRatio || 1, 2);
    canvas.style.width = width + 'px'; canvas.style.height = height + 'px';
    canvas.width = width * dpr; canvas.height = height * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (old && old.width && old.height) for (const f of flakes) { f.x *= width / old.width; f.y *= height / old.height; }
    const count = width < 600 ? 65 : 115;
    while (flakes.length < count) flakes.push(newFlake());
    flakes.length = count;
  }
  function draw(time) {
    const delta = last ? Math.min((time - last) / 1000, .1) : 0; last = time; snowTime += delta;
    ctx.clearRect(0, 0, width, height); ctx.fillStyle = '#fff';
    for (const flake of flakes) {
      flake.y += flake.speed * delta; flake.x += Math.sin(snowTime / 2 + flake.drift) * delta * 9;
      if (flake.y > height + 5) { flake.y = -5; flake.x = Math.random() * width; }
      ctx.globalAlpha = .25 + flake.r / 4; ctx.beginPath(); ctx.arc(flake.x, flake.y, flake.r, 0, Math.PI * 2); ctx.fill();
    }
    ctx.globalAlpha = 1; frame = requestAnimationFrame(draw);
  }
  function startSnow() { if (!frame) { last = 0; frame = requestAnimationFrame(draw); } }
  function stopSnow() { if (frame) cancelAnimationFrame(frame); frame = 0; ctx.clearRect(0, 0, width, height); }

  // Santa in a reindeer sleigh. His position is a pure function of his own clock:
  // he crosses the screen, turns around off-screen and comes back at another height.
  // Scrolling, touching or hovering never changes the flight.
  const tilt = document.getElementById('sleighTilt');
  let santaClock = 0, santaLast = 0, sleighW = 150, sleighH = 56;
  const rand = n => { const v = Math.sin(n * 12.9898 + 4.1414) * 43758.5453; return v - Math.floor(v); };
  function layoutSanta() {
    sleighW = Math.max(150, Math.min(240, width * .2)); sleighH = sleighW * 112 / 300;
    santa.style.width = sleighW + 'px'; santa.style.height = sleighH + 'px';
  }
  function placeSanta() {
    const pad = 40, speed = Math.max(48, Math.min(120, width * .085));
    const lap = width + sleighW + pad * 2;
    const dist = santaClock * speed + sleighW + pad + width * .12;
    const pass = Math.floor(dist / lap), p = dist - pass * lap, dir = pass % 2 ? -1 : 1;
    const x = dir > 0 ? p - sleighW - pad : width + pad - p;
    const top = Math.max(90, height * .12), bottom = Math.max(top, height * .64 - sleighH);
    const phase = santaClock * 1.25 + pass * 2;
    const y = top + rand(pass) * (bottom - top) + Math.sin(phase) * 14;
    santa.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
    tilt.style.transform = `scaleX(${dir}) rotate(${(Math.cos(phase) * 5 - 3).toFixed(2)}deg)`;
  }
  function moveSanta(time) {
    const dt = santaLast ? Math.min((time - santaLast) / 1000, .25) : 0; santaLast = time;
    if (!paused) { santaClock += dt; placeSanta(); }
    requestAnimationFrame(moveSanta);
  }
  function relayout() { const old = measure(); if (old) { layoutSnow(old); layoutSanta(); placeSanta(); } }
  relayout(); window.addEventListener('resize', relayout); window.addEventListener('orientationchange', relayout);
  requestAnimationFrame(moveSanta);
  santa.addEventListener('click', () => { modal.hidden = false; });
  document.getElementById('closeSanta').addEventListener('click', () => { modal.hidden = true; });
  modal.addEventListener('click', event => { if (event.target === modal) modal.hidden = true; });
  setPaused(paused);
})();
