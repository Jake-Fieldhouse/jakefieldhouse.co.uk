export {};

const root = document.querySelector<HTMLElement>('[data-cinematic]');
const canvas = root?.querySelector<HTMLCanvasElement>('[data-cinematic-canvas]');
const toggles = Array.from(root?.querySelectorAll<HTMLButtonElement>('[data-cinematic-toggle]') ?? []);
const labels = Array.from(root?.querySelectorAll<HTMLElement>('[data-cinematic-label]') ?? []);
const context = canvas?.getContext('2d', {alpha: false});

if (root && canvas && context && toggles.length) {
  const declaredCount = Number(canvas.dataset.cinematicFrameCount);
  const declaredEnd = Number(canvas.dataset.cinematicSourceEnd);
  const frameCount = Number.isInteger(declaredCount) && declaredCount >= 2 && declaredCount <= 1000 ? declaredCount : 96;
  const sourceEnd = Number.isFinite(declaredEnd) && declaredEnd > 0 ? declaredEnd : 95;
  const revision = encodeURIComponent(canvas.dataset.cinematicRevision ?? '');
  const chapters = Array.from(root.querySelectorAll<HTMLElement>('[data-cinema-chapter]'));
  const captions = Array.from(root.querySelectorAll<HTMLElement>('[data-cinema-caption]'));
  const controls = root.querySelector<HTMLElement>('[data-cinema-controls]');
  const seekButtons = Array.from(root.querySelectorAll<HTMLButtonElement>('[data-cinema-seek]'));
  const portrait = matchMedia('(orientation: portrait)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as Navigator & {connection?: EventTarget & {saveData?: boolean}}).connection;
  const clamp = (n: number) => Math.max(0, Math.min(1, n));
  type LoadedFrame = {image: HTMLImageElement; frame: number; orientation: string};
  type Chapter = {element: HTMLElement; top: number; bottom: number; finish: number; start: number; end: number};
  const cache = new Map<string, LoadedFrame>();
  const pending = new Map<string, HTMLImageElement>();
  const unavailable = new Set<string>();
  let paused = reduced.matches || Boolean(connection?.saveData);
  let pausedSeek = false;
  let started = false;
  let disposed = false;
  let failed = false;
  let visible = true;
  let request = 0;
  let target = 0;
  let progress = -1;
  let previousTime = 0;
  let desiredFrame = 0;
  let displayedFrame = -1;
  let direction = 1;
  let sequence = portrait.matches ? 'portrait' : 'desktop';
  let bounds: Chapter[] = [];

  // Canonical animation time is independent of the exported image count.
  // Spend more scroll travel on opening, inspection and reassembly than on
  // the short approach. Monotone tangents avoid a speed change at each beat.
  const insideStops = [[0, 27], [.20, 42], [.45, 58], [.55, 60], [.72, 68], [.95, 78], [1, 80]] as const;
  const insideRates = insideStops.slice(1).map((stop, index) =>
    (stop[1] - insideStops[index]![1]) / (stop[0] - insideStops[index]![0]));
  const insideTangents = insideStops.map((_, index) => {
    if (index === 0) return insideRates[0]!;
    if (index === insideStops.length - 1) return insideRates.at(-1)!;
    const before = insideRates[index - 1]!, after = insideRates[index]!;
    return 2 * before * after / (before + after);
  });

  function pacedInside(local: number) {
    const segment = Math.max(0, insideStops.findIndex(stop => stop[0] >= local) - 1);
    const [start, from] = insideStops[segment]!;
    const [end, to] = insideStops[segment + 1]!;
    const span = end - start;
    const t = clamp((local - start) / span), t2 = t * t, t3 = t2 * t;
    const sourceTime = (2 * t3 - 3 * t2 + 1) * from
      + (t3 - 2 * t2 + t) * span * insideTangents[segment]!
      + (-2 * t3 + 3 * t2) * to
      + (t3 - t2) * span * insideTangents[segment + 1]!;
    return sourceTime / sourceEnd;
  }

  function positionForSourceTime(sourceTime: number) {
    const wanted = sourceTime / sourceEnd;
    let low = 0, high = 1;
    for (let i = 0; i < 24; i++) {
      const middle = (low + high) / 2;
      if (pacedInside(middle) < wanted) low = middle;
      else high = middle;
    }
    return (low + high) / 2;
  }

  function beatForSourceTime(sourceTime: number) {
    return sourceTime < 58 ? 'open' : sourceTime <= 68 ? 'inspect' : 'rebuild';
  }

  function syncCaptions(frame: number) {
    const sourceTime = frame / (frameCount - 1) * sourceEnd;
    const beat = !started || failed || (paused && displayedFrame < 0) ? 'inspect'
      : beatForSourceTime(sourceTime);
    root!.dataset.cinemaBeat = beat;
    for (const caption of captions) {
      const active = caption.dataset.cinemaCaption === beat;
      caption.setAttribute('aria-hidden', String(!active));
      caption.inert = !active;
    }
    for (const button of seekButtons) {
      const active = started && !failed && beatForSourceTime(Number(button.dataset.cinemaSeek)) === beat;
      if (active) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    }
    const inside = bounds.find(chapter => chapter.element.id === 'inside');
    const start = (inside?.start ?? 27 / sourceEnd) * (frameCount - 1);
    const end = (inside?.end ?? 80 / sourceEnd) * (frameCount - 1);
    root!.style.setProperty('--cinema-progress', String(clamp((frame - start) / Math.max(1, end - start))));
  }

  function syncButton() {
    root!.dataset.motion = paused ? 'paused' : 'playing';
    if (!paused && !failed) {
      started = true;
      // Keep this flag when paused: collapsing a track under the visitor would
      // change their reading position and break native Back/anchor navigation.
      root!.dataset.cinemaStarted = 'true';
    }
    for (const label of labels) {
      const action = paused ? 'Play' : 'Pause';
      label.textContent = label.dataset.cinematicLabel === 'compact' ? action : `${action} motion`;
    }
    for (const toggle of toggles) {
      toggle.setAttribute('aria-label', paused ? 'Play background motion' : 'Pause background motion');
      toggle.hidden = failed;
    }
    if (controls) controls.hidden = !started || failed;
    syncCaptions(displayedFrame >= 0 ? displayedFrame : desiredFrame);
  }

  function canRender() {
    return (!paused || pausedSeek) && !disposed && !failed && visible && !document.hidden;
  }

  function paintFrame(best: LoadedFrame) {
    const {image: img, frame} = best;
    const scale = Math.max(canvas!.width / img.naturalWidth, canvas!.height / img.naturalHeight);
    const sw = canvas!.width / scale, sh = canvas!.height / scale;
    context!.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, canvas!.width, canvas!.height);
    displayedFrame = frame;
    root!.dataset.cinematicFrame = String(frame);
    root!.classList.add('is-cinema-ready');
    syncCaptions(frame);
    if (pausedSeek && frame === desiredFrame) pausedSeek = false;
  }

  function paintBestFrame() {
    if (!canRender()) return;
    // Loading completion never paints its own stale request. It finds the best
    // frame for the current scroll position, including after a reversal.
    const best = pausedSeek ? cache.get(`${sequence}-${desiredFrame}`) : [...cache.values()]
      .filter(item => item.orientation === sequence)
      .sort((a, b) => Math.abs(a.frame - desiredFrame) - Math.abs(b.frame - desiredFrame))[0];
    if (best && best.frame !== displayedFrame) paintFrame(best);
    else if (best && pausedSeek) pausedSeek = false;
  }

  function trimCache() {
    const limit = portrait.matches ? 10 : 16;
    const furthest = [...cache.entries()].sort((a, b) =>
      Math.abs(b[1].frame - desiredFrame) - Math.abs(a[1].frame - desiredFrame));
    for (const [key] of furthest.slice(0, Math.max(0, cache.size - limit))) cache.delete(key);
  }

  function load(orientation: string, frame: number) {
    const key = `${orientation}-${frame}`;
    const img = new Image();
    img.decoding = 'async';
    pending.set(key, img);
    const finish = (loaded: boolean) => {
      pending.delete(key);
      if (disposed) return;
      if (loaded && orientation === sequence) {
        cache.set(key, {image: img, frame, orientation});
        trimCache();
      } else if (!loaded) unavailable.add(key);
      paintBestFrame();
      pumpLoads();
    };
    img.onload = () => {
      // Decode before the scroll loop needs the frame; retain the image on
      // browsers where decode() rejects despite a successful image load.
      void img.decode().catch(() => {}).then(() => finish(true));
    };
    img.onerror = () => finish(false);
    img.src = `/cinematic/${orientation}/frame-${String(frame).padStart(3, '0')}.webp?v=${revision}`;
  }

  function pumpLoads() {
    if (!canRender()) return;
    // Rebuild the priority window on every completion. A distant anchor or
    // reverse scroll cannot leave a queue of obsolete intermediate frames.
    const offsets = pausedSeek || connection?.saveData ? [0] : [0, direction, -direction, direction * 2, direction * 3, -direction * 2];
    const wanted = [...new Set(offsets.map(offset => desiredFrame + offset))]
      .filter(frame => frame >= 0 && frame < frameCount);
    for (const frame of wanted) {
      if (pending.size >= 4) break;
      const key = `${sequence}-${frame}`;
      if (!cache.has(key) && !pending.has(key) && !unavailable.has(key)) load(sequence, frame);
    }
    // One missing frame can use a neighbouring image. An unavailable sequence
    // restores the ordinary poster and leaves all document content usable.
    if (wanted.every(frame => unavailable.has(`${sequence}-${frame}`))) {
      failed = true;
      pausedSeek = false;
      root!.classList.remove('is-cinema-ready', 'is-cinema-focus');
      syncButton();
    }
  }

  function showFrame(frame: number) {
    if (frame !== desiredFrame) direction = frame > desiredFrame ? 1 : -1;
    desiredFrame = frame;
    paintBestFrame();
    pumpLoads();
  }

  function render(time: number) {
    request = 0;
    if (!canRender()) { previousTime = 0; return; }
    const elapsed = previousTime ? Math.min(64, Math.max(0, time - previousTime)) : 1000 / 60;
    previousTime = time;
    if (progress < 0) progress = target;
    const delta = target - progress;
    // Approximately 110ms response at either 60Hz or 120Hz; never integrate
    // wheel deltas, so touch, keyboard and scroll-back use the same timeline.
    progress = Math.abs(delta) < .0002 ? target : progress + delta * (1 - Math.exp(-elapsed / 110));
    if (Math.abs(target - progress) < .0002) progress = target;
    showFrame(Math.round(clamp(progress) * (frameCount - 1)));
    if (Math.abs(target - progress) > .0002) schedule();
    else previousTime = 0;
  }

  function schedule() {
    if (!request && !paused && canRender()) request = requestAnimationFrame(render);
  }

  function update() {
    const y = window.scrollY;
    const chapter = [...bounds].reverse().find(item => y >= item.top) ?? bounds[0];
    if (chapter) {
      const local = clamp((y - chapter.top) / Math.max(1, chapter.finish - chapter.top));
      target = chapter.element.id === 'inside' ? pacedInside(local)
        : chapter.start + (chapter.end - chapter.start) * local;
    }
    const active = [...bounds].reverse().find(item => y + innerHeight * .25 >= item.top) ?? bounds[0];
    root!.dataset.currentChapter = active?.element.id ?? 'arrival';
    const inside = bounds.find(item => item.element.id === 'inside');
    // This follows the actual stage, independently of navigation's early
    // section highlight. The last inspection/reassembly poses stay clear.
    root!.classList.toggle('is-cinema-focus', Boolean(started && !failed && inside
      && y >= inside.top - innerHeight * .12 && y < inside.bottom - innerHeight * .35));
    schedule();
  }

  function measure() {
    const y = window.scrollY;
    const rectangles = chapters.map(element => element.getBoundingClientRect());
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - innerHeight);
    bounds = chapters.map((element, index) => {
      const rect = rectangles[index]!;
      const top = rect.top + y;
      const bottom = rect.bottom + y;
      const following = rectangles[index + 1];
      const stageHeight = element.querySelector<HTMLElement>('.cinema-inside__stage')?.getBoundingClientRect().height ?? innerHeight;
      return {
        element, top, bottom,
        // A pinned stage uses only its scroll travel. Hold its closing pose
        // through the final viewport as the stage leaves the document.
        finish: element.id === 'inside' ? Math.max(top + 1, bottom - stageHeight)
          : following ? following.top + y : Math.max(top + 1, Math.min(maxScroll, bottom - innerHeight * .3)),
        start: Number(element.dataset.start), end: Number(element.dataset.end)
      };
    });
    update();
  }

  function resize() {
    const heldFrame = cache.get(`${sequence}-${displayedFrame}`);
    const next = portrait.matches ? 'portrait' : 'desktop';
    const orientationChanged = next !== sequence;
    if (orientationChanged) {
      sequence = next;
      cache.clear();
      unavailable.clear();
      root!.classList.remove('is-cinema-ready');
    }
    const dpr = Math.min(devicePixelRatio || 1, 1.5);
    const width = Math.max(1, Math.round(canvas!.clientWidth * dpr));
    const height = Math.max(1, Math.round(canvas!.clientHeight * dpr));
    // Mobile browser chrome can fire resize without changing this svh canvas.
    // Avoid clearing a perfectly usable frame on those events.
    if (canvas!.width !== width || canvas!.height !== height) {
      canvas!.width = width;
      canvas!.height = height;
      displayedFrame = -1;
      root!.classList.remove('is-cinema-ready');
    }
    if (orientationChanged) displayedFrame = -1;
    measure();
    if (paused && !orientationChanged && heldFrame) paintFrame(heldFrame);
    else if (paused) syncCaptions(displayedFrame);
    else paintBestFrame();
    if (pausedSeek) { paintBestFrame(); pumpLoads(); }
  }

  function pause() {
    paused = true;
    pausedSeek = false;
    cancelAnimationFrame(request);
    request = 0;
    previousTime = 0;
    syncButton();
  }

  toggles.forEach(toggle => toggle.addEventListener('click', () => {
    if (!paused) pause();
    else {
      paused = false;
      pausedSeek = false;
      syncButton();
      measure();
      progress = displayedFrame >= 0 ? displayedFrame / (frameCount - 1) : target;
      previousTime = 0;
      schedule();
    }
  }));
  seekButtons.forEach(button => button.addEventListener('click', () => {
    const sourceTime = Number(button.dataset.cinemaSeek);
    const inside = bounds.find(chapter => chapter.element.id === 'inside');
    if (!started || failed || !inside || !Number.isFinite(sourceTime)
      || sourceTime < insideStops[0][1] || sourceTime > insideStops.at(-1)![1]) return;
    const fraction = positionForSourceTime(sourceTime);
    const top = inside.top + fraction * (inside.finish - inside.top);
    if (paused) {
      // An explicit selection may scrub a paused scene. Await exactly that
      // pose, with no smoothing, prefetch or implicit playback restart.
      pausedSeek = true;
      target = progress = sourceTime / sourceEnd;
      showFrame(Math.round(progress * (frameCount - 1)));
    }
    window.scrollTo({top, behavior: paused || reduced.matches ? 'instant' : 'smooth'});
  }));
  reduced.addEventListener('change', () => { if (reduced.matches) pause(); });
  connection?.addEventListener('change', () => { if (connection.saveData) pause(); });
  window.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', resize, {passive: true});
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      cancelAnimationFrame(request); request = 0; previousTime = 0;
    } else { update(); pumpLoads(); }
  });
  const layout = new ResizeObserver(measure);
  layout.observe(root);
  chapters.forEach(chapter => layout.observe(chapter));
  const visibility = new IntersectionObserver(entries => {
    visible = entries[0]?.isIntersecting ?? false;
    if (visible) { update(); pumpLoads(); }
    else { cancelAnimationFrame(request); request = 0; previousTime = 0; }
  });
  visibility.observe(canvas);
  window.addEventListener('pageshow', event => { if (event.persisted) resize(); });
  window.addEventListener('pagehide', event => {
    cancelAnimationFrame(request); request = 0; previousTime = 0;
    if (!event.persisted) {
      disposed = true;
      layout.disconnect(); visibility.disconnect(); cache.clear(); pending.clear();
    }
  });
  syncButton();
  resize();
}
