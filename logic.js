// Aim Tuner maths: sensitivity conversion, shot analysis, and the blind finder.
// Nothing here touches the page, so it can be tested on its own.
const L = {
  GAMES: {
    cs2: {name: 'CS2', yaw: 0.022, fov: 106.26},       // 90 at 4:3 is 106.26 at 16:9
    valorant: {name: 'Valorant', yaw: 0.07, fov: 103},
  },
  FINDER_STEPS: [0.6, 0.75, 1, 1.3, 1.6],
  REFINE_STEPS: [0.8, 0.9, 1, 1.1, 1.25],
  SECONDS: {flick: 30, switch: 30, track: 20, rings: 20, peek: 30, grid: 30, heads: 30, toss: 30, bombs: 30},
  SESSIONS_NEEDED: 3,
  LATE_REACTION: 300,  // ms; a starting estimate for reacting to a target changing direction

  cm360(game, sens, dpi) { return 360 / (L.GAMES[game].yaw * sens * dpi) * 2.54; },
  sens(game, cm, dpi) { return 360 * 2.54 / (L.GAMES[game].yaw * dpi * cm); },
  degPerCount(cm, dpi, scale = 1) { return 360 / (cm / 2.54 * dpi) * scale; },

  // Follow one flick along the line to the target. samples are [ms, yaw, pitch].
  analyseFlick(samples, start, target, radius) {
    const dx = target.yaw - start.yaw, dy = target.pitch - start.pitch, d = Math.hypot(dx, dy);
    const out = {over: false, under: false, corrections: 0};
    if (samples.length < 4 || d <= radius) return out;
    const progress = samples.map(s => ((s[1] - start.yaw) * dx + (s[2] - start.pitch) * dy) / (d * d));
    const speed = progress.slice(1).map((p, i) => (p - progress[i]) / Math.max(samples[i + 1][0] - samples[i][0], 1));
    const peak = Math.max(...speed);
    if (peak <= 0) return out;
    const top = speed.indexOf(peak);
    // Slowing into the target is normal, so only a real halt counts as the end of the flick.
    let stop = speed.findIndex((v, i) => i > top && v < peak * 0.03);
    if (stop < 0) stop = speed.length - 1;
    const edge = radius / d;
    out.over = Math.max(...progress) > 1 + edge;
    out.under = progress[stop] < 1 - edge;
    out.corrections = L.countCorrections(samples.slice(stop + 1), radius);
    return out;
  },

  // Each separate adjustment after the main flick, in any direction. One pull back counts as one;
  // a turn or a short pause ends an adjustment, and tiny jitter doesn't count.
  countCorrections(samples, radius) {
    const smallest = radius * 0.3;
    let count = 0, length = 0, heading = null, moved = 0;
    const close = () => { if (length >= smallest) count++; length = 0; heading = null; };
    for (let i = 1; i < samples.length; i++) {
      const dx = samples[i][1] - samples[i - 1][1], dy = samples[i][2] - samples[i - 1][2], step = Math.hypot(dx, dy);
      if (step < 0.01) {
        if (length && samples[i][0] - moved > 40) close();
        continue;
      }
      if (heading && dx * heading[0] + dy * heading[1] < 0) close();
      length += step; heading = [dx, dy]; moved = samples[i][0];
    }
    close();
    return count;
  },

  median(values) {
    if (!values.length) return 0;
    const list = values.slice().sort((a, b) => a - b), middle = list.length >> 1;
    return list.length % 2 ? list[middle] : (list[middle - 1] + list[middle]) / 2;
  },

  // How far a peeking target is out from the wall over time, as [ms, degrees] points.
  // It moves at strafe speed throughout; at 0 it is fully behind the wall.
  PEEK_SPEED: 0.017,  // degrees per ms
  peekPath(pattern, random = Math.random, extraHold = 0) {  // extraHold: more time out, for tougher targets
    const path = [[0, 0]];
    const go = (to, hold = 0) => {
      const [t, from] = path[path.length - 1];
      path.push([t + Math.abs(to - from) / L.PEEK_SPEED, to]);
      if (hold) path.push([path[path.length - 1][0] + hold, to]);
    };
    if (pattern === 'jiggle') {  // shoulder peeks that barely clear the edge
      const times = 3 + Math.floor(random() * 3);
      for (let i = 0; i < times; i++) {
        go(1.2 + random() * 0.6);
        go(0, i < times - 1 ? 80 + random() * 170 : 0);
      }
    } else if (pattern === 'jiggle-out') {  // steps into the open, strafes left and right, goes back
      go(4.5);
      const swings = 2 + Math.floor(random() * 3);
      for (let i = 0; i < swings; i++) go(i % 2 ? 4 + random() : 6 + random());
      go(path[path.length - 1][1], 120);
      go(0);
    } else if (pattern === 'swing') {  // never stops: straight out and back, wider the longer it is out
      go((900 + extraHold) / 2 * L.PEEK_SPEED);
      go(0);
    } else {  // wide: out, a short pause, back
      go(6, 194 + extraHold);
      go(0);
    }
    return path;
  },
  // Position along a path, or null once it has finished.
  along(path, ms) {
    if (ms > path[path.length - 1][0]) return null;
    for (let i = 1; i < path.length; i++) {
      const [t0, a] = path[i - 1], [t1, b] = path[i];
      if (ms <= t1) return t1 === t0 ? b : a + (b - a) * (ms - t0) / (t1 - t0);
    }
    return 0;
  },

  // Peek: the share of peeks you won, reduced by missed shots.
  // onTarget counts every shot that landed; armoured targets take more than one, so it can exceed hits.
  peekScore(hits, peeks, clicks, onTarget = hits) { return peeks && clicks ? hits / peeks * (onTarget / clicks) * 100 : 0; },

  // A character about 10 m away, in degrees from the centre of its head. Up is positive.
  PERSON: {head: 0.7, bodyHalf: 1.2, bodyTop: -0.7, bodyBottom: -5.2, legHalf: 0.9, feet: -9.5},
  zone(dx, dy) {
    const p = L.PERSON;
    if (Math.hypot(dx, dy) <= p.head) return 'head';
    if (Math.abs(dx) <= p.bodyHalf && dy <= p.bodyTop && dy >= p.bodyBottom) return 'body';
    if (Math.abs(dx) <= p.legHalf && dy < p.bodyBottom && dy >= p.feet) return 'legs';
    return null;
  },
  // Headshots: a head is worth three body shots, and missed shots reduce the total.
  headScore(heads, bodies, clicks, seconds) {
    return clicks ? (heads * 3 + bodies) * 60 / seconds * ((heads + bodies) / clicks) : 0;
  },

  // Thrown targets and bombs: hits a minute, reduced by missed shots and by targets you let go.
  catchScore(hits, lost, clicks, seconds) {
    return clicks ? hits * 60 / seconds * (hits / clicks) * (hits / (hits + lost || 1)) : 0;
  },
  // Thrown targets fly in an arc from below the screen. Degrees and seconds.
  GRAVITY: 60, FLOOR: -42,
  // Timers for a batch of bombs, spaced apart so the order is always clear. Hard is 2 to 5 s, 0.4 s apart.
  // Spreads the spare time randomly, then adds the gaps, so it always fits and never retries.
  batchTimers(count, random = Math.random, low = 2, high = 5, gap = 0.4) {
    const spare = Math.max(0, high - low - (count - 1) * gap);
    return Array.from({length: count}, () => random() * spare).sort((a, b) => a - b).map((t, i) => low + t + i * gap);
  },
  // Extra arcade bombs earned: one each at 15, 30 and 60 cleared, then at 80, 100 and every 20 after.
  bombBonus(cleared) {
    const early = [15, 30, 60].filter(at => cleared >= at).length;
    return early + (cleared >= 80 ? 1 + Math.floor((cleared - 80) / 20) : 0);
  },
  // A bomb's ring measures real seconds: full from 5 s left, a fifth at 1 s, empty at 0.
  bombRing(leftMs) { return Math.min(1, Math.max(0, leftMs / 5000)); },
  // Easy colours: green above 3 s, yellow from 3 s to 1 s, red in the last second.
  bombColour(leftMs) { return leftMs > 3000 ? 'green' : leftMs > 1000 ? 'yellow' : 'red'; },

  // Ring tracking: 10 points a second in the red, double in the white.
  ringScore(redSeconds, whiteSeconds) { return redSeconds * 10 + whiteSeconds * 20; },

  flickScore(hits, clicks, seconds, onTarget = hits) {
    return clicks ? hits * 60 / seconds * (onTarget / clicks) : 0;
  },

  // Random order, so neither practice nor expectation favours one setting.
  shuffle(items, random = Math.random) {
    const list = items.slice();
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    return list;
  },

  plan(sessions, baseCm) {
    const result = L.findBest(sessions);
    const stage = sessions.length >= 2 && result ? 2 : 1;
    const centre = stage === 2 ? result.best.cm : baseCm;
    const steps = stage === 2 ? L.REFINE_STEPS : L.FINDER_STEPS;
    return {stage, cms: L.shuffle(steps.map(s => Math.round(centre * s * 10) / 10))};
  },

  // Each drill is compared within its own session, so a good day doesn't favour
  // whichever settings happened to be tested on it.
  findBest(sessions) {
    const points = {};
    for (const session of sessions) {
      for (const type of ['flick', 'track']) {
        const rounds = session.rounds.filter(r => r.type === type);
        if (rounds.length < 2) continue;
        const mean = rounds.reduce((a, r) => a + r.score, 0) / rounds.length;
        const spread = Math.sqrt(rounds.reduce((a, r) => a + (r.score - mean) ** 2, 0) / rounds.length) || 1;
        for (const r of rounds) (points[r.cm] ||= []).push((r.score - mean) / spread);
      }
    }
    const list = Object.entries(points).map(([cm, values]) => {
      const mean = values.reduce((a, v) => a + v, 0) / values.length;
      const sd = Math.sqrt(values.reduce((a, v) => a + (v - mean) ** 2, 0) / Math.max(values.length - 1, 1));
      return {cm: Number(cm), mean, n: values.length, se: values.length > 1 ? sd / Math.sqrt(values.length) : 1};
    }).sort((a, b) => b.mean - a.mean);
    if (!list.length) return null;
    const best = list[0];
    const close = list.filter(p => p.mean >= best.mean - best.se);
    return {best, list, low: Math.min(...close.map(p => p.cm)), high: Math.max(...close.map(p => p.cm)),
            ready: sessions.length >= L.SESSIONS_NEEDED};
  },

  habits(rounds) {
    // Every size and speed shows the same habits, so they all count here.
    const recent = type => rounds.filter(r => r.type.startsWith(type)).slice(-10);
    const mean = (list, key) => list.length ? list.reduce((a, r) => a + (r[key] || 0), 0) / list.length : 0;
    const flicks = recent('flick'), tracks = recent('track'), peeks = recent('peek');
    const reacted = tracks.filter(r => r.reaction);
    return {
      flicks: flicks.length, tracks: tracks.length, peeks: peeks.length,
      reaction: mean(reacted, 'reaction'), peekMs: mean(peeks.filter(r => r.peekMs), 'peekMs'),
      over: mean(flicks, 'over'), under: mean(flicks, 'under'), corrections: mean(flicks, 'corrections'),
      left: mean(flicks, 'left'), right: mean(flicks, 'right'), behind: mean(tracks, 'behind'), ahead: mean(tracks, 'ahead'),
    };
  },

  advice(h) {
    const tips = [];
    if (h.flicks) {
      if (h.over > 0.3 && h.over > h.under) tips.push(['You overshoot often', 'Slow the last part of each flick. Accuracy first, speed comes back.']);
      if (h.under > 0.3 && h.under >= h.over) tips.push(['You stop short often', 'Commit to the full distance in one motion, using your arm for wide flicks.']);
      if (h.corrections > 1.5) tips.push(['You make many small corrections', 'Practise one clean flick and one small adjustment, then shoot.']);
      if (h.left && h.right && Math.abs(h.left - h.right) > 0.15 * Math.min(h.left, h.right))
        tips.push([`You are slower flicking ${h.left > h.right ? 'left' : 'right'}`, 'Check your arm and mouse pad position has room that way.']);
    }
    if (h.tracks && h.reaction > L.LATE_REACTION) tips.push(['You react late to direction changes', 'Keep your eyes on the target itself, and stay relaxed so your hand can change direction quickly.']);
    else if (h.tracks && h.behind > 0.6) tips.push(['You react in time but still trail', h.reaction
      ? 'Your reactions look fine, so match the target\'s speed rather than chasing it. Try a slower drill until you can stay centred.'
      : 'Watch the target, not your crosshair, and match its speed before it changes direction.']);
    if (h.tracks && h.ahead > 0.6) tips.push(['You lead moving targets', 'Expect the direction change later, and stay centred on the target.']);
    return tips;
  },

  routine(h) {
    const list = ['flick', 'track', 'peek'];
    if (h.over > 0.3 || h.under > 0.3 || h.corrections > 1.5) list.push('flick');
    else list.push('switch');
    list.push(h.tracks && (h.behind > 0.6 || h.ahead > 0.6) ? 'track-flip' : 'flick');
    return list;
  },

  // Feedback for one round, against the rounds of the same drill before it.
  summary(round, earlier) {
    const recent = earlier.slice(-10), average = recent.reduce((a, r) => a + r.score, 0) / (recent.length || 1);
    const score = Math.round(round.score), gap = Math.round(round.score - average);
    let line = 'First round of this drill.';
    if (recent.length) {
      if (round.score > Math.max(...earlier.map(r => r.score))) line = `New best, ${gap} above your recent average of ${Math.round(average)}.`;
      else if (gap > 0) line = `${gap} above your recent average of ${Math.round(average)}.`;
      else if (gap < 0) line = `${-gap} below your recent average of ${Math.round(average)}.`;
      else line = 'Level with your recent average.';
    }
    const [tip] = L.advice(L.habits([round]));
    return {score, line, tip: tip ? `${tip[0]}: ${tip[1]}` : 'Nothing stood out this round. Keep it up.'};
  },
};
if (typeof module !== 'undefined') module.exports = L;
