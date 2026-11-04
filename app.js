// Aim Tuner: pages, drills and saved progress.
const $ = id => document.getElementById(id);
const el = (tag, props = {}, ...kids) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
const DRILLS = {
  'flick-big': {name: 'Flick: big dot', group: 'shot', kind: 'flick', radius: 1.4, about: 'One big target, hit it as fast as you can.'},
  flick: {name: 'Flick', group: 'shot', kind: 'flick', radius: 0.8, about: 'One small target, hit it as fast as you can.'},
  'flick-armour': {name: 'Flick: armoured', group: 'shot', kind: 'flick', radius: 0.8, armour: true, about: 'Targets take 1, 2 or 3 hits, shown by the dots above them. Keep shooting until they go down.'},
  'flick-small': {name: 'Flick: tiny dot', group: 'shot', kind: 'flick', radius: 0.45, about: 'One tiny target, for precision.'},
  grid: {name: 'Grid: three targets', group: 'shot', kind: 'grid', radius: 1.4, about: 'Three targets in a small area. Each one you hit is replaced in another empty spot.'},
  heads: {name: 'Headshots', group: 'shot', kind: 'heads', about: 'Characters appear around you. Head shots score three times a body shot.'},
  toss: {name: 'Thrown targets', group: 'reaction', kind: 'toss', radius: 1.6, about: 'Targets are thrown up from below in arcs. Hit them before they fall back down.'},
  'bombs-easy': {name: 'Bombs: steady, easy', group: 'reaction', kind: 'bombs', radius: 2.4, timers: [4, 5], colours: true, about: 'Five bombs count down from 4 to 5 seconds, coloured green, yellow then red. Hit each before it explodes; every one you clear is replaced.'},
  'bombs-medium': {name: 'Bombs: steady, medium', group: 'reaction', kind: 'bombs', radius: 2.2, timers: [3.5, 5], about: 'Five bombs count down from 3.5 to 5 seconds. Hit each before it explodes; every one you clear is replaced.'},
  bombs: {name: 'Bombs: steady, hard', group: 'reaction', kind: 'bombs', radius: 2, timers: [3, 5], about: 'Five bombs count down from 3 to 5 seconds. Hit each before it explodes; every one you clear is replaced.'},
  'bombs-order-easy': {name: 'Bombs: in order, easy', group: 'reaction', kind: 'bombs', batch: true, radius: 2.4, timers: [2.6, 5], gap: 0.6, colours: true, about: 'Batches of 3 to 5 bombs with 2.6 to 5 second timers, coloured green, yellow then red. Clear them soonest first; the wrong one does not count.'},
  'bombs-order-medium': {name: 'Bombs: in order, medium', group: 'reaction', kind: 'bombs', batch: true, radius: 2.2, timers: [2.4, 5], gap: 0.5, about: 'Batches of 3 to 5 bombs with 2.4 to 5 second timers. Clear them soonest first; the wrong one does not count.'},
  'bombs-order': {name: 'Bombs: in order, hard', group: 'reaction', kind: 'bombs', batch: true, radius: 2, timers: [2, 5], gap: 0.4, about: 'Batches of 3 to 5 bombs with 2 to 5 second timers. Clear them in the order they would explode, soonest first. Hitting the wrong one does not count.'},
  switch: {name: 'Target switch', group: 'shot', kind: 'switch', about: 'Clear close groups of targets, like a double peek.'},
  'track-slow': {name: 'Tracking: slow', group: 'track', kind: 'track', speed: 6, about: 'Keep your crosshair on a slow target moving left and right. No clicking.'},
  'track-medium': {name: 'Tracking: medium', group: 'track', kind: 'track', speed: 11, about: 'Keep your crosshair on a target moving left and right. No clicking.'},
  track: {name: 'Tracking: fast', group: 'track', kind: 'track', speed: 17, about: 'Keep your crosshair on a target at full strafe speed. No clicking.'},
  'track-flip': {name: 'Tracking: direction change', group: 'track', kind: 'track', speed: 14, flipLow: 700, flipHigh: 1500, about: 'Stay on a target that holds its direction, then suddenly reverses. Measures how fast you react. No clicking.'},
  peek: {name: 'Peek: wide', group: 'peek', kind: 'peek', pattern: 'wide', radius: 0.8, peeks: 15, about: 'Hold your crosshair at head height, on the pale line by the wall. Shoot the target as it steps out.'},
  'peek-jiggle': {name: 'Peek: jiggle near wall', group: 'peek', kind: 'peek', pattern: 'jiggle', radius: 0.8, peeks: 15, about: 'The target pops just past the edge a few times. Hold at head height and hit one of the quick peeks.'},
  'peek-armour': {name: 'Peek: armoured', group: 'peek', kind: 'peek', pattern: 'wide', radius: 0.8, peeks: 15, armour: true, about: 'Peeks that take 1, 2 or 3 hits, shown by the dots above them. They never stop moving; tougher ones swing wider.'},
  'peek-double': {name: 'Peek: double', group: 'peek', kind: 'peek', pattern: 'double', radius: 0.8, peeks: 15, about: 'Two walls with a gap between them. The target steps out from either edge, so hold at head height and watch both.'},
  'peek-jiggle-out': {name: 'Peek: jiggle out of wall', group: 'peek', kind: 'peek', pattern: 'jiggle-out', radius: 0.8, peeks: 15, about: 'The target steps out, strafes left and right in the open, then goes back. Hit it before it does.'},
  'track-rings': {name: 'Ring tracking', group: 'track', kind: 'rings', speed: 11, radius: 1.8, inner: 0.7, about: 'Stay on the moving target. Red scores normal points, the white centre scores double.'},
};
// Arcade: every bomb level, endless until three bombs have exploded. Score is bombs cleared.
const LIVES = 3;
for (const [type, drill] of Object.entries(DRILLS)) {
  if (drill.kind !== 'bombs') continue;
  DRILLS[`arcade-${type}`] = {...drill, group: 'arcade', lives: LIVES, name: drill.name.replace('Bombs:', 'Arcade:'),
    about: `No time limit: the run ends when ${LIVES} bombs have exploded. Esc ends it early and saves it. ${drill.about}`};
}
const CROSSHAIRS = {'cross-dot': 'Cross and dot', cross: 'Cross', dot: 'Dot', circle: 'Circle', 'circle-dot': 'Circle and dot'};
const CROSS_COLORS = {'#7dff9e': 'Green', '#ffffff': 'White', '#5ce1ff': 'Cyan', '#ffe14d': 'Yellow', '#ff7ae0': 'Pink'};
const CROSS_SIZES = {small: 'Small', medium: 'Medium', large: 'Large'};
const SWITCH_RADIUS = 1, TRACK_RADIUS = 1.4;  // degrees
const FLICK_TIMEOUT = 1600;  // ms
const ARMOUR_TIME = 400;  // ms more time per extra hit an armoured target takes
const COUNTDOWN = 3000;
const GROUPS = {shot: 'Shots', track: 'Tracking', peek: 'Peek', reaction: 'Reaction'};  // the Train page; Arcade has its own

