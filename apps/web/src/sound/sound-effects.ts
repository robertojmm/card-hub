import { soundSetting } from '../settings';

/*
 * Sounds made on the spot with the Web Audio API, rather than recorded: nothing to download, and
 * no licence to credit. A card is a short burst of noise through a filter; chimes are soft tones.
 */

export type SoundEffect = 'place' | 'deal' | 'flip' | 'foundation' | 'refuse' | 'shuffle' | 'win';

const VOLUME = 0.5;
const NOTES = {
  C4: 261.63,
  E4: 329.63,
  F4: 349.23,
  G4: 392,
  A4: 440,
  B4: 493.88,
  C5: 523.25,
  D5: 587.33,
  E5: 659.25,
  F5: 698.46,
  G5: 783.99,
  A5: 880,
  B5: 987.77,
  C6: 1046.5,
  E6: 1318.51,
  G6: 1567.98,
  C7: 2093,
};

type Note = keyof typeof NOTES;

/** In seconds: the whole fanfare lasts about as long as the cards take to leap away. */
const BEAT = 0.16;
/** Each note with the beat it starts on and how many it lasts. */
const FANFARE: { volume: number; notes: [Note, number, number][] }[] = [
  {
    // The tune, climbing up to the last note.
    volume: 0.16,
    notes: [
      ['G4', 0, 1.5],
      ['C5', 1, 1.5],
      ['E5', 2, 1.5],
      ['G5', 3, 4],
      ['E5', 6, 1.5],
      ['F5', 7, 1.5],
      ['A5', 8, 4],
      ['G5', 11, 1.5],
      ['A5', 12, 1.5],
      ['B5', 13, 1.5],
      ['C6', 14, 9],
    ],
  },
  {
    // The chords under it.
    volume: 0.07,
    notes: [
      ['C4', 3, 5],
      ['E4', 3, 5],
      ['G4', 3, 5],
      ['F4', 8, 4],
      ['A4', 8, 4],
      ['C5', 8, 4],
      ['G4', 11, 4],
      ['B4', 11, 4],
      ['D5', 11, 4],
      ['C4', 14, 9],
      ['G4', 14, 9],
      ['E5', 14, 9],
    ],
  },
  {
    // A sparkle to end with.
    volume: 0.05,
    notes: [
      ['E6', 15, 3],
      ['G6', 16, 3],
      ['C7', 17, 5],
    ],
  },
];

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
      for (const { volume, notes } of FANFARE) {
        for (const [note, start, beats] of notes) {
          tone(audio, now + start * BEAT, NOTES[note], beats * BEAT, volume);
        }
      }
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
