import { type RecordingSummary, summarize } from './recording-summary';

/** Frames slower than this are kept apart, along with what was going on. */
const SLOW_FRAME_MS = 33.4;
/** So that a long recording does not grow without end: about ten minutes at 60 FPS. */
const MAX_FRAMES = 36_000;
const MAX_EVENTS = 5_000;
/** What the player does, as told by the game: the rest of the events happen on their own. */
const PLAYER_EVENTS = ['action', 'drag'];

interface SlowFrame {
  /** Milliseconds since the recording started. */
  at: number;
  ms: number;
  /** The animations running right after it. */
  animations: string[];
  /** The last thing the player did before it. */
  lastEvent?: string;
}

interface RecordedEvent {
  at: number;
  type: string;
  detail?: string;
  ms?: number;
}

/** Frames that kept the page busy for long, as Chromium tells them apart, with their scripts. */
interface LongFrame {
  at: number;
  ms: number;
  blockingMs: number;
  /** From the start of rendering (style, layout and paint) to the end of the frame. */
  renderMs: number;
  scripts: { ms: number; invoker: string; source: string }[];
}

export interface PerformanceRecording {
  about: Record<string, string | number | boolean | undefined>;
  summary: RecordingSummary;
  slowFrames: SlowFrame[];
  longFrames: LongFrame[];
  events: RecordedEvent[];
  /** How long each frame took, in milliseconds, one after another. */
  frames: number[];
}

/** Writes down every frame and what happened in between, until stopped. */
class PerformanceRecorder {
  private startedAt = 0;
  private frames: number[] = [];
  private slowFrames: SlowFrame[] = [];
  private longFrames: LongFrame[] = [];
  private events: RecordedEvent[] = [];
  private frameRequest = 0;
  private observers: PerformanceObserver[] = [];
  private restoreAnimate?: () => void;
  private readonly listeners = new Set<() => void>();

  get isRecording(): boolean {
    return this.startedAt > 0;
  }

  start(): void {
    if (this.isRecording) {
      return;
    }

    this.startedAt = performance.now();
    this.frames = [];
    this.slowFrames = [];
    this.longFrames = [];
    this.events = [];
    this.watchFrames();
    this.watchAnimations();
    this.watchEntries();
    this.notify();
  }

  stop(): PerformanceRecording {
    cancelAnimationFrame(this.frameRequest);
    for (const observer of this.observers) {
      observer.disconnect();
    }
    this.observers = [];
    document.removeEventListener('animationstart', this.onCssAnimation, true);
    this.restoreAnimate?.();
    this.restoreAnimate = undefined;

    const recording: PerformanceRecording = {
      about: describeEnvironment(),
      summary: summarize(this.frames),
      slowFrames: this.slowFrames,
      longFrames: this.longFrames,
      events: this.events,
      frames: this.frames.map(round),
    };
    this.startedAt = 0;
    this.notify();

    return recording;
  }

  /**
   * Something worth knowing about, such as what the player did (`action` or `drag`). Nothing
   * unless recording.
   */
  record(type: string, detail?: string): void {
    if (this.isRecording && this.events.length < MAX_EVENTS) {
      this.events.push({ at: this.elapsed(), type, detail });
    }
  }