function load(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
function save(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
let settings = {game: 'cs2', dpi: 800, sens: 1, scale: 1, volume: 50, crosshair: 'cross-dot', crossColor: '#7dff9e',
  crossSize: 'small', ...load('settings', {})};
settings.picks = {shot: 'flick', track: 'track', peek: 'peek', reaction: 'toss', arcade: 'arcade-bombs-easy', ...settings.picks};  // the drill shown in each Train dropdown
let rounds = load('rounds', []), sessions = load('sessions', []), draft = load('draft', null);
// Finder rounds are played at deliberately odd sensitivities, so bests, graphs, summaries and
// habits leave them out. Rounds saved before this flag existed are matched to their sessions.
function markFinder() {
  const played = new Set([...sessions.flatMap(s => s.rounds), ...(draft?.rounds || [])].map(r => `${r.type}|${r.cm}|${r.score}`));
  for (const r of rounds) if (!r.finder && played.has(`${r.type}|${r.cm}|${r.score}`)) r.finder = true;
}
markFinder();
const training = () => rounds.filter(r => !r.finder);

// A second copy forced to disk: browser storage can lag behind by a few seconds if the PC dies.
const Vault = {
  open() {
    return new Promise((done, failed) => {
      const request = indexedDB.open('aim-tuner', 1);
      request.onupgradeneeded = () => request.result.createObjectStore('state');
      request.onsuccess = () => done(request.result);
      request.onerror = () => failed(request.error);
    });
  },
  async write(data) {
    const db = await this.open();
    const change = db.transaction('state', 'readwrite', {durability: 'strict'});
    change.objectStore('state').put(data, 'latest');
    change.oncomplete = () => db.close();
  },
  async read() {
    const db = await this.open();
    return new Promise(done => {
      const request = db.transaction('state').objectStore('state').get('latest');
      request.onsuccess = () => { db.close(); done(request.result); };
      request.onerror = () => { db.close(); done(null); };
    });
  },
};
function remember() {
  const savedAt = Date.now();
  save('settings', settings); save('rounds', rounds); save('sessions', sessions); save('draft', draft); save('savedAt', savedAt);
  Vault.write({savedAt, settings, rounds, sessions, draft}).catch(() => {});
}
function recover(copy) {
  if (!copy || copy.savedAt <= load('savedAt', 0)) return false;
  ({rounds, sessions, draft} = copy);
  markFinder();
  settings = {...settings, ...copy.settings};
  remember();
  return true;
}
const currentCm = () => L.cm360(settings.game, settings.sens, settings.dpi);

/* sound: made on the fly, so there are no audio files to load late */
const Sound = {
  context: null,
  wake() {
    this.context ||= new AudioContext();
    this.context.resume();
  },
  tone(frequency, length, shape = 'sine', delay = 0, level = 0.4) {
    if (!settings.volume || !this.context) return;
    const c = this.context, start = c.currentTime + delay, wave = c.createOscillator(), gain = c.createGain();
    wave.type = shape; wave.frequency.value = frequency;
    gain.gain.setValueAtTime(level * settings.volume / 100, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + length);
    wave.connect(gain).connect(c.destination);
    wave.start(start); wave.stop(start + length);
  },
  hit() { this.tone(1200, 0.07, 'triangle'); },
  miss() { this.tone(170, 0.1, 'square', 0, 0.15); },
  body() { this.tone(700, 0.07, 'triangle'); },
  // A bright metallic ping for a hit that armour soaked: clashing high tones that die away fast.
  dink() {
    this.tone(2650, 0.16, 'sine', 0, 0.35); this.tone(3970, 0.12, 'triangle', 0, 0.22);
    this.tone(5830, 0.07, 'sine', 0, 0.12); this.tone(1320, 0.05, 'square', 0, 0.06);
  },
  boom() { this.tone(70, 0.35, 'sawtooth', 0, 0.25); },
  tick() { this.tone(660, 0.08); },
  go() { this.tone(990, 0.2); },
  end() { this.tone(660, 0.12); this.tone(880, 0.2, 'sine', 0.12); },
};

/* pages */
function show(view) {
  $('tip').hidden = true;
  document.querySelectorAll('section').forEach(s => { s.hidden = s.id !== view; });
  document.querySelectorAll('nav button').forEach(b => b.setAttribute('aria-current', b.dataset.view === view));
  PAGES[view]();
}
document.querySelectorAll('nav button').forEach(b => { b.onclick = () => show(b.dataset.view); });

function setupPage() {
  const field = (label, control) => el('label', {}, el('span', {textContent: label}), control);
  const game = el('select', {}, ...Object.entries(L.GAMES).map(([id, g]) => el('option', {value: id, textContent: g.name})));
  game.value = settings.game;
  const dpi = el('input', {type: 'number', min: 100, max: 32000, value: settings.dpi});
  const sens = el('input', {type: 'number', min: 0.01, step: 0.001, value: settings.sens});
  const volume = el('input', {type: 'range', min: 0, max: 100, value: settings.volume, style: 'padding:0',
    onchange: () => { Sound.wake(); settings.volume = Number(volume.value); remember(); Sound.hit(); }});
  const summary = el('p', {className: 'muted'});
  const update = store => {
    settings.game = game.value;
    settings.dpi = Number(dpi.value) || settings.dpi;
    settings.sens = Number(sens.value) || settings.sens;
    if (store !== false) remember();  // drawing the page must never overwrite the saved copies
    const other = settings.game === 'cs2' ? 'valorant' : 'cs2';
    summary.textContent = `${currentCm().toFixed(1)} cm/360. The same feel in ${L.GAMES[other].name} is ${L.sens(other, currentCm(), settings.dpi).toFixed(3)}.`;
  };
  game.onchange = dpi.oninput = sens.oninput = update;
  update(false);
  const file = el('input', {type: 'file', accept: '.json', hidden: true, onchange: async () => {
    const data = JSON.parse(await file.files[0].text());
    settings = {...settings, ...data.settings}; rounds = data.rounds || []; sessions = data.sessions || []; draft = data.draft || null; markFinder();
    remember(); setupPage();
  }});
  $('setup').replaceChildren(el('h1', {textContent: 'Setup'}),
    el('div', {className: 'card'}, el('div', {className: 'fields'}, field('Main game', game), field('Mouse DPI', dpi), field('In-game sensitivity', sens), field('Sound volume', volume)), summary),
    crosshairCard(field),
    el('div', {className: 'card row'}, el('div', {}, el('h2', {textContent: 'Check your mouse'}),
      el('div', {className: 'muted', textContent: `Moves the mouse a measured 10 cm so the feel matches your games. ${settings.scale === 1 ? 'Not done yet.' : `Correction: ${settings.scale.toFixed(3)}.`}`})),
      el('button', {textContent: 'Start check', onclick: startCalibration})),
    el('div', {className: 'card row'}, el('div', {}, el('h2', {textContent: 'Back up'}), el('div', {className: 'muted', textContent: 'Your progress is saved in this app. Save a copy, or restore one.'})),
      el('div', {className: 'row'}, el('button', {textContent: 'Save copy', onclick: backup}), el('button', {textContent: 'Restore', onclick: () => file.click()}),
        el('button', {textContent: 'Clear results', onclick: () => {
          if (!confirm('Delete all rounds and finder sessions? Your settings stay.')) return;
          rounds = []; sessions = []; draft = null; remember();
        }}), file)),
    el('p', {className: 'muted', textContent: 'Aim Tuner never touches your games. It only reads your mouse while its own window is active.'}));
}
function crosshairCard(field) {
  const preview = el('canvas', {width: 64, height: 64, style: 'border-radius:7px;flex:none', ariaLabel: 'Crosshair preview'});
  const paint = () => {
    const c = preview.getContext('2d');
    c.fillStyle = '#16191d'; c.fillRect(0, 0, 64, 64);
    drawCrosshair(c, 32, 32);
  };
  const choice = (label, key, options) => {
    const select = el('select', {onchange: () => { settings[key] = select.value; remember(); paint(); }},
      ...Object.entries(options).map(([value, text]) => el('option', {value, textContent: text})));
    select.value = settings[key];
    return field(label, select);
  };
  paint();
  return el('div', {className: 'card'}, el('h2', {textContent: 'Crosshair', style: 'margin-bottom:8px'}),
    el('div', {className: 'row', style: 'flex-wrap:nowrap;gap:12px'},
      el('div', {className: 'fields', style: 'flex:1'}, choice('Style', 'crosshair', CROSSHAIRS),
        choice('Colour', 'crossColor', CROSS_COLORS), choice('Size', 'crossSize', CROSS_SIZES)), preview));
}
function backup() {
  const url = URL.createObjectURL(new Blob([JSON.stringify({settings, rounds, sessions, draft})], {type: 'application/json'}));
  el('a', {href: url, download: 'aim-tuner-backup.json'}).click();
}

function finderPage() {
  // Rounds from an unfinished session count in the table, but not towards the three needed.
  const result = L.findBest(draft ? [...sessions, draft] : sessions);
  const game = settings.game, other = game === 'cs2' ? 'valorant' : 'cs2';
  const value = (g, cm) => L.sens(g, cm, settings.dpi).toFixed(3);
  const left = Math.max(L.SESSIONS_NEEDED - sessions.length, 0);
  const body = [];
  if (result && !left) {
    const now = currentCm(), inside = now >= result.low * 0.95 && now <= result.high * 1.05;
    body.push(el('div', {className: 'card'}, el('h2', {textContent: inside ? 'Your current sensitivity is already in your best range' : 'Your best range'}),
      el('div', {className: 'stats'}, ...[[`${result.best.cm.toFixed(1)} cm/360`, 'Best so far'], [`${result.low.toFixed(1)} to ${result.high.toFixed(1)}`, 'Range, cm/360'],
        [value('cs2', result.best.cm), 'CS2'], [value('valorant', result.best.cm), 'Valorant']]
        .map(([n, label]) => el('div', {className: 'stat'}, el('b', {textContent: n}), el('span', {textContent: label})))),
      el('p', {className: 'muted', textContent: 'Anything in the range is too close to separate. Your current setting has a small unfair edge from familiarity, so a change only counts if it beats it clearly. Pick one and stay on it.'})));
  } else {
    body.push(el('div', {className: 'card'}, el('h2', {textContent: left ? `${left} more ${left === 1 ? 'session' : 'sessions'} before a recommendation` : 'Keep going'}),
      el('p', {className: 'muted', textContent: 'One session is mostly noise, so spread them over different days if you can.'})));
  }
  body.push(draft
    ? el('div', {className: 'card row'}, el('div', {}, el('h2', {textContent: 'Session in progress'}),
        el('div', {className: 'muted', textContent: `${draft.rounds.length} of ${draft.queue.length} rounds saved. Carry on where you left off.`})),
        el('div', {className: 'row'},
          el('button', {textContent: 'Discard', onclick: () => {
            if (!confirm('Drop this unfinished session? Its rounds stay in your habits and graphs.')) return;
            draft = null; remember(); finderPage();
          }}),
          el('button', {className: 'primary', textContent: 'Continue session', onclick: startFinder})))
    : el('div', {className: 'card row'}, el('div', {}, el('h2', {textContent: 'Run a session'}),
        el('div', {className: 'muted', textContent: 'About 5 minutes. 5 sensitivities, in random order, hidden until the end. Warm up first, and play the rounds the same way each time. You can leave and continue later.'})),
        el('button', {className: 'primary', textContent: 'Start session', onclick: startFinder})));
  if (result) body.push(el('div', {className: 'card'}, el('h2', {textContent: 'Results so far'}),
    el('table', {}, el('thead', {}, el('tr', {}, ...['cm/360', L.GAMES[game].name, L.GAMES[other].name, 'Score vs average', 'Rounds'].map(t => el('th', {textContent: t})))),
      el('tbody', {}, ...result.list.slice().sort((a, b) => a.cm - b.cm).map(p => el('tr', {}, ...[p.cm.toFixed(1), value(game, p.cm), value(other, p.cm), (p.mean >= 0 ? '+' : '') + p.mean.toFixed(2), p.n].map(t => el('td', {textContent: t}))))))));
  $('finder').replaceChildren(el('h1', {textContent: 'Sensitivity finder'}), ...body);
}

const bestOf = type => {
  const list = training().filter(r => r.type === type);
  return list.length ? Math.round(Math.max(...list.map(r => r.score))) : null;
};
// A dropdown of one group's drills, with the chosen drill's Play button, best and graph.
function drillCard(group, title, page) {
  const type = DRILLS[settings.picks[group]] ? settings.picks[group] : Object.keys(DRILLS).find(t => DRILLS[t].group === group);
  const drill = DRILLS[type], list = training().filter(r => r.type === type), best = bestOf(type);
  const pick = el('select', {ariaLabel: `${title} drill`, style: 'width:auto;min-width:240px', onchange: () => {
    settings.picks[group] = pick.value; remember(); PAGES[page]();
  }}, ...Object.entries(DRILLS).filter(([, d]) => d.group === group).map(([value, d]) => el('option', {value, textContent: d.name})));
  pick.value = type;
  return el('div', {className: 'card'}, el('div', {className: 'row'}, el('div', {style: 'flex:1;min-width:240px'}, el('h2', {textContent: title}),
    pick, el('div', {className: 'muted', style: 'margin-top:6px', textContent: drill.about + (best === null ? '' : ` Best: ${best}.`)})),
    el('button', {className: 'primary', textContent: 'Play', onclick: () => runRounds([{type, cm: currentCm()}], () => show(page))})),
    ...(list.length ? [scoreChart(list.slice(-300))] : [el('div', {className: 'muted', style: 'margin-top:10px', textContent: 'No rounds yet.'})]));
}

function arcadePage() {
  const cell = type => {
    const best = bestOf(type), runs = training().filter(r => r.type === type).length;
    return el('td', {}, best === null ? '-' : `${best}`, el('span', {className: 'muted', textContent: runs ? `  (${runs} ${runs === 1 ? 'run' : 'runs'})` : ''}));
  };
  const row = (label, prefix) => el('tr', {}, el('td', {textContent: label}),
    ...['easy', 'medium', ''].map(level => cell(`arcade-${prefix}${level ? '-' + level : ''}`)));
  $('arcade').replaceChildren(el('h1', {textContent: 'Arcade'}),
    drillCard('arcade', 'Play', 'arcade'),
    el('div', {className: 'card'}, el('h2', {textContent: 'Your best scores', style: 'margin-bottom:8px'}),
      el('table', {}, el('thead', {}, el('tr', {}, ...['', 'Easy', 'Medium', 'Hard'].map(t => el('th', {textContent: t})))),
        el('tbody', {}, row('Steady', 'bombs'), row('In order', 'bombs-order')))));
  document.querySelectorAll('#arcade .chart').forEach(c => { c.scrollLeft = c.scrollWidth; });
}

function trainPage() {
  const routine = L.routine(L.habits(training()));
  $('train').replaceChildren(el('h1', {textContent: 'Train'}),
    el('div', {className: 'card row'}, el('div', {}, el('h2', {textContent: "Today's routine"}),
      el('div', {className: 'muted', textContent: routine.map(t => DRILLS[t].name).join(', ') + '. Chosen from your recent habits.'})),
      el('button', {className: 'primary', textContent: 'Start routine', onclick: () => runRounds(routine.map(type => ({type, cm: currentCm()})), () => show('habits'))})),
    ...Object.entries(GROUPS).map(([group, title]) => drillCard(group, title, 'train')));
  document.querySelectorAll('.chart').forEach(c => { c.scrollLeft = c.scrollWidth; });  // newest first in view
}
// Tracking has no flicks, so running ahead of the target counts as over aim and trailing as under aim.
function aimShares(r) {
  return r.type.startsWith('track') ? [r.ahead, r.behind] : [r.over, r.under];
}
function showTip(r, event) {
  const tip = $('tip'), percent = v => v === undefined ? 'Not recorded' : `${Math.round(v * 100)}%`;
  const [over, under] = aimShares(r), when = new Date(r.t);
  const row = (label, value) => el('div', {}, el('span', {textContent: label}), value);
  tip.replaceChildren(
    el('div', {className: 'head', textContent: `${when.toLocaleDateString(undefined, {dateStyle: 'long'})}, ${when.toLocaleTimeString(undefined, {hour: 'numeric', minute: '2-digit'})}`}),
    row('Score', String(Math.round(r.score))),
    ...(['flick', 'switch', 'grid', 'heads', 'track', 'rings'].includes(DRILLS[r.type]?.kind) ? [row('Over aim', percent(over)), row('Under aim', percent(under))] : []),
    ...(r.reaction ? [row('Direction change reaction', `${Math.round(r.reaction)} ms`)] : []),
    ...(r.peekMs ? [row('Time to hit', `${Math.round(r.peekMs)} ms`), row('Peeks won', `${r.won} of ${r.peeks}`)] : []),
    row(`Sensitivity (${L.GAMES[settings.game].name})`, L.sens(settings.game, r.cm, settings.dpi).toFixed(3)),
    row('cm/360', r.cm.toFixed(1)),
    ...(r.white === undefined ? [] : [row('Time in white', percent(r.white)), row('Time in red', percent(r.red))]),
    ...(r.headshots === undefined ? [] : [row('Headshots', percent(r.headshots))]),
    ...(r.dropped === undefined ? [] : [row('Hit', String(r.caught)), row('Fell away', String(r.dropped))]),
    ...(r.defused === undefined ? [] : [row('Cleared', String(r.defused)), row('Exploded', String(r.exploded))]),
    ...(r.wrong ? [row('Out of order', String(r.wrong))] : []),
    ...(r.survived ? [row('Lasted', `${Math.floor(r.survived / 60)}:${String(Math.round(r.survived % 60)).padStart(2, '0')}`)] : []));
  tip.hidden = false;
  tip.style.left = `${Math.min(event.clientX + 14, innerWidth - tip.offsetWidth - 8)}px`;
  tip.style.top = `${Math.min(event.clientY + 14, innerHeight - tip.offsetHeight - 8)}px`;
}
// Every point carries its score, date and time, so each one gets room rather than sharing a fixed width.
function scoreChart(list) {
  const svg = (tag, attributes, ...kids) => {
    const node = document.createElementNS('http://www.w3.org/2000/svg', tag);
    Object.entries(attributes).forEach(([k, v]) => node.setAttribute(k, v));
    node.append(...kids);
    return node;
  };
  const step = 84, top = 34, plot = 90, height = top + plot + 44, width = Math.max(step * list.length, 200);
  const scores = list.map(r => r.score), low = Math.min(...scores), span = Math.max(...scores) - low || 1;
  const x = i => step * i + step / 2, y = v => top + plot - (v - low) / span * plot;
  const line = svg('polyline', {points: list.map((r, i) => `${x(i)},${y(r.score)}`).join(' ')});
  const points = list.map((r, i) => {
    const when = new Date(r.t), date = when.toLocaleDateString(undefined, {month: 'short', day: 'numeric'});
    const time = when.toLocaleTimeString(undefined, {hour: 'numeric', minute: '2-digit'});
    const point = svg('g', {},
      svg('circle', {class: 'hit', cx: x(i), cy: y(r.score), r: 20}),
      svg('circle', {class: 'dot', cx: x(i), cy: y(r.score), r: 5}),
      svg('text', {class: 'value', x: x(i), y: y(r.score) - 12}, String(Math.round(r.score))),
      svg('text', {x: x(i), y: top + plot + 24}, date),
      svg('text', {x: x(i), y: top + plot + 39}, time));
    point.onmousemove = event => showTip(r, event);
    point.onmouseleave = () => { $('tip').hidden = true; };
    return point;
  });
  return el('div', {className: 'chart'}, svg('svg', {width, height, role: 'img', 'aria-label': 'Score for each round'},
    svg('line', {x1: 0, x2: width, y1: top + plot + 8, y2: top + plot + 8}), line, ...points));
}

function habitsPage() {
  const h = L.habits(training()), tips = L.advice(h), percent = v => `${Math.round(v * 100)}%`;
  const figures = [];
  if (h.flicks) figures.push([percent(h.over), 'Flicks that overshoot'], [percent(h.under), 'Flicks that stop short'], [h.corrections.toFixed(1), 'Corrections per flick'],
    [`${Math.round(h.left)} ms`, 'Flick time, left'], [`${Math.round(h.right)} ms`, 'Flick time, right']);
  if (h.tracks) figures.push([percent(h.behind), 'Tracking errors behind'], [percent(h.ahead), 'Tracking errors ahead']);
  if (h.reaction) figures.push([`${Math.round(h.reaction)} ms`, 'Direction change reaction']);
  if (h.peekMs) figures.push([`${Math.round(h.peekMs)} ms`, 'Time to hit a peek']);
  $('habits').replaceChildren(el('h1', {textContent: 'Your habits'}),
    ...(figures.length ? [el('div', {className: 'card stats'}, ...figures.map(([n, label]) => el('div', {className: 'stat'}, el('b', {textContent: n}), el('span', {textContent: label}))))]
      : [el('div', {className: 'card muted', textContent: 'Play some rounds and your habits will appear here. They use your last 10 rounds of each drill.'})]),
    ...tips.map(([title, tip]) => el('div', {className: 'card'}, el('h2', {textContent: title}), el('div', {className: 'muted', textContent: tip}))));
}
const PAGES = {setup: setupPage, finder: finderPage, train: trainPage, arcade: arcadePage, habits: habitsPage};

/* the 3D view: targets sit on a sphere around the player, drawn with the game's field of view */
const view = $('view'), ctx = view.getContext('2d');
const P = {yaw: 0, pitch: 0, perCount: 0, round: null, onMove: null, onClick: null};
const direction = (yaw, pitch) => {
  const y = yaw * Math.PI / 180, p = pitch * Math.PI / 180;
  return [Math.cos(p) * Math.sin(y), Math.sin(p), Math.cos(p) * Math.cos(y)];
};
function angleTo(t) {
  const a = direction(P.yaw, P.pitch), b = direction(t.yaw, t.pitch);
  return Math.acos(Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])) * 180 / Math.PI;
}
function focal() {
  const vertical = Math.tan(L.GAMES[settings.game].fov / 2 * Math.PI / 180) * 9 / 16;
  return view.height / 2 / vertical;
}
function project(yaw, pitch, f) {
  const [x, y, z] = direction(yaw - P.yaw, pitch);
  const p = P.pitch * Math.PI / 180;
  const y2 = y * Math.cos(p) - z * Math.sin(p), z2 = y * Math.sin(p) + z * Math.cos(p);
  return z2 > 0.05 ? [view.width / 2 + x / z2 * f, view.height / 2 - y2 / z2 * f, z2] : null;
}
function fit() { view.width = innerWidth * devicePixelRatio; view.height = innerHeight * devicePixelRatio; }
addEventListener('resize', fit);

