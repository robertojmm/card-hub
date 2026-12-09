import { Profiler, type ReactNode, useEffect, useRef, useState } from 'react';

import { debugOverlaySetting } from '../settings';
import { PerformanceMonitor, type PerformanceStats } from './performance-monitor';

const REFRESH_MS = 500;
const IS_PROFILED = import.meta.env.DEV;

/** When the player asks for it in the options: how fast what it wraps runs, over the page. */
export function PerformanceOverlay({ id, children }: { id: string; children: ReactNode }) {
  const isEnabled = debugOverlaySetting.use();
  const monitor = useRef<PerformanceMonitor>(null);
  const [stats, setStats] = useState<PerformanceStats>();

  useEffect(() => {
    if (!isEnabled) {
      return;
    }

    const current = new PerformanceMonitor();
    monitor.current = current;
    current.start();
    const interval = setInterval(() => setStats(current.stats()), REFRESH_MS);

    return () => {
      clearInterval(interval);
      current.stop();
      monitor.current = null;
      setStats(undefined);
    };
  }, [isEnabled]);

  if (!isEnabled) {
    return children;
  }

  return (
    <>
      <Profiler
        id={id}
        onRender={(_id, _phase, duration) => monitor.current?.recordRender(duration)}
      >
        {children}
      </Profiler>
      {stats && <Stats stats={stats} />}
    </>
  );
}

function Stats({ stats }: { stats: PerformanceStats }) {
  const fpsColor =
    stats.fps >= 55 ? 'text-green-300' : stats.fps >= 30 ? 'text-yellow-300' : 'text-red-300';
  const rows: [string, string][] = [
    ['frame', `${stats.averageFrameMs.toFixed(1)} ms · worst ${stats.worstFrameMs.toFixed(0)} ms`],
    ['long tasks 10s', `${stats.longTasks} · longest ${stats.longestTaskMs.toFixed(0)} ms`],
    [
      'renders/s',
      IS_PROFILED
        ? `${stats.renders} · ${stats.averageRenderMs.toFixed(1)} ms each`
        : 'dev builds only',
    ],
    [
      'last request',
      stats.lastRequest
        ? `${stats.lastRequest.durationMs.toFixed(0)} ms ${stats.lastRequest.name.replace('/api/v1/', '')}`
        : '—',
    ],
  ];

  if (stats.heapMb !== undefined) {
    rows.push(['heap', `${stats.heapMb.toFixed(1)} MB`]);
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed bottom-2 left-2 z-50 rounded-lg bg-black/75 px-3 py-2 font-mono text-[11px] text-white leading-relaxed"
    >
      <div className={`font-bold text-sm ${fpsColor}`}>{stats.fps} FPS</div>
      {rows.map(([label, value]) => (
        <div key={label}>
          <span className="text-white/60">{label}</span> {value}
        </div>
      ))}
    </div>
  );
}
