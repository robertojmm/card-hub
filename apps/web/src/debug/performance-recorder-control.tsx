import { useEffect, useState, useSyncExternalStore } from 'react';

import { performanceRecorderSetting } from '../settings';
import { type PerformanceRecording, performanceRecorder } from './performance-recorder';

const subscribe = (listener: () => void) => performanceRecorder.subscribe(listener);
const isRecording = () => performanceRecorder.isRecording;

/**
 * When the player asks for it in the options: a button to record how fast the game runs, and
 * then to download the recording or copy its summary. Only for debugging, so not translated.
 */
export function PerformanceRecorderControl() {
  const isEnabled = performanceRecorderSetting.use();
  const recording = useSyncExternalStore(subscribe, isRecording);
  const [result, setResult] = useState<PerformanceRecording>();

  // Leaving the page stops the recording, which would otherwise go on unseen.
  useEffect(
    () => () => {
      if (performanceRecorder.isRecording) {
        performanceRecorder.stop();
      }
    },
    [],
  );

  if (!isEnabled) {
    return null;
  }

  const toggle = () => {
    if (recording) {
      setResult(performanceRecorder.stop());
    } else {
      setResult(undefined);
      performanceRecorder.start();
    }
  };

  return (
    <div className="fixed top-16 left-2 z-50 flex flex-col items-start gap-2 font-mono text-white text-xs">
      <button
        type="button"
        className="flex cursor-pointer items-center gap-2 rounded-full bg-black/75 px-3 py-1.5 hover:bg-black"
        onClick={toggle}
      >
        {/* Not blinking: it would show up among the animations recorded. */}
        <span
          aria-hidden="true"
          className={`size-2.5 rounded-full ${recording ? 'bg-red-500' : 'bg-white/60'}`}
        />
        {recording ? <Elapsed /> : 'Record performance'}
      </button>
      {result && <Result recording={result} onClose={() => setResult(undefined)} />}
    </div>
  );
}

function Elapsed() {
  const [startedAt] = useState(() => Date.now());
  const [now, setNow] = useState(startedAt);

  useEffect(() => {
    const interval = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(interval);
  }, []);

  const seconds = Math.floor((now - startedAt) / 1000);

  return (
    <span>
      Stop · {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
    </span>
  );
}

function Result({ recording, onClose }: { recording: PerformanceRecording; onClose: () => void }) {
  const [copied, setCopied] = useState(false);
  const { summary } = recording;
  const rows: [string, string][] = [
    ['length', `${summary.seconds} s · ${summary.frames} frames`],
    ['fps', `${summary.averageFps} average · ${summary.worstSecondFps} worst second`],
    [
      'frame ms',
      `p50 ${summary.frameMs.p50} · p95 ${summary.frameMs.p95} · p99 ${summary.frameMs.p99} · worst ${summary.frameMs.worst}`,
    ],
    ['slow frames', `${summary.framesOver33Ms} over 33 ms · ${summary.framesOver50Ms} over 50 ms`],
    ['long frames', String(recording.longFrames.length)],
  ];

  const download = () => {
    const blob = new Blob([JSON.stringify(recording)], { type: 'application/json' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `card-hub-performance-${new Date().toISOString().replace(/[:.]/g, '-')}.json`;
    link.click();
    URL.revokeObjectURL(link.href);
  };

  // Everything but the duration of each frame, which is too long to paste.
  const copy = async () => {
    const { frames: _, ...rest } = recording;
    await navigator.clipboard.writeText(JSON.stringify(rest, null, 1));
    setCopied(true);
  };

  return (
    <div className="flex max-w-[calc(100vw-1rem)] flex-col gap-2 rounded-lg bg-black/85 p-3 leading-relaxed">
      {rows.map(([label, value]) => (
        <div key={label}>
          <span className="text-white/60">{label}</span> {value}
        </div>
      ))}
      <div className="flex flex-wrap gap-2 pt-1">
        <button
          type="button"
          className="cursor-pointer rounded bg-white/15 px-2 py-1 hover:bg-white/25"
          onClick={download}
        >
          Download JSON
        </button>
        <button
          type="button"
          className="cursor-pointer rounded bg-white/15 px-2 py-1 hover:bg-white/25"
          onClick={copy}
        >
          {copied ? 'Copied' : 'Copy without frames'}
        </button>
        <button
          type="button"
          className="cursor-pointer rounded px-2 py-1 text-white/70 hover:text-white"
          onClick={onClose}
        >
          Close
        </button>
      </div>
    </div>
  );
}
