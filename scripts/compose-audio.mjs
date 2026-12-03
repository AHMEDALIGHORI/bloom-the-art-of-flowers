import fs from 'fs';
import path from 'path';

const OUT_DIR = path.resolve('reel-output');
const CUES_PATH = path.join(OUT_DIR, 'reel-cues.json');
const WAV_PATH = path.join(OUT_DIR, 'bloom-soundtrack.wav');

const SR = 48000;

function writeWavStereo(filePath, left, right) {
  const numSamples = left.length;
  const buffer = Buffer.alloc(44 + numSamples * 4);
  buffer.write('RIFF', 0);
  buffer.writeUInt32LE(36 + numSamples * 4, 4);
  buffer.write('WAVE', 8);
  buffer.write('fmt ', 12);
  buffer.writeUInt32LE(16, 16);
  buffer.writeUInt16LE(1, 20); // PCM
  buffer.writeUInt16LE(2, 22); // stereo
  buffer.writeUInt32LE(SR, 24);
  buffer.writeUInt32LE(SR * 4, 28);
  buffer.writeUInt16LE(4, 32);
  buffer.writeUInt16LE(16, 34);
  buffer.write('data', 36);
  buffer.writeUInt32LE(numSamples * 4, 40);

  let off = 44;
  for (let i = 0; i < numSamples; i++) {
    const l = Math.max(-1, Math.min(1, left[i]));
    const r = Math.max(-1, Math.min(1, right[i]));
    buffer.writeInt16LE(Math.round(l * 32767), off);
    buffer.writeInt16LE(Math.round(r * 32767), off + 2);
    off += 4;
  }
  fs.writeFileSync(filePath, buffer);
}

// MIDI note -> Hz
const midiToHz = (m) => 440 * Math.pow(2, (m - 69) / 12);

// Add lush warm Rhodes / harp pad note
function addPadNote(left, right, startSec, durSec, midi, amp = 0.08, pan = 0) {
  const s0 = Math.max(0, Math.floor(startSec * SR));
  const len = Math.floor(durSec * SR);
  const hz = midiToHz(midi);
  const gainL = amp * Math.cos(((pan + 1) * Math.PI) / 4);
  const gainR = amp * Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = 0; i < len && s0 + i < left.length; i++) {
    const t = i / SR;
    const attack = Math.min(1, t / 0.35);
    const release = Math.min(1, (durSec - t) / 0.85);
    const env = attack * release * Math.exp(-t * 0.22);
    const vibrato = Math.sin(2 * Math.PI * 4.2 * t) * 0.0025;
    const w = 2 * Math.PI * hz * (1 + vibrato) * t;
    const sample =
      (Math.sin(w) * 0.68 + Math.sin(w * 2) * 0.22 + Math.sin(w * 3) * 0.07) * env;
    left[s0 + i] += sample * gainL;
    right[s0 + i] += sample * gainR;
  }
}

// Add delicate crystalline harp pluck / bell chime
function addChime(left, right, startSec, midi, amp = 0.14, pan = 0) {
  const s0 = Math.max(0, Math.floor(startSec * SR));
  const durSec = 1.6;
  const len = Math.floor(durSec * SR);
  const hz = midiToHz(midi);
  const gainL = amp * Math.cos(((pan + 1) * Math.PI) / 4);
  const gainR = amp * Math.sin(((pan + 1) * Math.PI) / 4);

  for (let i = 0; i < len && s0 + i < left.length; i++) {
    const t = i / SR;
    const env = Math.min(1, t / 0.008) * Math.exp(-t * 2.8);
    const w = 2 * Math.PI * hz * t;
    const sample =
      (Math.sin(w) * 0.72 + Math.sin(w * 2) * 0.18 + Math.sin(w * 4) * 0.08) * env;
    left[s0 + i] += sample * gainL;
    right[s0 + i] += sample * gainR;
  }
}

// Add airy silk whoosh + soft sub swell (for Petal Storm & Act transitions)
function addSilkWhoosh(left, right, startSec, durSec = 0.85, amp = 0.11, sub = true) {
  const s0 = Math.max(0, Math.floor(startSec * SR));
  const len = Math.floor(durSec * SR);
  let lpL = 0;
  let lpR = 0;

  for (let i = 0; i < len && s0 + i < left.length; i++) {
    const p = i / len;
    const env = Math.sin(Math.PI * p);
    const cutoff = 0.02 + 0.16 * Math.sin(Math.PI * p);
    const nL = Math.random() * 2 - 1;
    const nR = Math.random() * 2 - 1;
    lpL += cutoff * (nL - lpL);
    lpR += cutoff * (nR - lpR);

    let subSample = 0;
    if (sub) {
      const t = i / SR;
      const f = 92 - 42 * p;
      subSample = Math.sin(2 * Math.PI * f * t) * Math.exp(-t * 3.8) * 0.14;
    }

    left[s0 + i] += lpL * env * amp + subSample;
    right[s0 + i] += lpR * env * amp + subSample;
  }
}

