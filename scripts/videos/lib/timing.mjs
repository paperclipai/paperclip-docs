/**
 * timing.mjs — turn beats into tracks with times. Nobody sets a timecode: a caption stays up for as long as it
 * takes to read, so rewording one re-times the whole video.
 */
const words = (s) => (s ?? "").split(/\s+/).filter(Boolean).length;
/** Seconds a caption needs: a beat to notice it, then about 170 words a minute (the eye is on the screen too). */
export const readTime = (s) => (s ? Math.max(2.4, 1.0 + words(s) * 0.35) : 0);

export function cut(beats, { start = 0, tail = 1.2 } = {}) {
  const tracks = { screens: [], camera: [], pointer: [], clicks: [], captions: [], keys: [], term: [] };
  let t = start, cap = null, step = 0;
  const finishCaption = () => { if (cap) { t = Math.max(t, cap.t0 + readTime(cap.text)); cap.t1 = t; } };
  for (const b of beats) {
    if (b.caption) {
      finishCaption();
      cap = { t0: t, t1: null, text: b.caption, step: ++step };
      tracks.captions.push(cap);
    }
    if (b.focus !== undefined) tracks.camera.push({ t, rect: b.focus });
    if (b.img) tracks.screens.push({ t, img: b.img, fade: 0.25 });
    if (b.frames) {
      t += 0.35;
      b.frames.forEach((img) => { tracks.screens.push({ t, img, fade: 0 }); t += 0.09; });
      t += 0.45;
      continue;
    }
    if (b.term) {
      const typed = Math.min(2.6, 0.5 + b.term.command.length * 0.022);
      tracks.term.push({ t: t + 0.3, typed, ...b.term });
      t += 0.3 + typed + 0.9;
      continue;
    }
    if (b.keys) { tracks.keys.push({ t: t + 0.8, label: b.keys }); t += 1.7; continue; }
    if (b.pointer) {
      // Give the caption time to land before the pointer pulls the eye away.
      const read = b.caption ? readTime(b.caption) * 0.55 : 0.35;
      t += Math.max(0.5, read) + (b.hold ?? 0);
      tracks.pointer.push({ t, dur: 0.75, ...b.pointer });
      t += 0.95;
      if (b.click) { tracks.clicks.push({ t, ...b.pointer }); t += 0.3; }
      continue;
    }
    t += 1.3 + (b.hold ?? 0);
  }
  finishCaption();
  return { ...tracks, steps: step, end: t + tail };
}

const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
/** WebVTT from caption cues; doubles as the narration script. */
export const vtt = (cues) => `WEBVTT\n\n${cues.map((c, i) => `${i + 1}\n${stamp(c.t0)} --> ${stamp(c.t1)}\n${c.text}`).join("\n\n")}\n`;
