const root = document.querySelector<HTMLElement>('[data-system-experience]');
const canvas = document.querySelector<HTMLCanvasElement>('[data-system-canvas]');
const chapterElements = Array.from(document.querySelectorAll<HTMLElement>('[data-cinema-chapter]'));

const frameCount = 96;
const portraitQuery = window.matchMedia('(max-width: 760px)');
const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));

const setStaticMode = () => {
  root?.classList.add('is-static');
  root?.classList.remove('is-enhanced');
  chapterElements.forEach((chapter) => {
    chapter.removeAttribute('aria-hidden');
    chapter.removeAttribute('inert');
    const inner = chapter.querySelector<HTMLElement>('.cinema-chapter__inner');
    inner?.style.removeProperty('--chapter-opacity');
    inner?.style.removeProperty('--chapter-shift');
  });
};

if (!root || !canvas) {
  setStaticMode();
} else {
  const context = canvas.getContext('2d', {alpha: false});
  if (!context) {
    setStaticMode();
  } else {
    let targetProgress = 0;
    let renderedProgress = -1;
    let frameRequested = false;
    let rootVisible = true;
    let disposed = false;
    let currentFrame = -1;
    let currentSequence = portraitQuery.matches ? 'portrait' : 'desktop';
    let warmingFrames = false;
    let activeChapter = '';
    let chapterBounds: Array<{element: HTMLElement; top: number; end: number}> = [];
    const chapterLinks = Array.from(document.querySelectorAll<HTMLAnchorElement>('[data-chapter-link]'));
    const images = new Map<string, HTMLImageElement>();
    const loading = new Map<string, Promise<HTMLImageElement>>();

    const frameUrl = (sequence: string, frame: number) =>
      `/motion/laptop-${sequence}/element-${String(frame).padStart(3, '0')}.jpeg`;

    const loadFrame = (sequence: string, frame: number) => {
      const key = `${sequence}-${frame}`;
      const cached = images.get(key);
      if (cached) {
        images.delete(key);
        images.set(key, cached);
        return Promise.resolve(cached);
      }
      const pending = loading.get(key);
      if (pending) return pending;

      const promise = new Promise<HTMLImageElement>((resolve, reject) => {
        const image = new Image();
        image.decoding = 'async';
        image.onload = () => {
          if (!disposed && sequence === currentSequence) {
            images.set(key, image);
            const limit = portraitQuery.matches ? 16 : 24;
            while (images.size > limit) {
              const oldest = images.keys().next().value;
              if (oldest) images.delete(oldest);
            }
          }
          loading.delete(key);
          resolve(image);
        };
        image.onerror = () => {
          loading.delete(key);
          reject(new Error(`Unable to load cinematic frame ${frame}.`));
        };
        image.src = frameUrl(sequence, frame);
      });
      loading.set(key, promise);
      return promise;
    };

    const drawImageCover = (image: HTMLImageElement) => {
      const width = canvas.width;
      const height = canvas.height;
      const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
      const sourceWidth = width / scale;
      const sourceHeight = height / scale;
      const sourceX = (image.naturalWidth - sourceWidth) / 2;
      const sourceY = (image.naturalHeight - sourceHeight) / 2;
      context.fillStyle = '#030303';
      context.fillRect(0, 0, width, height);
      context.drawImage(image, sourceX, sourceY, sourceWidth, sourceHeight, 0, 0, width, height);
    };

    const requestFrame = () => {
      if (frameRequested || disposed || !rootVisible || document.hidden) return;
      frameRequested = true;
      window.requestAnimationFrame(renderFrame);
    };

    const drawFrame = async (progress: number) => {
      const frame = Math.round(clamp(progress) * (frameCount - 1));
      if (frame === currentFrame) return;
      currentFrame = frame;
      void warmNearbyFrames();
      const sequenceAtRequest = currentSequence;
      try {
        const image = await loadFrame(sequenceAtRequest, frame);
        if (disposed || sequenceAtRequest !== currentSequence || frame !== currentFrame) return;
        drawImageCover(image);
        if (!root.classList.contains('is-ready')) root.classList.add('is-ready');
      } catch (error) {
        console.warn('Rendered system study unavailable; using the static product study.', error);
        setStaticMode();
      }
    };

    function renderFrame() {
      frameRequested = false;
      if (disposed || !rootVisible || document.hidden) return;
      if (renderedProgress < 0) renderedProgress = targetProgress;
      const difference = targetProgress - renderedProgress;
      renderedProgress = Math.abs(difference) < 0.00015
        ? targetProgress
        : renderedProgress + difference * (portraitQuery.matches ? 0.24 : 0.18);
      void drawFrame(renderedProgress);
      if (Math.abs(targetProgress - renderedProgress) > 0.00015) requestFrame();
    }

    const updateProgress = () => {
      const y = window.scrollY;
      const chapter = [...chapterBounds].reverse().find((entry) => y >= entry.top) ?? chapterBounds[0];
      if (chapter) {
        const start = Number(chapter.element.dataset.start);
        const end = Number(chapter.element.dataset.end);
        const localProgress = clamp((y - chapter.top) / Math.max(1, chapter.end - chapter.top));
        targetProgress = start + (end - start) * localProgress;
      }
      const active = [...chapterBounds].reverse().find((entry) => y + window.innerHeight * 0.25 >= entry.top);
      const nextChapter = active?.element.id ?? 'arrival';
      if (activeChapter !== nextChapter) {
        activeChapter = nextChapter;
        root.dataset.currentChapter = nextChapter;
        chapterLinks.forEach((link) => {
          if (link.dataset.chapterLink === nextChapter) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      }
      requestFrame();
    };

    const measureChapters = () => {
      const tops = chapterElements.map((element) => element.getBoundingClientRect().top + window.scrollY);
      const lastChapter = chapterElements.at(-1) ?? root;
      const finish = lastChapter.getBoundingClientRect().bottom + window.scrollY - window.innerHeight * .3;
      chapterBounds = chapterElements.map((element, index) => ({
        element,
        top: tops[index] ?? 0,
        end: tops[index + 1] ?? Math.max((tops[index] ?? 0) + 1, finish)
      }));
      updateProgress();
    };

    const resize = () => {
      const nextSequence = portraitQuery.matches ? 'portrait' : 'desktop';
      if (nextSequence !== currentSequence) {
        currentSequence = nextSequence;
        images.clear();
      }
      currentFrame = -1;
      const pixelRatio = Math.min(window.devicePixelRatio || 1, portraitQuery.matches ? 1.35 : 1.7);
      canvas.width = Math.max(1, Math.round(canvas.clientWidth * pixelRatio));
      canvas.height = Math.max(1, Math.round(canvas.clientHeight * pixelRatio));
      measureChapters();
    };

    async function warmNearbyFrames() {
      if (warmingFrames || disposed || document.hidden) return;
      warmingFrames = true;
      try {
        // Re-evaluate the window after every pair; a distant navigation jump must
        // not queue the whole sequence or keep both screen orientations alive.
        const attempted = new Set<string>();
        while (!disposed && !document.hidden) {
          const sequence = currentSequence;
          const frame = Math.max(0, currentFrame);
          const neighbors = [1, -1, 2, -2, 3, -3, 4, -4]
            .map((offset) => frame + offset)
            .filter((value) => value >= 0 && value < frameCount)
            .filter((value) => !images.has(`${sequence}-${value}`) && !attempted.has(`${sequence}-${value}`))
            .slice(0, 2);
          if (!neighbors.length) break;
          neighbors.forEach((value) => attempted.add(`${sequence}-${value}`));
          await Promise.allSettled(neighbors.map((value) => loadFrame(sequence, value)));
        }
      } finally {
        warmingFrames = false;
      }
    }

    const visibilityObserver = new IntersectionObserver((entries) => {
      rootVisible = Boolean(entries[0]?.isIntersecting);
      if (rootVisible) updateProgress();
    }, {rootMargin: '120px 0px'});

    root.classList.add('is-enhanced');
    visibilityObserver.observe(root);
    const layoutObserver = new ResizeObserver(measureChapters);
    chapterElements.forEach((chapter) => layoutObserver.observe(chapter));
    window.addEventListener('scroll', updateProgress, {passive: true});
    window.addEventListener('resize', resize, {passive: true});
    document.addEventListener('visibilitychange', requestFrame);
    resize();
    updateProgress();
    void loadFrame(currentSequence, 0).then((image) => {
      if (!disposed && currentFrame <= 0) {
        drawImageCover(image);
        root.classList.add('is-ready');
      }
    }).catch(() => setStaticMode());

    window.addEventListener('pageshow', (event) => {
      if (event.persisted) { currentFrame = -1; resize(); }
    });
    window.addEventListener('pagehide', (event) => {
      if (event.persisted) return;
      disposed = true;
      visibilityObserver.disconnect();
      layoutObserver.disconnect();
      images.clear();
      loading.clear();
    });
  }
}