  subscribe(listener: () => void): () => void {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private watchFrames(): void {
    let previous = performance.now();
    const onFrame = (now: number) => {
      const duration = now - previous;
      previous = now;

      if (this.frames.length < MAX_FRAMES) {
        this.frames.push(duration);
      }
      if (duration > SLOW_FRAME_MS) {
        this.slowFrames.push({
          at: round(now - this.startedAt),
          ms: round(duration),
          animations: document.getAnimations().map(describeAnimation),
          lastEvent: describeEvent(
            this.events.findLast(event => PLAYER_EVENTS.includes(event.type)),
          ),
        });
      }

      this.frameRequest = requestAnimationFrame(onFrame);
    };
    this.frameRequest = requestAnimationFrame(onFrame);
  }

  /** CSS animations announce themselves; those started from scripts need listening in. */
  private watchAnimations(): void {
    document.addEventListener('animationstart', this.onCssAnimation, true);

    const animate = Element.prototype.animate;
    const record = (type: string, detail: string) => this.record(type, detail);
    Element.prototype.animate = function (this: Element, ...args: Parameters<Element['animate']>) {
      record('script-animation', describeElement(this));
      return animate.apply(this, args);
    };
    this.restoreAnimate = () => {
      Element.prototype.animate = animate;
    };
  }

  private readonly onCssAnimation = (event: AnimationEvent) => {
    this.record('css-animation', `${event.animationName} on ${describeElement(event.target)}`);
  };

  private watchEntries(): void {
    // Long animation frames tell which scripts and how much rendering; long tasks are a fallback.
    const hasLongFrames = this.observe('long-animation-frame', entry => {
      const frame = entry as PerformanceEntry & {
        blockingDuration: number;
        renderStart: number;
        scripts: {
          duration: number;
          invoker: string;
          sourceURL: string;
          sourceFunctionName: string;
        }[];
      };
      this.longFrames.push({
        at: round(frame.startTime - this.startedAt),
        ms: round(frame.duration),
        blockingMs: round(frame.blockingDuration),
        renderMs: round(
          frame.renderStart > 0 ? frame.startTime + frame.duration - frame.renderStart : 0,
        ),
        scripts: frame.scripts.map(script => ({
          ms: round(script.duration),
          invoker: script.invoker,
          source: `${script.sourceFunctionName || '?'} ${script.sourceURL.split('/').pop() ?? ''}`,
        })),
      });
    });
    if (!hasLongFrames) {
      this.observe('longtask', entry => {
        this.longFrames.push({
          at: round(entry.startTime - this.startedAt),
          ms: round(entry.duration),
          blockingMs: round(entry.duration - 50),
          renderMs: 0,
          scripts: [],
        });
      });
    }
    this.observe('resource', entry => {
      if (entry.name.includes('/api/')) {
        this.events.push({
          at: round(entry.startTime - this.startedAt),
          type: 'request',
          detail: new URL(entry.name).pathname.replace('/api/v1/', ''),
          ms: round(entry.duration),
        });
      }
    });
  }

  /** Whether the browser knows the type of entry. */
  private observe(type: string, onEntry: (entry: PerformanceEntry) => void): boolean {
    if (!PerformanceObserver.supportedEntryTypes?.includes(type)) {
      return false;
    }

    const observer = new PerformanceObserver(list => list.getEntries().forEach(onEntry));
    observer.observe({ type, buffered: false });
    this.observers.push(observer);
    return true;
  }

  private elapsed(): number {
    return round(performance.now() - this.startedAt);
  }

  private notify(): void {
    for (const listener of this.listeners) {
      listener();
    }
  }
}

export const performanceRecorder = new PerformanceRecorder();

function describeEnvironment(): PerformanceRecording['about'] {
  const navigatorInfo = navigator as Navigator & { deviceMemory?: number };

  return {
    version: __APP_VERSION__,
    page: location.pathname,
    recordedAt: new Date().toISOString(),
    userAgent: navigator.userAgent,
    viewport: `${innerWidth}x${innerHeight}`,
    devicePixelRatio,
    cores: navigator.hardwareConcurrency,
    memoryGb: navigatorInfo.deviceMemory,
    reducedMotion: matchMedia('(prefers-reduced-motion: reduce)').matches,
    deck: localStorage.getItem('cardDeck') ?? undefined,
    debugOverlay: localStorage.getItem('debugOverlay') === 'true',
    elements: document.getElementsByTagName('*').length,
  };
}

function describeAnimation(animation: Animation): string {
  const name = animation instanceof CSSAnimation ? animation.animationName : 'script';
  const target = (animation.effect as KeyframeEffect | null)?.target;

  return `${name} on ${describeElement(target)}`;
}

function describeElement(target: EventTarget | null | undefined): string {
  if (!(target instanceof HTMLElement)) {
    return '?';
  }

  const card = target.closest<HTMLElement>('[data-card-id]')?.dataset.cardId;
  if (card) {
    return `card ${card}`;
  }

  const drop = target.closest<HTMLElement>('[data-drop-id]')?.dataset.dropId;
  if (drop) {
    return drop;
  }

  return target.className.toString().split(' ')[0] || target.tagName.toLowerCase();
}

function describeEvent(event: RecordedEvent | undefined): string | undefined {
  return event && `${event.type}${event.detail ? ` ${event.detail}` : ''} at ${event.at}`;
}

function round(value: number): number {
  return Math.round(value * 10) / 10;
}