function main() {
  const meta = JSON.parse(fs.readFileSync(CUES_PATH, 'utf8'));
  const duration = Math.max(10, meta.durationSec + 1.0);
  const totalSamples = Math.floor(duration * SR);
  const left = new Float32Array(totalSamples);
  const right = new Float32Array(totalSamples);

  // Luxury Parisian / Dior-style ambient chord progression (Db major 9 -> Bbm9 -> Gbmaj9 -> Ab9sus4)
  const chords = [
    [49, 56, 61, 65, 68, 72], // Dbmaj9
    [46, 53, 58, 61, 65, 68], // Bbm9
    [42, 49, 54, 58, 61, 65], // Gbmaj9
    [44, 51, 56, 60, 63, 68], // Ab6/9
  ];

  const barSec = 4.0;
  for (let t = 0, bar = 0; t < duration - 1.2; t += barSec, bar++) {
    const chord = chords[bar % chords.length];
    chord.forEach((note, idx) => {
      const pan = ((idx / (chord.length - 1)) * 2 - 1) * 0.65;
      addPadNote(left, right, t + idx * 0.06, barSec + 0.8, note, idx === 0 ? 0.085 : 0.048, pan);
    });
    // Gentle luxury pulse harp arpeggio
    const arpNotes = [chord[2] + 12, chord[3] + 12, chord[4] + 12, chord[5] + 12];
    arpNotes.forEach((n, k) => {
      addChime(left, right, t + 0.5 + k * 0.85, n, 0.042, k % 2 === 0 ? -0.35 : 0.35);
    });
  }

  // Cue-synced foley & musical accents
  const chimeScale = [73, 75, 77, 80, 82, 85];
  let stormCount = 0;
  let stemCount = 0;

  for (const cue of meta.cues || []) {
    if (cue.type === 'intro_bloom') {
      addSilkWhoosh(left, right, cue.time, 1.3, 0.09, true);
      addChime(left, right, cue.time + 0.2, 73, 0.09, -0.2);
      addChime(left, right, cue.time + 0.5, 80, 0.1, 0.25);
    } else if (cue.type === 'petal_storm') {
      addSilkWhoosh(left, right, cue.time, 0.9, 0.13, true);
      const n = chimeScale[stormCount % chimeScale.length];
      addChime(left, right, cue.time + 0.12, n, 0.11, stormCount % 2 === 0 ? -0.4 : 0.4);
      addChime(left, right, cue.time + 0.28, n + 4, 0.08, stormCount % 2 === 0 ? 0.35 : -0.35);
      stormCount++;
    } else if (cue.type === 'act_whoosh') {
      addSilkWhoosh(left, right, cue.time, 0.75, 0.09, false);
    } else if (cue.type === 'rose_unfold') {
      addPadNote(left, right, cue.time, 3.8, 77, 0.055, -0.3);
      addPadNote(left, right, cue.time + 0.4, 3.4, 80, 0.055, 0.3);
    } else if (cue.type === 'stem_add') {
      const n = chimeScale[(stemCount + 2) % chimeScale.length];
      addChime(left, right, cue.time, n, 0.13, (stemCount - 1) * 0.3);
      stemCount++;
    } else if (cue.type === 'wrap_reveal') {
      addSilkWhoosh(left, right, cue.time, 1.0, 0.12, true);
      [73, 77, 80, 85].forEach((n, idx) => {
        addChime(left, right, cue.time + 0.25 + idx * 0.14, n, 0.11, -0.45 + idx * 0.3);
      });
    } else if (cue.type === 'finale_swell') {
      addSilkWhoosh(left, right, cue.time, 1.4, 0.1, true);
      [61, 68, 73, 77, 80, 85].forEach((n, idx) => {
        addPadNote(left, right, cue.time + idx * 0.08, 3.6, n, 0.055, -0.5 + idx * 0.2);
      });
    }
  }

  // Smooth master limiter + fade-in (0.8s) & fade-out (2.0s)
  const fadeInSamples = Math.floor(0.8 * SR);
  const fadeOutSamples = Math.floor(2.0 * SR);
  for (let i = 0; i < totalSamples; i++) {
    let gain = 1;
    if (i < fadeInSamples) gain *= i / fadeInSamples;
    if (i > totalSamples - fadeOutSamples) gain *= (totalSamples - i) / fadeOutSamples;
    left[i] = Math.tanh(left[i] * 1.15) * gain * 0.92;
    right[i] = Math.tanh(right[i] * 1.15) * gain * 0.92;
  }

  writeWavStereo(WAV_PATH, left, right);
  console.log(`SOUNDTRACK_COMPLETE: ${WAV_PATH} (${duration.toFixed(2)}s)`);
}

main();