function drawCrosshair(c, x, y) {
  const style = settings.crosshair, scale = {small: 1, medium: 1.5, large: 2}[settings.crossSize];
  const gap = 5 * scale, length = 6 * scale, thick = Math.max(2, Math.round(scale * 1.5));
  c.fillStyle = c.strokeStyle = settings.crossColor;
  if (style.includes('cross')) {
    const middle = thick / 2;
    c.fillRect(x - gap - length, y - middle, length, thick); c.fillRect(x + gap, y - middle, length, thick);
    c.fillRect(x - middle, y - gap - length, thick, length); c.fillRect(x - middle, y + gap, thick, length);
  }
  if (style.includes('circle')) {
    c.lineWidth = thick; c.beginPath(); c.arc(x, y, 9 * scale, 0, 7); c.stroke();
  }
  if (style.includes('dot')) {
    const side = thick + 1;
    c.fillRect(x - side / 2, y - side / 2, side, side);
  }
}

function drawWorld(targets) {
  const f = focal(), w = view.width, h = view.height;
  ctx.fillStyle = '#16191d'; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = '#2a2f36'; ctx.lineWidth = 1; ctx.beginPath();
  const line = points => {
    let open = false;
    for (const [yaw, pitch] of points) {
      const s = project(yaw, pitch, f);
      if (!s) { open = false; continue; }
      if (open) ctx.lineTo(s[0], s[1]); else ctx.moveTo(s[0], s[1]);
      open = true;
    }
  };
  const base = Math.round(P.yaw / 15) * 15;
  for (let yaw = base - 90; yaw <= base + 90; yaw += 15) line(Array.from({length: 13}, (_, i) => [yaw, -60 + i * 10]));
  for (let pitch = -60; pitch <= 60; pitch += 15) line(Array.from({length: 19}, (_, i) => [base - 90 + i * 10, pitch]));
  ctx.stroke();
  for (const t of targets) {
    const s = project(t.yaw, t.pitch, f);
    if (!s) continue;
    const circle = (radius, colour) => {
      ctx.fillStyle = colour;
      ctx.beginPath(); ctx.arc(s[0], s[1], Math.max(2, Math.tan(radius * Math.PI / 180) * f / s[2]), 0, 7); ctx.fill();
    };
    if (t.person) { drawPerson(t, f); continue; }
    if (t.bomb) { drawBomb(t, s, f); continue; }
    circle(t.radius, t.colour || '#ff5c5c');
    if (t.armour) drawArmour(t, s, f);
    if (t.inner) circle(t.inner, '#ffffff');
  }
  if (P.round?.drill.wall) for (const wall of P.round.drill.wall.walls) drawWall({...wall, head: P.round.drill.wall.head}, f);
  drawCrosshair(ctx, w / 2, h / 2);
}
function shape(corners, colour, f) {
  const points = corners.map(([yaw, pitch]) => project(yaw, pitch, f));
  if (points.some(p => !p)) return;
  ctx.fillStyle = colour; ctx.beginPath();
  points.forEach(p => ctx.lineTo(p[0], p[1]));
  ctx.fill();
}
// Armour: a steel ring while it has more than one hit left, and a white dot per hit left.
function drawArmour(t, s, f) {
  const r = Math.tan(t.radius * Math.PI / 180) * f / s[2], dot = Math.max(3, r * 0.22);
  if (t.hp > 1) {
    ctx.strokeStyle = '#cfd6de'; ctx.lineWidth = Math.max(2, r * 0.2);
    ctx.beginPath(); ctx.arc(s[0], s[1], r, 0, 7); ctx.stroke();
  }
  ctx.fillStyle = '#ffffff';
  for (let i = 0; i < t.hp; i++) {
    ctx.beginPath(); ctx.arc(s[0] + (i - (t.hp - 1) / 2) * dot * 3, s[1] - r - dot * 2.5, dot, 0, 7); ctx.fill();
  }
}
// A dark bomb with a ring that empties as its timer runs down, and the seconds left.
// Easy bombs change colour: green, then yellow, then red for the last second.
const BOMB_COLOURS = {green: ['#1d4a2c', '#5fd47a'], yellow: ['#4f4214', '#ffd84d'], red: ['#5a1f24', '#ff5c5c']};
function drawBomb(t, s, f) {
  const r = Math.tan(t.radius * Math.PI / 180) * f / s[2], share = L.bombRing(t.left);
  const [fill, ring] = t.colours ? BOMB_COLOURS[L.bombColour(t.left)] : [t.left <= 1000 ? '#4a2226' : '#2d323a', '#ff5c5c'];
  ctx.fillStyle = fill;
  ctx.beginPath(); ctx.arc(s[0], s[1], r, 0, 7); ctx.fill();
  ctx.strokeStyle = ring; ctx.lineWidth = Math.max(2, r * 0.18);
  ctx.beginPath(); ctx.arc(s[0], s[1], r * 0.86, -Math.PI / 2, -Math.PI / 2 + share * Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = `600 ${Math.round(r * 0.8)}px "Segoe UI", sans-serif`;
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText((Math.max(0, t.left) / 1000).toFixed(1), s[0], s[1] + 1);
}
// A simple standing figure; t is the centre of its head.
function drawPerson(t, f) {
  const p = L.PERSON, box = (half, top, bottom, colour) =>
    shape([[t.yaw - half, t.pitch + top], [t.yaw + half, t.pitch + top], [t.yaw + half, t.pitch + bottom], [t.yaw - half, t.pitch + bottom]], colour, f);
  box(p.legHalf, p.bodyBottom, p.feet, '#4c5562');
  box(p.bodyHalf, p.bodyTop, p.bodyBottom, '#6f7b8c');
  box(0.3, p.bodyTop + 0.15, p.bodyTop - 0.1, '#6f7b8c');  // neck
  const s = project(t.yaw, t.pitch, f);
  if (!s) return;
  ctx.fillStyle = '#e0b48c'; ctx.beginPath();
  ctx.arc(s[0], s[1], Math.tan(p.head * Math.PI / 180) * f / s[2], 0, 7); ctx.fill();
}
// Drawn over the target, so it really is hidden until it steps out. The pale line marks head height.
function drawWall({edge, side, head}, f) {
  const far = edge + side * 40;
  shape([[edge, -32], [edge, 32], [far, 32], [far, -32]], '#30353d', f);
  shape([[edge, head - 0.15], [edge, head + 0.15], [edge + side * 12, head + 0.15], [edge + side * 12, head - 0.15]], '#6d7480', f);
}

/* drills */
const rand = (low, high) => low + Math.random() * (high - low);
function onScreen(yaw, pitch) {
  const s = project(yaw, pitch, focal()), margin = view.height * 0.08;
  return !!s && s[0] > margin && s[0] < view.width - margin && s[1] > margin && s[1] < view.height - margin;
}
// Tries until every target fits on screen as things stand, or settles for the close fallback.
function fitted(make, fallback) {
  for (let tries = 0; tries < 60; tries++) {
    const targets = make();
    if (targets.every(t => onScreen(t.yaw, t.pitch))) return targets;
  }
  return fallback();
}
class Flick {
  constructor({radius, armour}) {
    this.radius = radius; this.armour = !!armour; this.hits = this.clicks = this.onTarget = 0; this.trials = []; this.wait = 0; this.target = null;
  }
  spawn(now) {
    const side = Math.random() < 0.5 ? -1 : 1;
    [this.target] = fitted(
      () => [{yaw: P.yaw + rand(8, 60) * side, pitch: P.pitch * 0.8 + rand(-12, 12), radius: this.radius}],
      () => [{yaw: P.yaw + 8 * side, pitch: P.pitch, radius: this.radius}]);
    this.start = {yaw: P.yaw, pitch: P.pitch}; this.born = now; this.samples = [[now, P.yaw, P.pitch]]; this.misses = 0;
    if (this.armour) { const hp = 1 + Math.floor(Math.random() * 3); Object.assign(this.target, {armour: true, hp, full: hp}); }
  }
  finish(now, hit) {
    this.trials.push({hit, ms: now - this.born, side: this.target.yaw < this.start.yaw ? 'left' : 'right',
      ...L.analyseFlick(this.samples, this.start, this.target, this.radius)});
    this.target = null; this.wait = now + rand(200, 500);
  }
  tick(now) {
    if (!this.target && now >= this.wait) this.spawn(now);
    if (this.target && now - this.born > FLICK_TIMEOUT + ARMOUR_TIME * ((this.target.full || 1) - 1)) { Sound.miss(); this.finish(now, false); }
    return this.target ? [this.target] : [];
  }
  move(now) { if (this.target) this.samples.push([now, P.yaw, P.pitch]); }
  click(now) {
    if (!this.target) return;
    this.clicks++;
    if (angleTo(this.target) <= this.radius) {
      this.onTarget++;
      if (this.target.armour && --this.target.hp > 0) { Sound.dink(); return; }  // armour soaked it
      this.hits++; Sound.hit(); this.finish(now, true);
    }
    else Sound.miss();
  }
  hud() { return `Hits ${this.hits}`; }
  result(seconds) {
    const t = this.trials, share = key => t.length ? t.filter(x => x[key]).length / t.length : 0;
    const time = side => { const list = t.filter(x => x.hit && x.side === side); return list.length ? list.reduce((a, x) => a + x.ms, 0) / list.length : 0; };
    return {score: L.flickScore(this.hits, this.clicks, seconds, this.onTarget), over: share('over'), under: share('under'),
      corrections: t.length ? t.reduce((a, x) => a + x.corrections, 0) / t.length : 0, left: time('left'), right: time('right')};
  }
}
class Switch {
  constructor() { this.hits = this.clicks = 0; this.targets = []; this.samples = []; this.trials = []; }
  tick(now) {
    if (!this.targets.length) {
      const side = Math.random() < 0.5 ? -1 : 1;
      const group = (distance, spread, pitch) => {
        const yaw = P.yaw + distance * side;
        return Array.from({length: 3}, (_, i) => ({yaw: yaw + (i - 1) * spread, pitch: pitch + rand(-3, 3), radius: SWITCH_RADIUS}));
      };
      this.targets = fitted(() => group(rand(10, 30), rand(5, 9), P.pitch * 0.8 + rand(-6, 6)), () => group(0, 5, P.pitch));
      this.mark(now);
    }
    return this.targets;
  }
  mark(now) { this.start = {yaw: P.yaw, pitch: P.pitch}; this.samples = [[now, P.yaw, P.pitch]]; }
  move(now) { this.samples.push([now, P.yaw, P.pitch]); }
  click(now) {
    this.clicks++;
    const hit = this.targets.find(t => angleTo(t) <= SWITCH_RADIUS);
    if (hit) {
      this.hits++; Sound.hit();
      this.trials.push(L.analyseFlick(this.samples, this.start, hit, SWITCH_RADIUS));
      this.targets = this.targets.filter(t => t !== hit);
      this.mark(now);
    } else Sound.miss();
  }
  hud() { return `Hits ${this.hits}`; }
  result(seconds) {
    const t = this.trials, share = key => t.length ? t.filter(x => x[key]).length / t.length : 0;
    return {score: L.flickScore(this.hits, this.clicks, seconds), over: share('over'), under: share('under')};
  }
}
class Track {
  constructor({speed, radius = TRACK_RADIUS, flipLow = 250, flipHigh = 900}) {
    Object.assign(this, {speed, radius, flipLow, flipHigh});
    this.on = this.total = this.behind = this.ahead = 0; this.target = null; this.last = 0;
    this.turned = null; this.reactions = []; this.aimSpeed = 0; this.lastYaw = null;
  }
  // Reaction time runs from the reversal until your aim is clearly moving the new way.
  turn(now, way) { this.target.way = way; this.turned = now; }
  watch(now, elapsed) {
    if (this.lastYaw !== null && elapsed > 0) this.aimSpeed = (this.aimSpeed + (P.yaw - this.lastYaw) / elapsed * 1000) / 2;
    this.lastYaw = P.yaw;
    if (this.turned !== null && this.aimSpeed * this.target.way > this.speed * 0.3) {
      const ms = now - this.turned;
      if (ms >= 80) this.reactions.push(ms);  // any faster is a guess, not a reaction
      this.turned = null;
    }
  }
  tick(now) {
    if (!this.target) {
      this.target = {yaw: P.yaw, pitch: P.pitch, radius: this.radius, way: 1}; this.flip = now + 500; this.last = now;
    }
    const t = this.target, elapsed = now - this.last, dt = Math.min(elapsed, 50) / 1000; this.last = now;
    if (now >= this.flip) { this.turn(now, -t.way); this.flip = now + rand(this.flipLow, this.flipHigh); }
    if (!onScreen(t.yaw + t.way * this.speed * dt, t.pitch)) {  // back into view
      const way = Math.sign(P.yaw - t.yaw) || 1;
      if (way !== t.way) this.turn(now, way);
    }
    this.watch(now, elapsed);
    t.yaw += t.way * this.speed * dt;
    if (angleTo(t) <= this.radius) this.on += dt;
    else if ((t.yaw - P.yaw) * t.way > 0) this.behind += dt;
    else this.ahead += dt;
    this.total += dt;
    return [t];
  }
  move() {} click() {}
  hud() { return `On target ${this.total ? Math.round(this.on / this.total * 100) : 0}%`; }
  result() {
    const off = this.behind + this.ahead;
    return {score: this.total ? this.on / this.total * 100 : 0, behind: off ? this.behind / off : 0, ahead: off ? this.ahead / off : 0,
      reaction: L.median(this.reactions)};
  }
}
class Rings extends Track {
  constructor(info) { super(info); this.inner = info.inner; this.white = 0; }
  tick(now) {
    const before = this.total, [t] = super.tick(now);
    t.inner = this.inner;
    if (angleTo(t) <= this.inner) this.white += this.total - before;
    return [t];
  }
  points() { return L.ringScore(this.on - this.white, this.white); }
  hud() { return `Points ${Math.round(this.points())}`; }
  result() {
    const share = value => this.total ? value / this.total : 0;
    return {...super.result(), score: this.points(), white: share(this.white), red: share(this.on - this.white)};
  }
}
class Peek {
  constructor({radius, pattern, peeks, armour}) {
    Object.assign(this, {radius, pattern, count: peeks, armour: !!armour});
    this.onTarget = 0;
    this.hits = this.clicks = this.peeks = 0; this.times = []; this.wall = null; this.target = null;
  }
  // Single walls move to a new spot each peek. The double's two walls stay put for the round,
  // with a gap between them, and each peek comes from one edge or the other.
  ready(now) {
    if (this.pattern === 'double') {
      if (!this.wall) {
        const gap = rand(16, 22);
        this.wall = {head: rand(-3, 3), walls: [{edge: P.yaw - gap / 2, side: -1}, {edge: P.yaw + gap / 2, side: 1}]};
      }
      this.from = this.wall.walls[Math.random() < 0.5 ? 0 : 1];
    } else {
      const side = Math.random() < 0.5 ? -1 : 1;
      this.wall = {head: rand(-4, 4), walls: [{edge: P.yaw + side * rand(2, 8), side}]};
      this.from = this.wall.walls[0];
    }
    this.target = null; this.opens = now + rand(900, 2400); this.hp = this.armour ? 1 + Math.floor(Math.random() * 3) : 1;
    // Armoured peeks never pause; tougher ones swing wider instead, which gives the extra time.
    const pattern = this.armour ? 'swing' : this.pattern === 'double' ? 'wide' : this.pattern;
    this.path = L.peekPath(pattern, Math.random, ARMOUR_TIME * (this.hp - 1));
  }
  played() { this.peeks++; if (this.peeks >= this.count) this.finished = true; }
  tick(now) {
    if (!this.wall) this.ready(now);
    if (now < this.opens) return [];
    const open = now - this.opens;
    const out = L.along(this.path, open);
    if (out === null) { this.played(); Sound.miss(); callout('MISS'); this.ready(now); return []; }  // it got away
    const {edge, side} = this.from;
    this.target = {yaw: edge - side * (out - this.radius), pitch: this.wall.head, radius: this.radius, armour: this.armour, hp: this.hp};
    return [this.target];
  }
  move() {}
  click(now) {
    this.clicks++;
    const {edge = 0, side = 1} = this.from || {};
    const clear = this.target && (this.target.yaw - edge) * side < 0;  // the wall still covers it otherwise
    if (clear && angleTo(this.target) <= this.radius) {
      this.onTarget++;
      if (this.armour && --this.hp > 0) { Sound.dink(); return; }  // armour soaked it
      this.hits++; this.times.push(now - this.opens); Sound.hit(); this.played(); this.ready(now);
    } else Sound.miss();
  }
  hud() { return `Won ${this.hits} of ${this.peeks}   Peek ${Math.min(this.peeks + 1, this.count)} of ${this.count}`; }
  result() {
    return {score: L.peekScore(this.hits, this.peeks, this.clicks, this.onTarget), won: this.hits, peeks: this.peeks, peekMs: L.median(this.times)};
  }
}
// A 5 by 4 grid straight ahead, about 28 by 17 degrees. Three spots are filled at a time.
class Grid {
  constructor({radius}) {
    this.radius = radius; this.hits = this.clicks = 0; this.trials = []; this.targets = null;
    this.spots = [];
    for (let column = 0; column < 5; column++) for (let row = 0; row < 4; row++)
      this.spots.push({yaw: (column - 2) * 7, pitch: (row - 1.5) * 5.5, radius});
  }
  fill(except) {
    const free = this.spots.filter(s => !this.targets.includes(s) && s !== except);
    this.targets.push(free[Math.floor(Math.random() * free.length)]);
  }
  tick(now) {
    if (!this.targets) {
      this.targets = [];
      for (let i = 0; i < 3; i++) this.fill();
      this.mark(now);
    }
    return this.targets;
  }
  mark(now) { this.start = {yaw: P.yaw, pitch: P.pitch}; this.samples = [[now, P.yaw, P.pitch]]; }
  move(now) { this.samples.push([now, P.yaw, P.pitch]); }
  click(now) {
    this.clicks++;
    const hit = this.targets.find(t => angleTo(t) <= this.radius);
    if (!hit) { Sound.miss(); return; }
    this.hits++; Sound.hit();
    this.trials.push(L.analyseFlick(this.samples, this.start, hit, this.radius));
    this.targets = this.targets.filter(t => t !== hit);
    this.fill(hit);  // never straight back in the same spot
    this.mark(now);
  }
  hud() { return `Hits ${this.hits}`; }
  result(seconds) {
    const t = this.trials, share = key => t.length ? t.filter(x => x[key]).length / t.length : 0;
    return {score: L.flickScore(this.hits, this.clicks, seconds), over: share('over'), under: share('under'),
      corrections: t.length ? t.reduce((a, x) => a + x.corrections, 0) / t.length : 0};
  }
}
// Flick at characters: any part counts as a hit, the head counts three times.
class Heads extends Flick {
  constructor() { super({radius: L.PERSON.head}); this.heads = this.bodies = 0; }
  spawn(now) {
    const side = Math.random() < 0.5 ? -1 : 1, standing = t => [t, {yaw: t.yaw, pitch: t.pitch + L.PERSON.feet}];
    [this.target] = fitted(
      () => standing({yaw: P.yaw + rand(8, 50) * side, pitch: P.pitch * 0.8 + rand(-4, 8), radius: this.radius, person: true}),
      () => standing({yaw: P.yaw + 8 * side, pitch: P.pitch + 3, radius: this.radius, person: true}));
    this.start = {yaw: P.yaw, pitch: P.pitch}; this.born = now; this.samples = [[now, P.yaw, P.pitch]];
  }
  click(now) {
    if (!this.target) return;
    this.clicks++;
    const part = L.zone(P.yaw - this.target.yaw, P.pitch - this.target.pitch);
    if (!part) { Sound.miss(); return; }
    if (part === 'head') { this.heads++; Sound.hit(); } else { this.bodies++; Sound.body(); }
    this.hits++; this.finish(now, true);
  }
  hud() { return `Heads ${this.heads}  Body ${this.bodies}`; }
  result(seconds) {
    const hits = this.heads + this.bodies;
    return {...super.result(seconds), score: L.headScore(this.heads, this.bodies, this.clicks, seconds),
      headshots: hits ? this.heads / hits : 0};
  }
}
// Targets thrown up in arcs from below the screen, in any direction across it.
const FRUIT = ['#ff5c5c', '#ffb02e', '#ffe14d', '#7ddc6f', '#c983ff'];
class Toss {
  constructor({radius}) { this.radius = radius; this.items = []; this.hits = this.clicks = this.dropped = 0; this.next = 0; this.last = null; }
  launch(now) {
    const count = Math.random() < 0.25 ? 2 + Math.floor(Math.random() * 2) : 1;
    for (let i = 0; i < count; i++) {
      const yaw = rand(-28, 28), rise = rand(25, 55), up = Math.sqrt(2 * L.GRAVITY * rise), flight = 2 * up / L.GRAVITY;
      const room = (40 - Math.abs(yaw)) / flight, across = Math.min(rand(4, 20), room + 2 * Math.abs(yaw) / flight);
      const way = Math.random() < 0.8 ? -Math.sign(yaw) || 1 : Math.sign(yaw);  // mostly across the screen
      this.items.push({yaw, pitch: L.FLOOR, across: way * Math.min(across, way === Math.sign(yaw) ? room : across), up,
        radius: this.radius, colour: FRUIT[Math.floor(Math.random() * FRUIT.length)]});
    }
    this.next = now + rand(550, 1300);
  }
  tick(now) {
    const dt = this.last === null ? 0 : Math.min(now - this.last, 50) / 1000;
    this.last = now;
    if (now >= this.next) this.launch(now);
    for (const t of this.items) { t.yaw += t.across * dt; t.up -= L.GRAVITY * dt; t.pitch += t.up * dt; }
    const fallen = this.items.filter(t => t.up < 0 && t.pitch < L.FLOOR);
    if (fallen.length) { this.dropped += fallen.length; Sound.miss(); this.items = this.items.filter(t => !fallen.includes(t)); }
    return this.items;
  }
  move() {}
  click() {
    this.clicks++;
    const hit = this.items.find(t => angleTo(t) <= t.radius);
    if (!hit) { Sound.miss(); return; }
    this.hits++; Sound.hit(); this.items = this.items.filter(t => t !== hit);
  }
  hud() { return `Hit ${this.hits}   Fell ${this.dropped}`; }
  result(seconds) {
    return {score: L.catchScore(this.hits, this.dropped, this.clicks, seconds), caught: this.hits, dropped: this.dropped};
  }
}
// Bombs with countdowns. Steady keeps five going; batch sends 3 to 5 that must be cleared soonest first.
// In arcade runs, clearing enough bombs adds one more (see L.bombBonus): steady keeps one more
// going, and in-order batches get one bigger. Capped so the screen never fills up.
const BOMB_MOST = 12;
class Bombs {
  constructor({radius, batch, timers, gap, colours, lives}) {
    Object.assign(this, {radius, batch, low: timers[0], high: timers[1], spacing: gap || 0, colours: !!colours, lives});
    this.bombs = []; this.defused = this.exploded = this.clicks = this.wrong = 0; this.started = false; this.pause = 0;
  }
  bonus() { return this.lives ? L.bombBonus(this.defused) : 0; }
  place(now, seconds) {
    let spot;
    for (let tries = 0; tries < 80; tries++) {
      spot = {yaw: rand(-22, 22), pitch: rand(-10, 14)};
      if (this.bombs.every(b => Math.hypot(b.yaw - spot.yaw, b.pitch - spot.pitch) >= 6)) break;
    }
    this.bombs.push({...spot, radius: this.radius, bomb: true, colours: this.colours, ends: now + seconds * 1000, left: seconds * 1000});
  }
  fill(now) {  // steady: keep the board topped up
    while (this.bombs.length < Math.min(5 + this.bonus(), BOMB_MOST)) this.place(now, rand(this.low, this.high));
  }
  wave(now) {
    const count = Math.min(3 + Math.floor(Math.random() * 3) + this.bonus(), BOMB_MOST);
    // Big batches squeeze the spacing so every timer still fits between the level's low and high.
    const spacing = Math.min(this.spacing, (this.high - this.low) / (count - 1));
    for (const seconds of L.batchTimers(count, Math.random, this.low, this.high, spacing)) this.place(now, seconds);
  }
  tick(now) {
    if (!this.started) {
      this.started = true;
      if (this.batch) this.wave(now); else this.fill(now);
    }
    for (const b of this.bombs) b.left = b.ends - now;
    const gone = this.bombs.filter(b => b.left <= 0);
    if (gone.length) {
      this.exploded += gone.length; Sound.boom();
      if (this.lives && this.exploded >= this.lives) this.finished = true;
      this.bombs = this.bombs.filter(b => !gone.includes(b));
      if (!this.batch) this.fill(now);
    }
    if (this.batch && !this.bombs.length) {  // a short pause between batches
      if (!this.pause) this.pause = now + 600;
      else if (now >= this.pause) { this.pause = 0; this.wave(now); }
    }
    return this.bombs;
  }
  move() {}
  click(now) {
    this.clicks++;
    const hit = this.bombs.find(b => angleTo(b) <= b.radius);
    if (!hit) { Sound.miss(); return; }
    const first = this.bombs.reduce((a, b) => (b.ends < a.ends ? b : a));
    if (this.batch && hit !== first) { this.wrong++; Sound.miss(); return; }
    const before = this.bonus();
    this.defused++; Sound.hit();
    this.bombs = this.bombs.filter(b => b !== hit);
    if (this.bonus() > before && 5 + before < BOMB_MOST) callout('+1 BOMB', '#ffd84d');
    if (!this.batch) this.fill(now);
  }
  hud() {
    const level = Math.min(this.bonus(), BOMB_MOST - 5) + 1;  // stops once the board is full
    return this.lives ? `Cleared ${this.defused}   Level ${level}` : `Cleared ${this.defused}   Exploded ${this.exploded}`;
  }
  strikes() { return this.lives ? [Math.min(this.exploded, this.lives), this.lives] : null; }
  result(seconds) {
    const score = this.lives ? this.defused : L.catchScore(this.defused, this.exploded, this.clicks, seconds);
    return {score, defused: this.defused, exploded: this.exploded,
      ...(this.batch ? {wrong: this.wrong} : {})};
  }
}
const MAKERS = {flick: Flick, switch: Switch, track: Track, rings: Rings, peek: Peek, grid: Grid, heads: Heads, toss: Toss, bombs: Bombs};

function lock() {
  const request = view.requestPointerLock({unadjustedMovement: true});
  // Without raw input Windows pointer settings would change the feel, so say so.
  request?.catch?.(() => {
    P.smoothed = true;
    view.requestPointerLock()?.catch?.(() => { closePlay(); show('setup'); });
  });
}
function message(title, detail, ...buttons) {
  $('notice').replaceChildren(el('b', {textContent: title}), el('div', {className: 'muted', textContent: detail}), ...buttons);
}
const playButton = (textContent, onclick, className = '') => el('button', {textContent, onclick, className, style: 'pointer-events:auto'});
// Big words near the bottom of the screen, gone after half a second.
function callout(text, colour = '#ff5c5c') {
  const box = $('callout');
  box.textContent = text; box.style.color = colour; box.classList.add('show');
  clearTimeout(callout.timer);
  callout.timer = setTimeout(() => box.classList.remove('show'), 500);
}
// One X per life: hollow while you still have it, filled once a bomb has exploded.
function showStrikes(strikes) {
  const key = strikes ? strikes.join('/') : '';
  if ($('strikes').dataset.key === key) return;
  $('strikes').dataset.key = key;
  $('strikes').replaceChildren(...(strikes ? Array.from({length: strikes[1]}, (_, i) =>
    el('span', {className: i < strikes[0] ? 'used' : '', textContent: 'X'})) : []));
}
function closePlay() {
  showStrikes(null);
  $('callout').classList.remove('show');
  $('play').hidden = true;
  $('notice').replaceChildren();
  view.onclick = null;
  P.round = null; P.onMove = P.onClick = null;
  if (document.pointerLockElement) document.exitPointerLock();
}
// Runs each {type, cm} in order. label hides the sensitivity during finder sessions,
// and afterRound records each finished round before it is saved.
function runRounds(queue, finished, label, afterRound) {
  $('play').hidden = false; fit();
  let index = 0;
  const results = [];
  const next = () => {
    if (index >= queue.length) { closePlay(); finished(results); return; }
    const item = queue[index], name = label ? label(index) : DRILLS[item.type].name;
    drawWorld([]);
    const warning = P.smoothed ? ' Raw mouse input is off, so turn off Enhance pointer precision in Windows.' : '';
    message(name, `${DRILLS[item.type].about} Click to start. Esc leaves.${warning}`,
      playButton(afterRound ? 'Save and leave' : 'Leave', () => P.abandon()));
    $('hud').textContent = `${index + 1} of ${queue.length}`;
    view.onclick = () => { view.onclick = null; Sound.wake(); P.waiting = {item, name}; lock(); };
  };
  // Finder sessions skip this, because seeing a score would spoil the blind test.
  const review = (r, item, earlier) => {
    const {score, line, tip} = L.summary(r, earlier);
    drawWorld([]);
    $('hud').textContent = DRILLS[r.type].name;
    const last = index >= queue.length;
    message(`Score ${score}`, `${line} ${tip}`,
      ...(last ? [playButton('Play again', () => { queue.push(item); next(); })] : []),
      playButton(last ? 'Done' : 'Next', next, 'primary'));
  };
  P.begin = ({item, name}) => {
    showStrikes(null);
    message('', '');
    let shown = 0;
    P.perCount = L.degPerCount(item.cm, settings.dpi, settings.scale);
    P.yaw = 0; P.pitch = 0;
    const info = DRILLS[item.type], drill = new MAKERS[info.kind](info);
    // Arcade runs and peek rounds end on their own (lives lost, or peeks played), not on the clock.
    const start = performance.now() + COUNTDOWN, end = info.lives || info.peeks ? Infinity : start + L.SECONDS[info.kind] * 1000;
    P.round = {drill};
    const frame = () => {
      if (!P.round || P.round.drill !== drill) return;
      const now = performance.now();
      if (now < start) {
        drawWorld([]);
        const count = Math.ceil((start - now) / 1000);
        if (count !== shown) { shown = count; Sound.tick(); }
        $('hud').textContent = `${name}: ${count}`;
      } else if (now < end && !drill.finished) {
        if (shown) { shown = 0; Sound.go(); }
        drawWorld(drill.tick(now));
        const clock = info.peeks ? '' : `   ${info.lives ? Math.floor((now - start) / 1000) : Math.ceil((end - now) / 1000)}s`;
        $('hud').textContent = drill.hud() + clock;
        showStrikes(drill.strikes?.());
      } else {
        const seconds = Math.min(now, end) / 1000 - start / 1000;
        const r = {t: Date.now(), type: item.type, cm: item.cm, ...drill.result(seconds), ...(info.lives ? {survived: seconds} : {})};
        const earlier = training().filter(old => old.type === r.type);
        rounds.push(r); results.push(r); afterRound?.(r); remember();
        Sound.end();
        showStrikes(drill.strikes?.() || null);  // an arcade run's end screen keeps all three X's showing
        P.round = null; index++;
        if (document.pointerLockElement) document.exitPointerLock();
        if (afterRound) next(); else review(r, item, earlier);
        return;
      }
      requestAnimationFrame(frame);
    };
    P.live = () => performance.now() >= start;
    requestAnimationFrame(frame);
  };
  P.abandon = () => { closePlay(); finished(results, true); };
  next();
}
document.addEventListener('pointerlockchange', () => {
  if (document.pointerLockElement === view) {
    if (P.waiting) { const w = P.waiting; P.waiting = null; P.begin(w); }
    return;
  }
  if (P.round?.drill.lives && P.live()) { P.round.drill.finished = true; return; }  // Esc ends an arcade run, and it still counts
  if (P.round) { P.round = null; P.abandon(); }  // Esc mid-round: that round isn't counted
  else if (P.onMove) { closePlay(); show('setup'); }  // Esc during the mouse check
});
document.addEventListener('keydown', e => {  // while locked, the browser handles Esc itself
  if (e.key === 'Escape' && !$('play').hidden && !document.pointerLockElement) P.abandon();
});
document.addEventListener('mousemove', e => {
  if (P.onMove) return P.onMove(e);
  if (!P.round) return;
  P.yaw += e.movementX * P.perCount;
  P.pitch = Math.max(-80, Math.min(80, P.pitch - e.movementY * P.perCount));
  if (P.live()) P.round.drill.move(performance.now());
});
document.addEventListener('mousedown', e => {
  if (P.onClick) return P.onClick(e);
  if (P.round && P.live() && e.button === 0) P.round.drill.click(performance.now());
});

/* blind finder session */
function startFinder() {
  if (!draft) {
    const plan = L.plan(sessions, currentCm()), queue = [];
    plan.cms.forEach(cm => queue.push({type: 'flick', cm}, {type: 'track', cm}));
    draft = {t: Date.now(), stage: plan.stage, queue, rounds: []};
    remember();
  }
  const done = draft.rounds.length, letters = 'ABCDE';
  runRounds(draft.queue.slice(done), () => {
    if (draft.rounds.length === draft.queue.length) {
      sessions.push({t: draft.t, stage: draft.stage, rounds: draft.rounds});
      draft = null;
      remember();
    }
    show('finder');
  }, index => `Sensitivity ${letters[Math.floor((index + done) / 2)]}`,
  r => { r.finder = true; draft.rounds.push({type: r.type, cm: r.cm, score: r.score}); });
}

/* mouse check: compares real distance with the DPI you entered */
function startCalibration() {
  $('play').hidden = false; fit(); drawWorld([]);
  $('hud').textContent = '';
  let counts = 0;
  message('Mouse check', 'Hold a ruler by the mouse. Click, move right exactly 10 cm, then click again.');
  view.onclick = () => { view.onclick = null; lock(); };
  P.waiting = null;
  P.abandon = () => { closePlay(); show('setup'); };
  const stop = () => {
    P.onMove = P.onClick = null;
    const scale = settings.dpi * 10 / 2.54 / counts;
    closePlay();
    if (counts > 0 && scale > 0.5 && scale < 2) { settings.scale = scale; remember(); }
    else alert('That movement looks wrong, so nothing was changed. Check your DPI and try again.');
    show('setup');
  };
  document.addEventListener('pointerlockchange', function ready() {
    document.removeEventListener('pointerlockchange', ready);
    message('Move right exactly 10 cm', 'Then click.');
    P.onMove = e => { counts += e.movementX; };
    P.onClick = stop;
  });
}

// A stuck database must never leave a blank window, so opening doesn't wait for long.
// A copy that turns up after that is still used.
// The launchers open the page with ?window=app; without it, someone double-clicked index.html.
if (!new URLSearchParams(location.search).has('window')) {
  $('tab-note').hidden = false;
  $('tab-note-hide').onclick = () => { $('tab-note').hidden = true; };
}
let opened = false;
const open = () => { if (!opened) { opened = true; show('setup'); } };
setTimeout(open, 1500);
Vault.read().catch(() => null).then(copy => {
  const recovered = recover(copy);
  if (recovered && opened && $('play').hidden) show('setup');
  open();
});
