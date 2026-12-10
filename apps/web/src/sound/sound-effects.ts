import { soundSetting } from '../settings';

/*
 * Sounds made on the spot with the Web Audio API, rather than recorded: nothing to download, and
 * no licence to credit. A card is a short burst of noise through a filter; chimes are soft tones.
 */

export type SoundEffect = 'place' | 'deal' | 'flip' | 'foundation' | 'refuse' | 'shuffle' | 'win';

const VOLUME = 0.5;
const NOTES = { C5: 523.25, E5: 659.25, G5: 783.99, C6: 1046.5 };

let context: AudioContext | undefined;
let noise: AudioBuffer | undefined;

export function playSound(effect: SoundEffect): void {
  if (!soundSetting.get()) {
    return;
  }

  const audio = getContext();

  if (!audio) {
    return;
  }

  // Browsers keep audio suspended until the page is touched: every sound follows a touch.
  void audio.resume();
  const now = audio.currentTime;

  switch (effect) {
    case 'place':
      card(audio, now, { frequency: 1800, duration: 0.07 });
      break;
    case 'deal':
      // Soft, as it sounds once for each card dealt.
      card(audio, now, { frequency: 2200, duration: 0.035, volume: 0.35 });
      break;
    case 'flip':
      card(audio, now, { frequency: 3200, duration: 0.045, volume: 0.6 });
      break;
    case 'foundation':
      card(audio, now, { frequency: 1800, duration: 0.07 });
      tone(audio, now + 0.03, NOTES.E5, 0.25, 0.12);
      tone(audio, now + 0.09, NOTES.C6, 0.3, 0.08);
      break;
    case 'refuse':
      tone(audio, now, 150, 0.14, 0.35, 95);
      break;
    case 'shuffle':
      for (let index = 0; index < 6; index++) {
        card(audio, now + index * 0.035, { frequency: 2600, duration: 0.04, volume: 0.5 });
      }
      break;
    case 'win':
      [NOTES.C5, NOTES.E5, NOTES.G5, NOTES.C6].forEach((frequency, index) => {
        tone(audio, now + index * 0.12, frequency, index === 3 ? 0.6 : 0.2, 0.15);
      });
      break;
  }
}

function getContext(): AudioContext | undefined {
  if (!context && typeof AudioContext !== 'undefined') {
    context = new AudioContext();
  }

  return context;
}

/** A card landing: noise, filtered to the given pitch, gone in a few hundredths of a second. */
function card(
  audio: AudioContext,
  start: number,
  { frequency, duration, volume = 1 }: { frequency: number; duration: number; volume?: number },
): void {
  const source = audio.createBufferSource();
  source.buffer = getNoise(audio);

  const filter = audio.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = 0.9;

  const gain = envelope(audio, start, duration, VOLUME * volume);

  source.connect(filter).connect(gain).connect(audio.destination);
  source.start(start);
  source.stop(start + duration);
}

/** A soft note, that may slide down to another pitch. */
function tone(
  audio: AudioContext,
  start: number,
  frequency: number,
  duration: number,
  volume: number,
  endFrequency = frequency,
): void {
  const oscillator = audio.createOscillator();
  oscillator.type = 'triangle';
  oscillator.frequency.setValueAtTime(frequency, start);
  oscillator.frequency.exponentialRampToValueAtTime(endFrequency, start + duration);

  oscillator.connect(envelope(audio, start, duration, VOLUME * volume)).connect(audio.destination);
  oscillator.start(start);
  oscillator.stop(start + duration);
}

/** Rises at once and fades out, so that sounds start and end without clicks. */
function envelope(audio: AudioContext, start: number, duration: number, peak: number): GainNode {
  const gain = audio.createGain();
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.004);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);

  return gain;
}

function getNoise(audio: AudioContext): AudioBuffer {
  if (!noise) {
    noise = audio.createBuffer(1, Math.ceil(audio.sampleRate * 0.1), audio.sampleRate);
    const samples = noise.getChannelData(0);

    for (let index = 0; index < samples.length; index++) {
      samples[index] = Math.random() * 2 - 1;
    }
  }

  return noise;
}
