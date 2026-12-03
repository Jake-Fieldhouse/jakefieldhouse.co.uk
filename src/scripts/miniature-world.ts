import { worldPoses, worldInspectionPoses, type WorldPose, type WorldBeat, type WorldZone } from '../data/world';
import { worldRevision } from '../data/world-assets';

const stage = document.querySelector<HTMLElement>('[data-world-stage]');
const canvas = stage?.querySelector<HTMLCanvasElement>('[data-world-canvas]');
const tour = document.querySelector<HTMLElement>('[data-world-tour]');
if (stage && canvas && tour) initialiseWorld(stage, canvas, tour);

function initialiseWorld(stage: HTMLElement, canvas: HTMLCanvasElement, tour: HTMLElement) {
  tour.dataset.worldEnhanced = 'true';
  const chapters = Array.from(tour.querySelectorAll<HTMLElement>('[data-world-beat]'));
  const inspections = Array.from(tour.querySelectorAll<HTMLDetailsElement>('[data-world-inspection]'));
  const motionButton = stage.querySelector<HTMLButtonElement>('[data-world-motion]')!;
  const motionLabel = motionButton.querySelector<HTMLElement>('[data-world-motion-label]')!;
  const status = stage.querySelector<HTMLElement>('[data-world-status]')!;
  const hint = stage.querySelector<HTMLElement>('[data-world-hint]');
  const hotspotContainer = stage.querySelector<HTMLElement>('[data-world-hotspots]')!;
  const hotspots = Array.from(hotspotContainer.querySelectorAll<HTMLAnchorElement>('[data-world-open]'));
  const poster = stage.querySelector<HTMLImageElement>('[data-world-poster] img')!;
  const posterSource = stage.querySelector<HTMLSourceElement>('[data-world-poster] source')!;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const connection = (navigator as Navigator & {connection?: {saveData?: boolean}}).connection;
  let enabled = !connection?.saveData;
  let motionAllowed = !reduced.matches;
  let paused = false, loading = false, failed = false, visible = true, scrollFrame = 0;
  let active: WorldBeat = 'arrival';
  let inspected: WorldZone | null = null;
  let origin: HTMLElement | null = null;
  let returningFocus: HTMLElement | null = null;
  let engine: Awaited<ReturnType<typeof import('./world-renderer').createWorldRenderer>> | null = null;
  let measured: Array<{id: WorldBeat; top: number; bottom: number}> = [];
  let currentPose: WorldPose = worldPoses.arrival;
  let posterBeat: WorldBeat | null = null;

  function updateMotion() {
    motionButton.hidden = failed;
    const label = loading ? 'Loading world…' : !enabled ? 'Load 3D studio' : !motionAllowed ? 'Play motion' : paused ? 'Resume motion' : 'Pause motion';
    motionLabel.textContent = label; motionButton.setAttribute('aria-label', label);
    motionButton.disabled = loading;
    stage.setAttribute('aria-busy', String(loading));
    if (hint) hint.textContent = engine && enabled && !failed ? 'Scroll to explore. Select + for a closer look.' : 'Scroll through the studio.';
    stage.dataset.motion = !enabled || !motionAllowed || paused ? 'paused' : 'playing';
    engine?.setFrozen(paused || !motionAllowed || !enabled);
  }
  function setPoster(beat: WorldBeat) {
    if (posterBeat === beat) return;
    posterBeat = beat;
    poster.src = `/world/${beat === 'arrival' ? 'overview' : beat}.webp?v=${worldRevision}`;
    posterSource.srcset = `/world/${beat === 'arrival' ? 'portrait' : beat}.webp?v=${worldRevision}`;
  }
  function measure() {
    measured = chapters.map(chapter => {
      const rect = chapter.getBoundingClientRect();
      return { id: chapter.dataset.worldBeat as WorldBeat, top: rect.top + window.scrollY, bottom: rect.bottom + window.scrollY };
    });
    updateScroll();
  }
  function interpolate(a: WorldPose, b: WorldPose, t: number): WorldPose {
    const mix = (x: number, y: number) => x + (y-x)*t;
    return {
      position: a.position.map((v,i) => mix(v,b.position[i])) as WorldPose['position'],
      target: a.target.map((v,i) => mix(v,b.target[i])) as WorldPose['target'],
      fov: mix(a.fov,b.fov),
      portraitDistance: mix(a.portraitDistance??1,b.portraitDistance??1)
    };
  }
  function updateScroll() {
    scrollFrame = 0;
    const y = window.scrollY;
    const current = [...measured].reverse().find(chapter => chapter.top <= y + window.innerHeight * .3) ?? measured[0];
    if (!current) return;
    active = current.id; stage.dataset.worldBeat = active;
    const inspectedChapter = inspected && measured.find(chapter => chapter.id === inspected);
    if (inspectedChapter && (y + innerHeight*.45 < inspectedChapter.top || y > inspectedChapter.bottom - innerHeight*.25)) closeInspection(false, false);
    setPoster(inspected ?? active);
    const previousPose = currentPose;
    if (inspected) currentPose = worldInspectionPoses[inspected];
    else if (!motionAllowed) currentPose = worldPoses[active];
    else {
      const rightIndex = measured.findIndex(chapter => chapter.top > y + 80);
      if (rightIndex < 0) currentPose = worldPoses.systems;
      else if (rightIndex === 0) currentPose = worldPoses.arrival;
      else {
        const left = measured[rightIndex-1], right = measured[rightIndex];
        const t = Math.min(1, Math.max(0, (y+80-left.top)/(right.top-left.top)));
        const eased = t*t*(3-2*t);
        currentPose = interpolate(worldPoses[left.id], worldPoses[right.id], eased);
      }
    }
    if (!paused && enabled && (motionAllowed || currentPose !== previousPose)) engine?.setPose(currentPose, !motionAllowed);
    for (const hotspot of hotspots) {
      const show = active === 'arrival' || hotspot.dataset.worldOpen === active;
      hotspot.dataset.available = String(show && !inspected);
      hotspot.hidden = !show || Boolean(inspected) || hotspot.dataset.inView !== 'true';
    }
  }
  const scheduleScroll = () => { if (!scrollFrame) scrollFrame = requestAnimationFrame(updateScroll); };

  function openInspection(zone: WorldZone, trigger: HTMLElement | null, record = true, scroll = false) {
    const details = inspections.find(item => item.dataset.worldInspection === zone);
    if (!details) return;
    const beforeY = window.scrollY;
    const previousUrl = location.href;
    if (record && location.hash !== `#${zone}-inspection`) {
      history.replaceState({...history.state, worldReturnScrollY:beforeY}, '', location.href);
      history.pushState({worldInspection:zone, worldPreviousUrl:previousUrl}, '', `#${zone}-inspection`);
    }
    inspected = zone; origin = trigger;
    inspections.forEach(item => { item.open = item === details; });
    stage.dataset.inspection = zone;
    if (scroll) {
      const panelTop = details.getBoundingClientRect().top + window.scrollY;
      const headerHeight = document.querySelector('[data-site-nav]')?.getBoundingClientRect().height ?? 80;
      const sceneHeight = stage.querySelector('[data-world-viewport]')?.getBoundingClientRect().height ?? 0;
      const clearance = innerWidth <= 760 ? headerHeight + sceneHeight + 16 : headerHeight + 32;
      window.scrollTo({top: panelTop-clearance, behavior:'instant'});
      details.querySelector<HTMLElement>('summary')?.focus({preventScroll:true});
    }
    setPoster(zone); currentPose = worldInspectionPoses[zone];
    engine?.setPose(currentPose, paused || !motionAllowed || !enabled);
    measure();
  }
  function closeInspection(restoreFocus = true, useBack = true) {
    if (!inspected) return;
    inspected = null; delete stage.dataset.inspection;
    inspections.forEach(details => { details.open = false; });
    if (restoreFocus) returningFocus = origin;
    if (history.state?.worldInspection) {
      if (useBack) history.back();
      else history.replaceState(null, '', history.state.worldPreviousUrl || '#arrival');
    } else if (location.hash.endsWith('-inspection')) history.replaceState(null, '', `#${active}`);
    origin = null; measure();
    if (!useBack || !history.state?.worldInspection) restoreInspectionFocus();
  }
  function restoreInspectionFocus() {
    const target = returningFocus;
    if (!target) return;
    returningFocus = null;
    requestAnimationFrame(() => requestAnimationFrame(() => {
      if (target.getClientRects().length) target.focus({preventScroll:true});
      else inspections.find(item => item.dataset.worldInspection === target.dataset.worldOpen)
        ?.querySelector<HTMLElement>('summary')?.focus({preventScroll:true});
    }));
  }
  inspections.forEach(details => {
    const summary = details.querySelector<HTMLElement>('summary')!;
    summary.addEventListener('click', event => {
      event.preventDefault();
      if (details.open) closeInspection();
      else openInspection(details.dataset.worldInspection as WorldZone, summary, true, true);
    });
  });
  tour.addEventListener('click', event => {
    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = event.target instanceof Element ? event.target.closest<HTMLElement>('[data-world-open]') : null;
    if (!link) return;
    event.preventDefault();
    openInspection(link.dataset.worldOpen as WorldZone, link, true, true);
  }, true);
  hotspots.forEach(hotspot => {
    const highlight = () => engine?.setHighlight(hotspot.dataset.worldOpen as WorldZone);
    const clear = () => engine?.setHighlight(null);
    hotspot.addEventListener('pointerenter', highlight);
    hotspot.addEventListener('pointerleave', clear);
    hotspot.addEventListener('focus', highlight);
    hotspot.addEventListener('blur', clear);
  });
  document.addEventListener('keydown', event => { if (event.key === 'Escape' && inspected) closeInspection(); });
  function syncHistory() {
    const match = inspections.find(details => `#${details.id}` === location.hash);
    if (match) openInspection(match.dataset.worldInspection as WorldZone, match.querySelector('summary'), false, true);
    else if (inspected) {
      inspected = null; delete stage.dataset.inspection;
      inspections.forEach(details => { details.open = false; }); measure();
    }
    restoreInspectionFocus();
  }
  window.addEventListener('popstate', syncHistory); window.addEventListener('hashchange', syncHistory);

  async function load() {
    if (!enabled || engine || loading || failed) return;
    loading = true; stage.dataset.worldState = 'loading';
    status.textContent = 'Loading the interactive studio. The stories and contact links are ready below.';
    updateMotion();
    try {
      const { createWorldRenderer } = await import('./world-renderer');
      engine = await createWorldRenderer(canvas, {
        pose: currentPose,
        onProjection(points) {
          for (const point of points) {
            const hotspot = hotspots.find(item => item.dataset.worldOpen === point.id)!;
            const available = hotspot.dataset.available === 'true';
            hotspot.dataset.inView = String(point.visible);
            hotspot.hidden = !point.visible || !available;
            hotspot.style.left = `${point.x}px`; hotspot.style.top = `${point.y}px`;
          }
        },
        canSelect(zone) { return !inspected && (active === 'arrival' || active === zone); },
        onSelect(zone) { openInspection(zone, hotspots.find(item => item.dataset.worldOpen === zone) ?? null, true, true); },
        onFailure() { failed = true; stage.dataset.worldState = 'static'; hotspotContainer.hidden = true; status.textContent = 'Showing the still view. All stories and contact links are available below.'; updateMotion(); }
      });
      stage.dataset.worldState = enabled ? 'ready' : 'static';
      hotspotContainer.hidden = !enabled;
      engine.setFrozen(paused || !motionAllowed || !enabled); engine.setActive(visible && !document.hidden);
      engine.setPose(currentPose, true);
      status.textContent = 'Interactive studio ready.';
    } catch {
      failed = true; stage.dataset.worldState = 'static';
      status.textContent = 'The still view is available. All stories and contact links work below.';
      updateMotion();
    } finally { loading = false; updateMotion(); }
  }
  motionButton.addEventListener('click', () => {
    if (!enabled) { enabled = true; paused = false; stage.dataset.worldState = engine ? 'ready' : 'loading'; hotspotContainer.hidden = !engine; load(); }
    else if (!motionAllowed) { motionAllowed = true; paused = false; }
    else paused = !paused;
    updateMotion();
    if (!paused) { updateScroll(); engine?.setPose(currentPose, !motionAllowed); }
  });
  reduced.addEventListener('change', () => {
    motionAllowed = !reduced.matches;
    updateMotion();
    updateScroll();
    if (enabled && !motionAllowed) engine?.setPose(currentPose, true);
  });
  const visibility = new IntersectionObserver(entries => {
    visible = entries[0].isIntersecting;
    engine?.setActive(visible && !document.hidden);
    if (visible) load();
  }, {threshold:0});
  visibility.observe(tour);
  document.addEventListener('visibilitychange', () => engine?.setActive(visible && !document.hidden));
  window.addEventListener('scroll', scheduleScroll, {passive:true});
  window.addEventListener('resize', measure);
  document.addEventListener('toggle', measure, true);
  document.fonts.ready.then(measure);
  const sizeObserver = new ResizeObserver(measure); sizeObserver.observe(tour);
  window.addEventListener('pagehide', event => { if (!event.persisted) { engine?.dispose(); visibility.disconnect(); sizeObserver.disconnect(); cancelAnimationFrame(scrollFrame); } });
  measure(); syncHistory(); updateMotion();
}
