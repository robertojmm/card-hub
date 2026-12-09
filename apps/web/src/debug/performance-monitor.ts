/** Numbers about how fast the page runs, over the last second unless said otherwise. */
export interface PerformanceStats {
  fps: number;
  averageFrameMs: number;
  worstFrameMs: number;
  /** Over the last ten seconds: tasks that blocked the page for more than 50 ms. */
  longTasks: number;
  longestTaskMs: number;
  renders: number;
  averageRenderMs: number;
  lastRequest?: { name: string; durationMs: number };
  heapMb?: number;
}

const SECOND = 1000;
const LONG_TASK_WINDOW = 10 * SECOND;

/** Measures frames, long tasks, renders and requests until stopped. */
export class PerformanceMonitor {
  private frames: number[] = [];
  private longTasks: { at: number; duration: number }[] = [];
  private renders: { at: number; duration: number }[] = [];
  private lastRequest: PerformanceStats['lastRequest'];
  private frameRequest = 0;
  private readonly observers: PerformanceObserver[] = [];

  start(): void {
    let previous = performance.now();
    const onFrame = (now: number) => {
      this.frames.push(now - previous);
      this.frames = this.frames.slice(-240);
      previous = now;
      this.frameRequest = requestAnimationFrame(onFrame);
    };
    this.frameRequest = requestAnimationFrame(onFrame);

    this.observe('longtask', entry => {
      this.longTasks.push({ at: entry.startTime, duration: entry.duration });
    });
    this.observe('resource', entry => {
      if (entry.name.includes('/api/')) {
        this.lastRequest = { name: new URL(entry.name).pathname, durationMs: entry.duration };
      }
    });
  }

  stop(): void {
    cancelAnimationFrame(this.frameRequest);
    for (const observer of this.observers) {
      observer.disconnect();
    }
  }

  /** For React's Profiler, which only measures in development builds. */
  recordRender(durationMs: number): void {
    this.renders.push({ at: performance.now(), duration: durationMs });
  }

  stats(now = performance.now()): PerformanceStats {
    const frames = lastSecondOf(this.frames);
    this.longTasks = this.longTasks.filter(task => task.at > now - LONG_TASK_WINDOW);
    this.renders = this.renders.filter(render => render.at > now - SECOND);
    const memory = (performance as Performance & { memory?: { usedJSHeapSize: number } }).memory;

    return {
      fps: frames.length,
      averageFrameMs: average(frames),
      worstFrameMs: Math.max(0, ...frames),
      longTasks: this.longTasks.length,
      longestTaskMs: Math.max(0, ...this.longTasks.map(task => task.duration)),
      renders: this.renders.length,
      averageRenderMs: average(this.renders.map(render => render.duration)),
      lastRequest: this.lastRequest,
      heapMb: memory && memory.usedJSHeapSize / 1024 / 1024,
    };
  }

  private observe(type: string, onEntry: (entry: PerformanceEntry) => void): void {
    // Not every browser knows every type: long tasks, for instance, are Chromium's.
    if (!PerformanceObserver.supportedEntryTypes?.includes(type)) {
      return;
    }

    const observer = new PerformanceObserver(list => list.getEntries().forEach(onEntry));
    observer.observe({ type, buffered: false });
    this.observers.push(observer);
  }
}

/** The frames that fit in the last second, counting back from the latest. */
export function lastSecondOf(frameDurations: number[]): number[] {
  const frames: number[] = [];
  let total = 0;

  for (let index = frameDurations.length - 1; index >= 0; index--) {
    total += frameDurations[index];

    // A little leeway, for sixty frames of 16.67 ms to fit in a second.
    if (total > SECOND + 0.01) {
      break;
    }

    frames.push(frameDurations[index]);
  }

  return frames;
}

function average(values: number[]): number {
  return values.length === 0 ? 0 : values.reduce((sum, value) => sum + value, 0) / values.length;
}
