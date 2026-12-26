/**
 * timing.mjs — turn beats into tracks with times. Nobody sets a timecode: a caption stays up for as long as it
 * takes to read, so rewording one re-times the whole video.
 */
const words = (s) => (s ?? "").split(/\s+/).filter(Boolean).length;
/**
 * How fast a video moves, in seconds. `calm` leaves about 170 words a minute, because the eye is on the screen
 * too. `brisk` is for short lines on a screen the camera has already closed in on: nothing waits for the reader,
 * the pointer sets off with the caption and the next step starts as soon as the last one lands.
 */
export const PACE = {
  calm: { intro: 2.6, outro: 3.4, tail: 1.2, read: [2.4, 1.0, 0.35], lead: [0.5, 0.55], bare: 0.35, move: 0.75, land: 0.95, click: 0.3, hold: 1.3, fade: 0.25, camera: 0.9, type: [0.35, 0.09, 0.45] },
  brisk: { intro: 1.5, outro: 2.2, tail: 0.5, read: [1.2, 0.45, 0.2], lead: [0.3, 0.25], bare: 0.15, move: 0.45, land: 0.5, click: 0.2, hold: 0.7, fade: 0.14, camera: 0.6, type: [0.15, 0.05, 0.2] },
};
/** Seconds a caption needs: a beat to notice it, then so much a word. */
export const readTime = (s, pace = PACE.calm) => (s ? Math.max(pace.read[0], pace.read[1] + words(s) * pace.read[2]) : 0);

export function cut(beats, { start = 0, pace = PACE.calm } = {}) {
  const tracks = { screens: [], camera: [], pointer: [], clicks: [], captions: [], keys: [], term: [], marks: [], cameraMove: pace.camera };
  let t = start, cap = null, step = 0;
  const finishCaption = () => { if (cap) { t = Math.max(t, cap.t0 + readTime(cap.text, pace)); cap.t1 = t; } };
  for (const b of beats) {
    if (b.caption) {
      finishCaption();
      cap = { t0: t, t1: null, text: b.caption, step: ++step };
      tracks.captions.push(cap);
    }
    if (b.focus !== undefined) tracks.camera.push({ t, rect: b.focus });
    if (b.img) tracks.screens.push({ t, img: b.img, fade: pace.fade });
    if (b.mark) tracks.marks.push({ t: t + pace.fade, rect: b.mark, cue: cap });
    if (b.frames) {
      t += pace.type[0];
      b.frames.forEach((img) => { tracks.screens.push({ t, img, fade: 0 }); t += pace.type[1]; });
      t += pace.type[2];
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
      const read = b.caption ? readTime(b.caption, pace) * pace.lead[1] : pace.bare;
      t += Math.max(pace.lead[0], read) + (b.hold ?? 0);
      tracks.pointer.push({ t, dur: pace.move, ...b.pointer });
      t += pace.land;
      if (b.click) { tracks.clicks.push({ t, ...b.pointer }); t += pace.click; }
      continue;
    }
    t += pace.hold + (b.hold ?? 0);
  }
  finishCaption();
  tracks.marks = tracks.marks.map(({ cue, ...m }) => ({ ...m, t1: cue?.t1 ?? t }));
  return { ...tracks, steps: step, end: t + pace.tail };
}

const stamp = (s) => new Date(Math.round(s * 1000)).toISOString().slice(11, 23);
/** WebVTT from caption cues; doubles as the narration script. */
export const vtt = (cues) => `WEBVTT\n\n${cues.map((c, i) => `${i + 1}\n${stamp(c.t0)} --> ${stamp(c.t1)}\n${c.text}`).join("\n\n")}\n`;
