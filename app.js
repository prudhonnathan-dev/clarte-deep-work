(function () {
  'use strict';

  /* =========================================================================
     1. CONSTANTES, DOMAINES & CONFIGURATION ADAPTATIVE
     ========================================================================= */
  const STORAGE_KEY = 'clarte_deepwork_v2';
  const LEGACY_STORAGE_KEY = 'clarte_deepwork_v1';
  const RING_CIRCUMFERENCE = 2 * Math.PI * 112; // 703.72

  const CATEGORIES = [
    { id: 'creation', label: 'Création', color: '#E26B41' },
    { id: 'code', label: 'Code', color: '#2460E6' },
    { id: 'etude', label: 'Étude', color: '#0E9A72' },
    { id: 'ecriture', label: 'Écriture', color: '#0F84CC' },
    { id: 'strategie', label: 'Stratégie', color: '#D97706' }
  ];

  const FOCUS_LEVELS = {
    1: {
      name: 'Dispersé',
      baseFocus: 20,
      baseBreak: 5,
      themeColor: '#E26B41',
      grad: ['#F7A072', '#E26B41'],
      tip: 'Micro-bloc de {m} min pour franchir la résistance sans friction, suivi de {b} min de vraie respiration.'
    },
    2: {
      name: 'Stable',
      baseFocus: 35,
      baseBreak: 7,
      themeColor: '#0F84CC',
      grad: ['#49BDF8', '#0F84CC'],
      tip: 'Cadence claire de {m} min idéale pour avancer avec constance, suivie de {b} min de pause.'
    },
    3: {
      name: 'Concentré',
      baseFocus: 50,
      baseBreak: 10,
      themeColor: '#0E9A72',
      grad: ['#34D399', '#0E9A72'],
      tip: 'Bloc profond de {m} min suivi de {b} min de coupure pour consolider ta mémoire de travail.'
    },
    4: {
      name: 'En Flow',
      baseFocus: 75,
      baseBreak: 15,
      themeColor: '#2460E6',
      grad: ['#60A5FA', '#2460E6'],
      tip: 'Grande plongée de {m} min — clique sur « +10 min (Flow) » si ton élan se prolonge.'
    }
  };

  const BREAK_GRAD = ['#FBBF24', '#D97706'];
  const BREAK_THEME_COLOR = '#D97706';

  const BREAK_RITUALS = [
    'Regarde un point lointain à plus de 6 mètres pendant 20 secondes (règle 20-20-20).',
    'Bois un grand verre d’eau et relâche lentement tes épaules loin des écrans.',
    'Laisse ton esprit vagabonder sans consulter ton téléphone : c’est là que les idées mûrissent.',
    'Fais quelques pas et étire la nuque pour réoxygéner ton attention avant le prochain bloc.'
  ];

  const SOUND_PRESETS = {
    rain_cafe: { rain: 58, brown: 0, cafe: 45, forest: 0, binaural: 0, label: 'Café pluvieux' },
    deep_cocoon: { rain: 28, brown: 68, cafe: 0, forest: 0, binaural: 0, label: 'Cocon brun' },
    focus_40: { rain: 22, brown: 40, cafe: 0, forest: 0, binaural: 38, label: 'Focus 40 Hz' },
    silence: { rain: 0, brown: 0, cafe: 0, forest: 0, binaural: 0, label: 'Silence' }
  };

  /* =========================================================================
     2. UTILITAIRES DE DATES & SEMAINES
     ========================================================================= */
  function toDateKey(date) {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  function getWeekDates(weekOffset = 0) {
    const now = new Date();
    const day = now.getDay(); // 0 = Dim, 1 = Lun
    const diffToMonday = (day === 0 ? -6 : 1 - day) + weekOffset * 7;
    const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday);
    const labels = ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'];
    const todayKey = toDateKey(now);
    const days = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      const key = toDateKey(d);
      days.push({
        key,
        label: labels[i],
        dayNum: d.getDate(),
        monthShort: d.toLocaleDateString('fr-FR', { month: 'short' }),
        isToday: key === todayKey
      });
    }
    return days;
  }

  function createSampleSessions() {
    const week = getWeekDates(0);
    const todayIdx = week.findIndex((d) => d.isToday);
    const templates = [
      [
        { intention: 'Architecture produit & spécifications', category: 'strategie', mins: 50, quality: 0.92, hour: 9, level: 3 },
        { intention: 'Développement du cœur interactif', category: 'code', mins: 60, quality: 1.0, hour: 11, level: 4 },
        { intention: 'Revue analytique de fin de journée', category: 'etude', mins: 35, quality: 0.85, hour: 15, level: 2 }
      ],
      [
        { intention: 'Conception de l’interface lumineuse', category: 'creation', mins: 75, quality: 1.0, hour: 9, level: 4 },
        { intention: 'Résolution des cas limites', category: 'code', mins: 50, quality: 0.90, hour: 14, level: 3 },
        { intention: 'Rédaction de la documentation', category: 'ecriture', mins: 45, quality: 0.90, hour: 16, level: 3 }
      ],
      [
        { intention: 'Recherche et prise de notes structurée', category: 'etude', mins: 50, quality: 0.88, hour: 10, level: 3 },
        { intention: 'Prototype fonctionnel', category: 'code', mins: 60, quality: 0.95, hour: 14, level: 4 }
      ],
      [
        { intention: 'Écriture sans distraction', category: 'ecriture', mins: 75, quality: 1.0, hour: 9, level: 4 },
        { intention: 'Optimisation & simplification', category: 'code', mins: 50, quality: 0.92, hour: 11, level: 3 },
        { intention: 'Préparation présentation', category: 'strategie', mins: 40, quality: 0.82, hour: 15, level: 2 }
      ],
      [
        { intention: 'Relecture approfondie & tests', category: 'code', mins: 50, quality: 0.90, hour: 9, level: 3 },
        { intention: 'Finalisation visuelle', category: 'creation', mins: 55, quality: 0.96, hour: 11, level: 3 }
      ],
      [
        { intention: 'Lecture longue & veille créative', category: 'etude', mins: 45, quality: 0.95, hour: 10, level: 3 }
      ],
      [
        { intention: 'Planification calme de la semaine', category: 'strategie', mins: 35, quality: 0.90, hour: 10, level: 2 }
      ]
    ];

    const sessions = [];
    let counter = 1;
    week.forEach((dayInfo, idx) => {
      if (idx > todayIdx) return;
      const list = idx === todayIdx ? templates[idx].slice(0, 1) : templates[idx];
      list.forEach((item) => {
        sessions.push({
          id: `demo_${counter++}`,
          dateKey: dayInfo.key,
          hour: item.hour,
          intention: item.intention,
          category: item.category,
          totalMinutes: item.mins,
          productiveMinutes: Math.round(item.mins * item.quality),
          quality: item.quality,
          level: item.level,
          distractions: item.quality < 0.85 ? 2 : 0,
          isDemo: true
        });
      });
    });
    return sessions;
  }

  /* =========================================================================
     3. ÉTAT PERSISTÉ & MIGRATION DOUCE
     ========================================================================= */
  function getDefaultState() {
    return {
      focusLevel: 3,
      category: 'etude',
      adaptiveDelta: 0,
      manualOffset: 0,
      dailyGoalHours: 3,
      chimeMode: 'bowl', // 'bowl' | 'harp' | 'off'
      masterVolume: 85,
      binauralHz: 40,    // 40 (Gamma) | 10 (Alpha)
      autoPauseSoundOnBreak: true,
      wakeLockEnabled: true,
      notificationsEnabled: false,
      breathPattern: '4-3-6', // '4-3-6' | '4-4-4-4'
      intention: '',
      steps: [],         // [{ id, text, done }] max 3
      soundLevels: { rain: 0, brown: 0, cafe: 0, forest: 0, binaural: 0 },
      customMix: null,
      sessions: createSampleSessions(),
      thoughts: [
        { id: 't_demo_1', text: 'Répondre au message sur le planning de mardi', done: false, isDemo: true }
      ]
    };
  }

  function loadState() {
    const defaults = getDefaultState();
    try {
      const raw = localStorage.getItem(STORAGE_KEY) || localStorage.getItem(LEGACY_STORAGE_KEY);
      if (!raw) return defaults;
      const parsed = JSON.parse(raw);
      const merged = {
        ...defaults,
        ...parsed,
        soundLevels: { ...defaults.soundLevels, ...(parsed.soundLevels || {}) },
        steps: Array.isArray(parsed.steps) ? parsed.steps.slice(0, 3) : defaults.steps,
        sessions: Array.isArray(parsed.sessions) ? parsed.sessions.map((s) => ({
          ...s,
          category: s.category || 'etude'
        })) : defaults.sessions,
        thoughts: Array.isArray(parsed.thoughts) ? parsed.thoughts : defaults.thoughts
      };
      if (parsed.chimeEnabled === false && !parsed.chimeMode) {
        merged.chimeMode = 'off';
      }
      return merged;
    } catch (e) {
      return defaults;
    }
  }

  function saveState() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // Stockage indisponible
    }
  }

  let state = loadState();

  const runtime = {
    mode: 'focus', // 'focus' | 'break'
    isRunning: false,
    totalSeconds: 50 * 60,
    remainingSeconds: 50 * 60,
    elapsedFocusedSeconds: 0,
    sessionDistractions: 0,
    endTimestamp: null,
    lastTickAt: null,
    intervalId: null,
    weekOffset: 0,
    selectedDayKey: toDateKey(new Date()),
    activeTab: 'sessions',
    zenMode: false,
    stepsOpen: state.steps.length > 0,
    breathingActive: false,
    breathingTimerId: null,
    pendingSession: null,
    selectedQuality: 0.90,
    selectedDelta: 0,
    pausedSoundForBreak: false,
    wakeLockSentinel: null,
    deferredInstallPrompt: null,
    breakRitualIdx: Math.floor(Math.random() * BREAK_RITUALS.length)
  };

  function getTodaySessions() {
    const todayKey = toDateKey(new Date());
    return state.sessions.filter((s) => s.dateKey === todayKey && !s.isDemo);
  }

  function getTargetFocusMinutes() {
    const base = FOCUS_LEVELS[state.focusLevel].baseFocus;
    return Math.min(90, Math.max(15, base + state.adaptiveDelta + state.manualOffset));
  }

  function getTargetBreakMinutes() {
    const focusMins = getTargetFocusMinutes();
    const todayBlocks = getTodaySessions().length;
    // Pause ultradienne allongée après 2+ blocs réels consécutifs
    const baseBreak = Math.min(20, Math.max(5, Math.round(focusMins / 5)));
    if (todayBlocks > 0 && todayBlocks % 2 === 0) {
      return Math.max(15, baseBreak);
    }
    return baseBreak;
  }

  /* =========================================================================
     4. MOTEUR AUDIO AMBIANT 100 % WEB AUDIO API (5 PISTES + CARILLONS)
     ========================================================================= */
  class AmbientSoundEngine {
    constructor() {
      this.ctx = null;
      this.masterGain = null;
      this.isPlaying = false;
      this.tracks = {};
      this.levels = { rain: 0, brown: 0, cafe: 0, forest: 0, binaural: 0 };
      this.masterVol = 0.85;
      this.binauralHz = 40;
      this.binauralRightOsc = null;
      this.dropletTimer = null;
      this.cafeDetailTimer = null;
      this.forestDetailTimer = null;
    }

    ensureContext() {
      if (this.ctx) {
        if (this.ctx.state === 'suspended') {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.0001;
        this.masterGain.connect(this.ctx.destination);

        this.buildRainTrack();
        this.buildBrownTrack();
        this.buildCafeTrack();
        this.buildForestTrack();
        this.buildBinauralTrack();
        return true;
      } catch (e) {
        return false;
      }
    }

    createSeamlessBuffer(seconds, generatorFn) {
      const sr = this.ctx.sampleRate;
      const length = Math.floor(sr * seconds);
      const buffer = this.ctx.createBuffer(2, length, sr);
      const fadeSamples = Math.floor(sr * 0.25);

      for (let ch = 0; ch < 2; ch++) {
        const data = buffer.getChannelData(ch);
        generatorFn(data, length, ch);
        for (let i = 0; i < fadeSamples; i++) {
          const t = i / fadeSamples;
          data[i] = data[i] * t + data[length - fadeSamples + i] * (1 - t);
        }
      }
      return buffer;
    }

    createPinkBuffer(seconds) {
      return this.createSeamlessBuffer(seconds, (data, len) => {
        let b0 = 0, b1 = 0, b2 = 0, b3 = 0, b4 = 0, b5 = 0, b6 = 0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          b0 = 0.99886 * b0 + white * 0.0555179;
          b1 = 0.99332 * b1 + white * 0.0750759;
          b2 = 0.96900 * b2 + white * 0.1538520;
          b3 = 0.86650 * b3 + white * 0.3104856;
          b4 = 0.55000 * b4 + white * 0.5329522;
          b5 = -0.7616 * b5 - white * 0.0168980;
          data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.055;
          b6 = white * 0.115926;
        }
      });
    }

    createBrownBuffer(seconds) {
      return this.createSeamlessBuffer(seconds, (data, len) => {
        let lastOut = 0.0;
        for (let i = 0; i < len; i++) {
          const white = Math.random() * 2 - 1;
          lastOut = (lastOut + 0.02 * white) / 1.02;
          data[i] = lastOut * 2.4;
        }
      });
    }

    buildRainTrack() {
      const ctx = this.ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(this.masterGain);

      const src = ctx.createBufferSource();
      src.buffer = this.createPinkBuffer(5);
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 340;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;
      lp.Q.value = 0.6;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.13;
      lfoGain.gain.value = 440;
      lfo.connect(lfoGain);
      lfoGain.connect(lp.frequency);
      lfo.start();

      src.connect(hp);
      hp.connect(lp);
      lp.connect(gain);
      src.start();

      this.tracks.rain = { gain };
    }

    buildBrownTrack() {
      const ctx = this.ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(this.masterGain);

      const src = ctx.createBufferSource();
      src.buffer = this.createBrownBuffer(6);
      src.loop = true;

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 32;

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 320;
      lp.Q.value = 0.7;

      const warmth = ctx.createBiquadFilter();
      warmth.type = 'lowshelf';
      warmth.frequency.value = 140;
      warmth.gain.value = 3;

      src.connect(hp);
      hp.connect(lp);
      lp.connect(warmth);
      warmth.connect(gain);
      src.start();

      this.tracks.brown = { gain };
    }

    buildCafeTrack() {
      const ctx = this.ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(this.masterGain);

      const pinkBuf = this.createPinkBuffer(6);

      const bed = ctx.createBufferSource();
      bed.buffer = pinkBuf;
      bed.loop = true;
      const bedLp = ctx.createBiquadFilter();
      bedLp.type = 'lowpass';
      bedLp.frequency.value = 540;
      const bedGain = ctx.createGain();
      bedGain.gain.value = 0.65;
      bed.connect(bedLp);
      bedLp.connect(bedGain);
      bedGain.connect(gain);
      bed.start();

      [
        { freq: 440, q: 2.2, lfoFreq: 0.27, depth: 0.14, base: 0.24 },
        { freq: 1120, q: 2.8, lfoFreq: 0.41, depth: 0.10, base: 0.16 }
      ].forEach((m, idx) => {
        const s = ctx.createBufferSource();
        s.buffer = pinkBuf;
        s.loop = true;
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.value = m.freq;
        bp.Q.value = m.q;

        const mg = ctx.createGain();
        mg.gain.value = m.base;

        const lfo = ctx.createOscillator();
        const lg = ctx.createGain();
        lfo.frequency.value = m.lfoFreq;
        lg.gain.value = m.depth;
        lfo.connect(lg);
        lg.connect(mg.gain);
        lfo.start();

        s.connect(bp);
        bp.connect(mg);
        mg.connect(gain);
        s.start(0, idx * 2.1);
      });

      this.tracks.cafe = { gain };
    }

    buildForestTrack() {
      const ctx = this.ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(this.masterGain);

      const src = ctx.createBufferSource();
      src.buffer = this.createPinkBuffer(6);
      src.loop = true;

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = 620;
      bp.Q.value = 0.9;

      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      lfo.frequency.value = 0.085;
      lfoGain.gain.value = 260;
      lfo.connect(lfoGain);
      lfoGain.connect(bp.frequency);
      lfo.start();

      const hp = ctx.createBiquadFilter();
      hp.type = 'highpass';
      hp.frequency.value = 280;

      src.connect(hp);
      hp.connect(bp);
      bp.connect(gain);
      src.start();

      this.tracks.forest = { gain };
    }

    buildBinauralTrack() {
      const ctx = this.ctx;
      const gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(this.masterGain);

      const merger = ctx.createChannelMerger(2);
      const baseFreq = 196; // Sol 3 chaleureux et très doux

      const oscL = ctx.createOscillator();
      oscL.type = 'sine';
      oscL.frequency.value = baseFreq;

      const oscR = ctx.createOscillator();
      oscR.type = 'sine';
      oscR.frequency.value = baseFreq + this.binauralHz;

      const subGain = ctx.createGain();
      subGain.gain.value = 0.22; // niveau doux, jamais fatigant

      oscL.connect(merger, 0, 0);
      oscR.connect(merger, 0, 1);
      merger.connect(subGain);
      subGain.connect(gain);

      oscL.start();
      oscR.start();

      this.binauralRightOsc = oscR;
      this.tracks.binaural = { gain };
    }

    setBinauralHz(hz) {
      this.binauralHz = hz;
      if (this.ctx && this.binauralRightOsc) {
        this.binauralRightOsc.frequency.setTargetAtTime(196 + hz, this.ctx.currentTime, 0.2);
      }
    }

    setMasterVolume(pct) {
      this.masterVol = Math.max(0.1, Math.min(1, pct / 100));
      if (this.ctx && this.masterGain && this.isPlaying) {
        this.masterGain.gain.setTargetAtTime(this.masterVol, this.ctx.currentTime, 0.12);
      }
    }

    startOrganicDetails() {
      this.stopOrganicDetails();

      this.dropletTimer = setInterval(() => {
        if (!this.isPlaying || !this.ctx || this.levels.rain < 0.06) return;
        if (Math.random() > 0.62) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const baseFreq = 950 + Math.random() * 1700;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(baseFreq, now);
        osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.35, now + 0.032);
        const peak = 0.014 * this.levels.rain * (0.4 + Math.random() * 0.6);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.004);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.045);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.055);
      }, 260);

      this.cafeDetailTimer = setInterval(() => {
        if (!this.isPlaying || !this.ctx || this.levels.cafe < 0.12) return;
        if (Math.random() > 0.24) return;
        const now = this.ctx.currentTime;
        const f1 = 2350 + Math.random() * 750;
        [f1, f1 * 1.47].forEach((freq, idx) => {
          const osc = this.ctx.createOscillator();
          const g = this.ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const peak = 0.007 * this.levels.cafe * (idx === 0 ? 1 : 0.45);
          g.gain.setValueAtTime(0.0001, now);
          g.gain.linearRampToValueAtTime(peak, now + 0.004);
          g.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
          osc.connect(g);
          g.connect(this.masterGain);
          osc.start(now);
          osc.stop(now + 0.25);
        });
      }, 2400);

      this.forestDetailTimer = setInterval(() => {
        if (!this.isPlaying || !this.ctx || this.levels.forest < 0.15) return;
        if (Math.random() > 0.20) return;
        const now = this.ctx.currentTime;
        const osc = this.ctx.createOscillator();
        const g = this.ctx.createGain();
        const startF = 2100 + Math.random() * 600;
        osc.type = 'sine';
        osc.frequency.setValueAtTime(startF, now);
        osc.frequency.exponentialRampToValueAtTime(startF * 1.18, now + 0.09);
        osc.frequency.exponentialRampToValueAtTime(startF * 0.96, now + 0.22);
        const peak = 0.006 * this.levels.forest;
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(peak, now + 0.04);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.26);
        osc.connect(g);
        g.connect(this.masterGain);
        osc.start(now);
        osc.stop(now + 0.30);
      }, 3200);
    }

    stopOrganicDetails() {
      clearInterval(this.dropletTimer);
      clearInterval(this.cafeDetailTimer);
      clearInterval(this.forestDetailTimer);
      this.dropletTimer = null;
      this.cafeDetailTimer = null;
      this.forestDetailTimer = null;
    }

    setTrackLevel(name, pct) {
      const val = Math.max(0, Math.min(1, pct / 100));
      this.levels[name] = val;
      if (this.ctx && this.tracks[name]) {
        const now = this.ctx.currentTime;
        const gainVal = val * val * 0.65;
        this.tracks[name].gain.gain.setTargetAtTime(gainVal, now, 0.12);
      }
    }

    hasAnyActiveTrack() {
      return Object.values(this.levels).some((v) => v > 0.01);
    }

    start() {
      if (!this.ensureContext()) return false;
      this.isPlaying = true;
      const now = this.ctx.currentTime;
      Object.keys(this.levels).forEach((k) => this.setTrackLevel(k, this.levels[k] * 100));
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(this.masterVol, now, 0.28);
      this.startOrganicDetails();
      return true;
    }

    stop() {
      this.isPlaying = false;
      this.stopOrganicDetails();
      if (this.ctx && this.masterGain) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(0.0001, now, 0.20);
      }
    }

    playChime() {
      if (state.chimeMode === 'off') return;
      if (!this.ensureContext()) return;
      const ctx = this.ctx;
      const now = ctx.currentTime;

      if (state.chimeMode === 'harp') {
        // Arpège pentatonique clair (Do5, Ré5, Mi5, Sol5, Do6)
        const notes = [523.25, 587.33, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.value = freq;
          const start = now + i * 0.095;
          g.gain.setValueAtTime(0.0001, start);
          g.gain.linearRampToValueAtTime(0.065, start + 0.015);
          g.gain.exponentialRampToValueAtTime(0.0001, start + 1.4);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 1.5);
        });
      } else {
        // Bol cristallin Do Majeur 7
        const notes = [523.25, 659.25, 783.99, 987.77];
        notes.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.value = freq;
          const start = now + i * 0.11;
          g.gain.setValueAtTime(0.0001, start);
          g.gain.linearRampToValueAtTime(0.085 / (1 + i * 0.2), start + 0.035);
          g.gain.exponentialRampToValueAtTime(0.0001, start + 2.4);
          osc.connect(g);
          g.connect(ctx.destination);
          osc.start(start);
          osc.stop(start + 2.6);
        });
      }
    }
  }

  const soundEngine = new AmbientSoundEngine();

  /* =========================================================================
     5. PWA : SERVICE WORKER, INSTALLATION, WAKE LOCK & NOTIFICATIONS
     ========================================================================= */
  function isStandaloneMode() {
    return window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;
  }

  function isIOSDevice() {
    return /iphone|ipad|ipod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }

  async function requestWakeLock() {
    if (!state.wakeLockEnabled || !('wakeLock' in navigator)) return;
    try {
      if (runtime.wakeLockSentinel) return;
      runtime.wakeLockSentinel = await navigator.wakeLock.request('screen');
      runtime.wakeLockSentinel.addEventListener('release', () => {
        runtime.wakeLockSentinel = null;
      });
    } catch (e) {
      // Silencieux si refusé par économie d'énergie
    }
  }

  async function releaseWakeLock() {
    if (!runtime.wakeLockSentinel) return;
    try {
      await runtime.wakeLockSentinel.release();
    } catch (e) {
      // Ignore
    }
    runtime.wakeLockSentinel = null;
  }

  function sendNotification(title, body) {
    if (!state.notificationsEnabled || !('Notification' in window)) return;
    if (Notification.permission !== 'granted') return;
    try {
      new Notification(title, {
        body,
        icon: './icons/icon-192.png',
        badge: './icons/icon-192.png',
        tag: 'clarte-timer'
      });
    } catch (e) {
      // Fallback silencieux
    }
  }

  function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js')
        .then(() => {
          el.pwaStatusChip.textContent = isStandaloneMode() ? 'App installée' : 'Hors-ligne prêt';
          el.pwaStatusChip.classList.remove('hidden');
        })
        .catch(() => {
          // Non bloquant en mode fichier local
        });
    });
  }

  function updateInstallButtonVisibility() {
    if (isStandaloneMode()) {
      el.installAppBtn.classList.add('hidden');
    } else {
      el.installAppBtn.classList.remove('hidden');
    }
  }

  function openInstallGuideModal() {
    const ios = isIOSDevice();
    if (ios) {
      el.installIntroText.textContent = "Sur iPhone ou iPad, Safari permet d'ajouter Clarté sur ton écran d'accueil en deux gestes :";
      el.installStepsList.innerHTML = `
        <div class="install-step"><span class="step-num">1</span><div>Appuie sur le bouton <strong>Partager</strong> (carré avec flèche vers le haut) dans la barre Safari.</div></div>
        <div class="install-step"><span class="step-num">2</span><div>Fais défiler puis choisis <strong>« Sur l’écran d’accueil »</strong> et appuie sur <strong>Ajouter</strong>.</div></div>
      `;
    } else {
      el.installIntroText.textContent = "Installe Clarté sur ton ordinateur ou smartphone pour y accéder en un clic, en plein écran et même sans Internet :";
      el.installStepsList.innerHTML = `
        <div class="install-step"><span class="step-num">1</span><div>Dans <strong>Chrome, Edge, Brave ou Safari (macOS)</strong>, clique sur l'icône d'installation dans la barre d'adresse (ou le menu <strong>⋮ → Installer l'application</strong>).</div></div>
        <div class="install-step"><span class="step-num">2</span><div>Confirme <strong>Installer</strong> : Clarté apparaîtra avec son icône et ses raccourcis rapides (20m, 50m, 75m).</div></div>
      `;
    }
    el.installModal.classList.remove('hidden');
  }

  /* =========================================================================
     6. RÉFÉRENCES DOM
     ========================================================================= */
  const el = {
    app: document.getElementById('app'),
    themeColorMeta: document.getElementById('theme-color-meta'),
    pwaStatusChip: document.getElementById('pwa-status-chip'),
    installAppBtn: document.getElementById('install-app-btn'),
    headerAudioBtn: document.getElementById('header-audio-btn'),
    headerWave: document.getElementById('header-wave'),
    headerAudioLabel: document.getElementById('header-audio-label'),
    settingsOpenBtn: document.getElementById('settings-open-btn'),
    zenToggleBtn: document.getElementById('zen-toggle-btn'),
    zenLabel: document.getElementById('zen-label'),

    intentionInput: document.getElementById('intention-input'),
    modeFocusBtn: document.getElementById('mode-focus-btn'),
    modeBreakBtn: document.getElementById('mode-break-btn'),
    categoryStrip: document.getElementById('category-strip'),
    stepsToggleBtn: document.getElementById('steps-toggle-btn'),
    stepsCountLabel: document.getElementById('steps-count-label'),
    stepsDrawer: document.getElementById('steps-drawer'),
    stepsList: document.getElementById('steps-list'),
    stepsClearDoneBtn: document.getElementById('steps-clear-done-btn'),
    stepForm: document.getElementById('step-form'),
    stepInput: document.getElementById('step-input'),

    focusLevelSection: document.getElementById('focus-level-section'),
    dailyBlocksDots: document.getElementById('daily-blocks-dots'),
    adaptiveBadge: document.getElementById('adaptive-badge'),
    moodPills: Array.from(document.querySelectorAll('.mood-pill')),
    dialTicks: document.getElementById('dial-ticks'),
    progressRing: document.getElementById('timer-progress-ring'),
    gradStop1: document.getElementById('grad-stop-1'),
    gradStop2: document.getElementById('grad-stop-2'),
    timerStatusText: document.getElementById('timer-status-text'),
    timerDisplay: document.getElementById('timer-display'),
    minus5Btn: document.getElementById('minus-5-btn'),
    plus5Btn: document.getElementById('plus-5-btn'),
    etaLabel: document.getElementById('eta-label'),
    breathHalo: document.getElementById('breath-halo'),
    breathControls: document.getElementById('breath-controls'),
    breathToggleBtn: document.getElementById('breath-toggle-btn'),
    breathPatternBtn: document.getElementById('breath-pattern-btn'),
    adaptiveTip: document.getElementById('adaptive-tip'),
    startPauseBtn: document.getElementById('start-pause-btn'),
    startPauseLabel: document.getElementById('start-pause-label'),
    playIcon: document.getElementById('play-icon'),
    pauseIcon: document.getElementById('pause-icon'),
    extendBtn: document.getElementById('extend-btn'),
    finishEarlyBtn: document.getElementById('finish-early-btn'),
    resetBtn: document.getElementById('reset-btn'),
    distractionForm: document.getElementById('distraction-form'),
    distractionInput: document.getElementById('distraction-input'),
    sessionDistractionCount: document.getElementById('session-distraction-count'),

    // Sound
    chimeCycleBtn: document.getElementById('chime-cycle-btn'),
    chimeStatusLabel: document.getElementById('chime-status-label'),
    soundMasterBtn: document.getElementById('sound-master-btn'),
    soundMasterDot: document.getElementById('sound-master-dot'),
    soundMasterLabel: document.getElementById('sound-master-label'),
    masterVolumeSlider: document.getElementById('master-volume-slider'),
    masterVolumePct: document.getElementById('master-volume-pct'),
    soundRows: Array.from(document.querySelectorAll('.sound-row')),
    binauralFreqBtn: document.getElementById('binaural-freq-btn'),
    presetBtns: Array.from(document.querySelectorAll('.preset-btn')),
    customMixBtn: document.getElementById('custom-mix-btn'),
    saveMixBtn: document.getElementById('save-mix-btn'),

    // Weekly Analytics
    weekRangeLabel: document.getElementById('week-range-label'),
    weekPrevBtn: document.getElementById('week-prev-btn'),
    weekNextBtn: document.getElementById('week-next-btn'),
    exportBtn: document.getElementById('export-btn'),
    kpiWeekHours: document.getElementById('kpi-week-hours'),
    kpiWeekDelta: document.getElementById('kpi-week-delta'),
    kpiFocusQuality: document.getElementById('kpi-focus-quality'),
    kpiGoalStatus: document.getElementById('kpi-goal-status'),
    kpiStreak: document.getElementById('kpi-streak'),
    kpiPeakSlot: document.getElementById('kpi-peak-slot'),
    chartGoalLegend: document.getElementById('chart-goal-legend'),
    weeklyChart: document.getElementById('weekly-chart'),
    categoryBreakdown: document.getElementById('category-breakdown'),
    breakdownBar: document.getElementById('breakdown-bar'),
    breakdownLegend: document.getElementById('breakdown-legend'),
    dayDetailText: document.getElementById('day-detail-text'),
    dayDetailExtra: document.getElementById('day-detail-extra'),
    tabSessionsBtn: document.getElementById('tab-sessions-btn'),
    tabThoughtsBtn: document.getElementById('tab-thoughts-btn'),
    thoughtsBadge: document.getElementById('thoughts-badge'),
    manualSessionOpenBtn: document.getElementById('manual-session-open-btn'),
    clearDemoBtn: document.getElementById('clear-demo-btn'),
    panelSessions: document.getElementById('panel-sessions'),
    panelThoughts: document.getElementById('panel-thoughts'),

    // Modals
    checkinModal: document.getElementById('checkin-modal'),
    modalDurationPill: document.getElementById('modal-duration-pill'),
    modalIntentionEcho: document.getElementById('modal-intention-echo'),
    qualityBtns: Array.from(document.querySelectorAll('.quality-btn')),
    modalNetMins: document.getElementById('modal-net-mins'),
    modalDiscardBtn: document.getElementById('modal-discard-btn'),
    modalContinueFlowBtn: document.getElementById('modal-continue-flow-btn'),
    modalSaveBreakBtn: document.getElementById('modal-save-break-btn'),

    manualModal: document.getElementById('manual-modal'),
    manualCloseX: document.getElementById('manual-close-x'),
    manualForm: document.getElementById('manual-form'),
    manualIntention: document.getElementById('manual-intention'),
    manualCategory: document.getElementById('manual-category'),
    manualMinutes: document.getElementById('manual-minutes'),
    manualQuality: document.getElementById('manual-quality'),
    manualSlot: document.getElementById('manual-slot'),
    manualCancelBtn: document.getElementById('manual-cancel-btn'),

    settingsModal: document.getElementById('settings-modal'),
    settingsCloseX: document.getElementById('settings-close-x'),
    settingsCloseBtn: document.getElementById('settings-close-btn'),
    goalRangeInput: document.getElementById('goal-range-input'),
    goalModalValue: document.getElementById('goal-modal-value'),
    toggleWakelock: document.getElementById('toggle-wakelock'),
    toggleAutopauseSound: document.getElementById('toggle-autopause-sound'),
    toggleNotifications: document.getElementById('toggle-notifications'),
    notifStatusDesc: document.getElementById('notif-status-desc'),
    backupExportBtn: document.getElementById('backup-export-btn'),
    backupImportBtn: document.getElementById('backup-import-btn'),
    backupFileInput: document.getElementById('backup-file-input'),

    installModal: document.getElementById('install-modal'),
    installCloseX: document.getElementById('install-close-x'),
    installCloseBtn: document.getElementById('install-close-btn'),
    installIntroText: document.getElementById('install-intro-text'),
    installStepsList: document.getElementById('install-steps-list'),

    toast: document.getElementById('toast')
  };

  /* =========================================================================
     7. FORMATAGE, TOAST & GRADUATIONS
     ========================================================================= */
  function formatMMSS(sec) {
    const s = Math.max(0, Math.ceil(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function formatHoursMins(totalMinutes) {
    const mins = Math.max(0, Math.round(totalMinutes));
    const h = Math.floor(mins / 60);
    const m = mins % 60;
    if (h === 0) return `${m} min`;
    return `${h}h ${String(m).padStart(2, '0')}`;
  }

  function formatGoalHours(hours) {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return m === 0 ? `${h}h` : `${h}h${String(m).padStart(2, '0')}`;
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function getCategoryObj(id) {
    return CATEGORIES.find((c) => c.id === id) || CATEGORIES[2];
  }

  let toastTimer = null;
  function showToast(msg) {
    el.toast.textContent = msg;
    el.toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.toast.classList.remove('visible');
    }, 2800);
  }

  function buildDialTicks() {
    let html = '';
    for (let i = 0; i < 12; i++) {
      const angle = (i * 30) * Math.PI / 180;
      const r1 = 98;
      const r2 = i % 3 === 0 ? 91 : 94;
      const x1 = 130 + r1 * Math.cos(angle);
      const y1 = 130 + r1 * Math.sin(angle);
      const x2 = 130 + r2 * Math.cos(angle);
      const y2 = 130 + r2 * Math.sin(angle);
      html += `<line x1="${x1.toFixed(1)}" y1="${y1.toFixed(1)}" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}" stroke="#16222E" stroke-width="${i % 3 === 0 ? 2 : 1.3}" stroke-linecap="round" />`;
    }
    el.dialTicks.innerHTML = html;
  }

  /* =========================================================================
     8. CATÉGORIES & PLAN DE SESSION PAR ÉTAPES
     ========================================================================= */
  function renderCategories() {
    el.categoryStrip.innerHTML = CATEGORIES.map((cat) => {
      const active = cat.id === state.category;
      return `
        <button type="button" class="cat-chip ${active ? 'active' : ''}" data-cat="${cat.id}" role="radio" aria-checked="${active}">
          <span class="cat-dot" style="background: ${cat.color};"></span>
          <span>${cat.label}</span>
        </button>
      `;
    }).join('');

    el.categoryStrip.querySelectorAll('.cat-chip').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.cat;
        saveState();
        renderCategories();
      });
    });

    el.manualCategory.innerHTML = CATEGORIES.map((cat) =>
      `<option value="${cat.id}" ${cat.id === state.category ? 'selected' : ''}>${cat.label}</option>`
    ).join('');
  }

  function renderSteps() {
    const total = state.steps.length;
    const doneCount = state.steps.filter((s) => s.done).length;

    el.stepsDrawer.classList.toggle('hidden', !runtime.stepsOpen);
    el.stepsToggleBtn.setAttribute('aria-expanded', String(runtime.stepsOpen));
    el.stepsClearDoneBtn.classList.toggle('hidden', doneCount === 0);

    if (total > 0) {
      el.stepsCountLabel.textContent = `${doneCount}/${total}`;
      el.stepsCountLabel.classList.remove('hidden');
      el.stepsToggleBtn.firstElementChild.textContent = 'Étapes';
    } else {
      el.stepsCountLabel.classList.add('hidden');
      el.stepsToggleBtn.firstElementChild.textContent = '+ Étapes';
    }

    el.stepForm.classList.toggle('hidden', total >= 3);

    if (total === 0) {
      el.stepsList.innerHTML = '';
    } else {
      el.stepsList.innerHTML = state.steps.map((step) => `
        <div class="step-item ${step.done ? 'done' : ''}">
          <button type="button" class="step-check-btn" data-id="${step.id}">
            <span class="step-circle">
              ${step.done ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
            </span>
            <span class="step-text">${escapeHtml(step.text)}</span>
          </button>
          <button type="button" class="item-del-btn step-del-btn" data-id="${step.id}" aria-label="Supprimer cette étape">×</button>
        </div>
      `).join('');

      el.stepsList.querySelectorAll('.step-check-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          const s = state.steps.find((item) => item.id === btn.dataset.id);
          if (s) {
            s.done = !s.done;
            saveState();
            renderSteps();
          }
        });
      });

      el.stepsList.querySelectorAll('.step-del-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.steps = state.steps.filter((item) => item.id !== btn.dataset.id);
          saveState();
          renderSteps();
        });
      });
    }
  }

  /* =========================================================================
     9. RENDU THÈME, CHRONOMÈTRE & MOTEUR ADAPTATIF ULTRADIEN
     ========================================================================= */
  function applyTheme() {
    el.app.setAttribute('data-mood', String(state.focusLevel));
    el.app.setAttribute('data-mode', runtime.mode);

    const grad = runtime.mode === 'break' ? BREAK_GRAD : FOCUS_LEVELS[state.focusLevel].grad;
    el.gradStop1.setAttribute('stop-color', grad[0]);
    el.gradStop2.setAttribute('stop-color', grad[1]);

    const themeColor = runtime.mode === 'break' ? BREAK_THEME_COLOR : FOCUS_LEVELS[state.focusLevel].themeColor;
    if (el.themeColorMeta) {
      el.themeColorMeta.setAttribute('content', themeColor);
    }
  }

  function renderModeButtons() {
    const isFocus = runtime.mode === 'focus';
    el.modeFocusBtn.classList.toggle('active', isFocus);
    el.modeFocusBtn.setAttribute('aria-selected', String(isFocus));
    el.modeBreakBtn.classList.toggle('active', !isFocus);
    el.modeBreakBtn.setAttribute('aria-selected', String(!isFocus));
    el.focusLevelSection.classList.toggle('dimmed', !isFocus);
  }

  function renderDailyRhythmDots() {
    const todayCount = getTodaySessions().length;
    const targetBlocks = Math.max(2, Math.min(6, Math.round(state.dailyGoalHours * 60 / 50)));
    let dots = '';
    for (let i = 0; i < targetBlocks; i++) {
      dots += `<span class="block-dot ${i < todayCount ? 'filled' : ''}"></span>`;
    }
    el.dailyBlocksDots.innerHTML = `${dots}<span class="tabular-nums" style="margin-left: 3px;">${todayCount}/${targetBlocks} blocs</span>`;
  }

  function renderMoodSelector() {
    el.moodPills.forEach((btn) => {
      const lvl = Number(btn.dataset.level);
      const isSelected = lvl === state.focusLevel;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-checked', String(isSelected));
      const adjusted = Math.min(90, Math.max(15, FOCUS_LEVELS[lvl].baseFocus + state.adaptiveDelta));
      btn.querySelector('.level-mins').textContent = `${adjusted} min`;
    });

    if (state.adaptiveDelta !== 0) {
      const sign = state.adaptiveDelta > 0 ? '+' : '';
      el.adaptiveBadge.textContent = `Adapté ${sign}${state.adaptiveDelta} min ×`;
      el.adaptiveBadge.classList.remove('hidden');
    } else {
      el.adaptiveBadge.classList.add('hidden');
    }

    renderDailyRhythmDots();

    const focusMins = getTargetFocusMinutes();
    const breakMins = getTargetBreakMinutes();
    const todayCount = getTodaySessions().length;

    if (runtime.mode === 'break') {
      const pendingThoughts = state.thoughts.filter((t) => !t.done).length;
      if (pendingThoughts > 0) {
        el.adaptiveTip.textContent = `Pause de ${breakMins} min · ${pendingThoughts} pensée${pendingThoughts > 1 ? 's' : ''} déposée${pendingThoughts > 1 ? 's' : ''} à traiter tranquillement.`;
      } else {
        el.adaptiveTip.textContent = BREAK_RITUALS[runtime.breakRitualIdx % BREAK_RITUALS.length];
      }
    } else if (todayCount > 0 && todayCount % 2 === 0 && !runtime.isRunning) {
      el.adaptiveTip.textContent = `Rythme ultradien : tu as déjà accompli ${todayCount} blocs aujourd'hui — la prochaine pause passera automatiquement à ${breakMins} min.`;
    } else {
      el.adaptiveTip.textContent = FOCUS_LEVELS[state.focusLevel].tip
        .replace('{m}', focusMins)
        .replace('{b}', breakMins);
    }
  }

  function renderTimer() {
    const displayStr = formatMMSS(runtime.remainingSeconds);
    el.timerDisplay.textContent = displayStr;

    const ratio = runtime.totalSeconds > 0 ? runtime.remainingSeconds / runtime.totalSeconds : 1;
    const offset = RING_CIRCUMFERENCE * (1 - Math.max(0, Math.min(1, ratio)));
    el.progressRing.style.strokeDasharray = String(RING_CIRCUMFERENCE);
    el.progressRing.style.strokeDashoffset = String(offset);

    document.title = runtime.isRunning
      ? `${displayStr} · ${runtime.mode === 'focus' ? 'Deep Work' : 'Pause'} — Clarté`
      : 'Clarté — Minuteur de Deep Work Adaptatif';

    if (!runtime.breathingActive || runtime.mode !== 'break') {
      if (runtime.mode === 'break') {
        el.timerStatusText.textContent = runtime.isRunning ? 'Pause active' : 'Pause régénératrice';
      } else {
        el.timerStatusText.textContent = runtime.isRunning
          ? FOCUS_LEVELS[state.focusLevel].name
          : 'Prêt · ' + FOCUS_LEVELS[state.focusLevel].name;
      }
    }

    const endDate = new Date(Date.now() + runtime.remainingSeconds * 1000);
    const hh = String(endDate.getHours()).padStart(2, '0');
    const mm = String(endDate.getMinutes()).padStart(2, '0');
    el.etaLabel.textContent = runtime.isRunning ? `Fin à ${hh}h${mm}` : `Fin vers ${hh}h${mm}`;

    const canAdjust = !runtime.isRunning && runtime.elapsedFocusedSeconds === 0 && runtime.remainingSeconds === runtime.totalSeconds;
    el.minus5Btn.classList.toggle('hidden', !canAdjust);
    el.plus5Btn.classList.toggle('hidden', !canAdjust);

    el.breathControls.classList.toggle('hidden', runtime.mode !== 'break');
    el.breathPatternBtn.textContent = state.breathPattern;

    el.playIcon.classList.toggle('hidden', runtime.isRunning);
    el.pauseIcon.classList.toggle('hidden', !runtime.isRunning);
    el.startPauseLabel.textContent = runtime.isRunning
      ? 'Pause'
      : (runtime.remainingSeconds < runtime.totalSeconds ? 'Reprendre' : (runtime.mode === 'focus' ? 'Démarrer' : 'Lancer la pause'));

    const showActiveFocusActions = runtime.mode === 'focus' && (runtime.isRunning || runtime.elapsedFocusedSeconds > 0);
    el.extendBtn.classList.toggle('hidden', !showActiveFocusActions);
    el.finishEarlyBtn.classList.toggle('hidden', !showActiveFocusActions);

    if (runtime.sessionDistractions > 0) {
      el.sessionDistractionCount.textContent = `${runtime.sessionDistractions} pensée${runtime.sessionDistractions > 1 ? 's' : ''} mise${runtime.sessionDistractions > 1 ? 's' : ''} de côté`;
      el.sessionDistractionCount.classList.remove('hidden');
    } else {
      el.sessionDistractionCount.classList.add('hidden');
    }
  }

  function stopTimerInterval() {
    if (runtime.intervalId) {
      clearInterval(runtime.intervalId);
      runtime.intervalId = null;
    }
    runtime.endTimestamp = null;
    runtime.lastTickAt = null;
  }

  function resetTimerToMode(mode) {
    stopTimerInterval();
    stopBreathing();
    releaseWakeLock();

    runtime.mode = mode;
    runtime.isRunning = false;
    runtime.elapsedFocusedSeconds = 0;
    runtime.sessionDistractions = 0;

    if (mode === 'break') {
      runtime.breakRitualIdx = (runtime.breakRitualIdx + 1) % BREAK_RITUALS.length;
    }

    const mins = mode === 'focus' ? getTargetFocusMinutes() : getTargetBreakMinutes();
    runtime.totalSeconds = mins * 60;
    runtime.remainingSeconds = mins * 60;
    applyTheme();
    renderModeButtons();
    renderMoodSelector();
    renderTimer();
  }

  function startTimer() {
    if (runtime.isRunning) return;
    runtime.isRunning = true;
    const now = Date.now();
    runtime.endTimestamp = now + runtime.remainingSeconds * 1000;
    runtime.lastTickAt = now;

    requestWakeLock();

    // Reprendre automatiquement le paysage sonore si mis en pause pour la pause précédente
    if (runtime.mode === 'focus' && runtime.pausedSoundForBreak && soundEngine.hasAnyActiveTrack()) {
      soundEngine.start();
      runtime.pausedSoundForBreak = false;
      renderSoundUI();
    } else if (soundEngine.isPlaying) {
      soundEngine.ensureContext();
    }

    runtime.intervalId = setInterval(() => {
      const tickNow = Date.now();
      const deltaSec = (tickNow - runtime.lastTickAt) / 1000;
      runtime.lastTickAt = tickNow;

      if (runtime.mode === 'focus') {
        runtime.elapsedFocusedSeconds += deltaSec;
      }

      runtime.remainingSeconds = Math.max(0, (runtime.endTimestamp - tickNow) / 1000);
      renderTimer();

      if (runtime.remainingSeconds <= 0.05) {
        onTimerComplete();
      }
    }, 250);

    renderTimer();
  }

  function pauseTimer() {
    if (!runtime.isRunning) return;
    const now = Date.now();
    if (runtime.lastTickAt && runtime.mode === 'focus') {
      runtime.elapsedFocusedSeconds += (now - runtime.lastTickAt) / 1000;
    }
    runtime.remainingSeconds = Math.max(0, (runtime.endTimestamp - now) / 1000);
    runtime.isRunning = false;
    stopTimerInterval();
    releaseWakeLock();
    renderTimer();
  }

  function onTimerComplete() {
    stopTimerInterval();
    releaseWakeLock();
    runtime.isRunning = false;
    runtime.remainingSeconds = 0;
    renderTimer();
    soundEngine.playChime();

    if (runtime.mode === 'focus') {
      const totalMins = Math.max(1, Math.round(runtime.elapsedFocusedSeconds / 60));
      sendNotification('Bloc Deep Work accompli !', `Bravo : ${totalMins} min terminées. Évalue ta concentration pour calibrer la suite.`);
      openCheckinModal(totalMins);
    } else {
      stopBreathing();
      sendNotification('Pause terminée', 'Ton esprit est rechargé — prêt pour un nouveau bloc clair.');
      showToast('Pause terminée — prêt pour un nouveau bloc !');
      resetTimerToMode('focus');
    }
  }

  /* =========================================================================
     10. RESPIRATION GUIDÉE EN PAUSE (4-3-6 OU CARRÉE 4-4-4-4)
     ========================================================================= */
  function stopBreathing() {
    runtime.breathingActive = false;
    clearTimeout(runtime.breathingTimerId);
    runtime.breathingTimerId = null;
    el.breathHalo.style.opacity = '0';
    el.breathHalo.style.transform = 'scale(0.82)';
    el.breathToggleBtn.textContent = 'Respirer';
  }

  function runBreathingCycle() {
    if (!runtime.breathingActive) return;
    const isSquare = state.breathPattern === '4-4-4-4';
    const phases = isSquare
      ? [
          { label: 'Inspirez · 4s', ms: 4000, scale: 1.16, opacity: 0.9 },
          { label: 'Retenez · 4s', ms: 4000, scale: 1.16, opacity: 0.85 },
          { label: 'Expirez · 4s', ms: 4000, scale: 0.80, opacity: 0.35 },
          { label: 'Poumons vides · 4s', ms: 4000, scale: 0.80, opacity: 0.30 }
        ]
      : [
          { label: 'Inspirez · 4s', ms: 4000, scale: 1.16, opacity: 0.9 },
          { label: 'Retenez · 3s', ms: 3000, scale: 1.16, opacity: 0.85 },
          { label: 'Expirez · 6s', ms: 6000, scale: 0.80, opacity: 0.35 }
        ];

    let idx = 0;
    function nextPhase() {
      if (!runtime.breathingActive) return;
      const p = phases[idx % phases.length];
      el.timerStatusText.textContent = p.label;
      el.breathHalo.style.transitionDuration = `${(p.ms / 1000).toFixed(1)}s`;
      el.breathHalo.style.opacity = String(p.opacity);
      el.breathHalo.style.transform = `scale(${p.scale})`;
      idx += 1;
      runtime.breathingTimerId = setTimeout(nextPhase, p.ms);
    }
    nextPhase();
  }

  function toggleBreathing() {
    if (runtime.breathingActive) {
      stopBreathing();
      renderTimer();
    } else {
      runtime.breathingActive = true;
      el.breathToggleBtn.textContent = 'Arrêter';
      runBreathingCycle();
    }
  }

  /* =========================================================================
     11. BILAN ADAPTATIF POST-SESSION
     ========================================================================= */
  function openCheckinModal(totalMinutes) {
    const cat = getCategoryObj(state.category);
    runtime.pendingSession = {
      totalMinutes: Math.max(1, totalMinutes),
      intention: state.intention.trim() || `Session ${FOCUS_LEVELS[state.focusLevel].name}`,
      category: cat.id,
      distractions: runtime.sessionDistractions
    };

    if (runtime.sessionDistractions >= 3) {
      selectQualityOption(0.65, -10);
    } else if (runtime.sessionDistractions === 0 && totalMinutes >= 45) {
      selectQualityOption(1.0, 10);
    } else {
      selectQualityOption(0.90, 0);
    }

    el.modalDurationPill.textContent = `${runtime.pendingSession.totalMinutes} min · ${cat.label}`;
    el.modalIntentionEcho.textContent = `« ${runtime.pendingSession.intention} » · ${runtime.sessionDistractions} pensée${runtime.sessionDistractions > 1 ? 's' : ''} mise${runtime.sessionDistractions > 1 ? 's' : ''} de côté.`;
    el.checkinModal.classList.remove('hidden');
  }

  function closeCheckinModal() {
    el.checkinModal.classList.add('hidden');
    runtime.pendingSession = null;
  }

  function selectQualityOption(quality, delta) {
    runtime.selectedQuality = quality;
    runtime.selectedDelta = delta;

    el.qualityBtns.forEach((btn) => {
      btn.classList.toggle('selected', Number(btn.dataset.quality) === quality);
    });

    if (runtime.pendingSession) {
      const net = Math.max(1, Math.round(runtime.pendingSession.totalMinutes * quality));
      el.modalNetMins.textContent = `+${net} min productives`;
    }
  }

  function commitPendingSession(andContinueFlow) {
    if (!runtime.pendingSession) return;
    const now = new Date();
    const totalMins = runtime.pendingSession.totalMinutes;
    const prodMins = Math.max(1, Math.round(totalMins * runtime.selectedQuality));

    state.sessions.push({
      id: `s_${Date.now()}`,
      dateKey: toDateKey(now),
      hour: now.getHours(),
      intention: runtime.pendingSession.intention,
      category: runtime.pendingSession.category,
      totalMinutes: totalMins,
      productiveMinutes: prodMins,
      quality: runtime.selectedQuality,
      level: state.focusLevel,
      distractions: runtime.pendingSession.distractions,
      isDemo: false
    });

    state.adaptiveDelta = Math.max(-15, Math.min(15, state.adaptiveDelta + runtime.selectedDelta));
    state.manualOffset = 0;
    runtime.weekOffset = 0;
    runtime.selectedDayKey = toDateKey(now);

    saveState();
    closeCheckinModal();
    renderWeeklySection();

    if (andContinueFlow) {
      runtime.mode = 'focus';
      runtime.totalSeconds = 10 * 60;
      runtime.remainingSeconds = 10 * 60;
      runtime.elapsedFocusedSeconds = 0;
      runtime.sessionDistractions = 0;
      applyTheme();
      renderModeButtons();
      renderMoodSelector();
      startTimer();
      showToast(`+${prodMins} min enregistrées · +10 min de flow lancées !`);
    } else {
      if (state.autoPauseSoundOnBreak && soundEngine.isPlaying) {
        soundEngine.stop();
        runtime.pausedSoundForBreak = true;
        renderSoundUI();
      }
      const adaptMsg = runtime.selectedDelta > 0
        ? 'Prochain bloc allongé (+10 min).'
        : (runtime.selectedDelta < 0 ? 'Prochain bloc allégé (-10 min).' : 'Rythme optimal conservé.');
      showToast(`+${prodMins} min enregistrées · ${adaptMsg}`);
      resetTimerToMode('break');
      startTimer();
      if (state.thoughts.some((t) => !t.done)) {
        setActiveTab('thoughts');
      }
    }
  }

  /* =========================================================================
     12. RENDU AUDIO & MIXAGE
     ========================================================================= */
  function renderSoundUI() {
    const playing = soundEngine.isPlaying && soundEngine.hasAnyActiveTrack();
    el.headerWave.classList.toggle('audio-playing', playing);
    el.headerAudioLabel.textContent = playing ? 'Ambiance active' : 'Son coupé';

    el.soundMasterLabel.textContent = playing ? 'En lecture' : 'Activer';
    el.soundMasterDot.style.background = playing ? 'var(--c-accent)' : 'var(--c-ink-muted)';

    el.masterVolumeSlider.value = String(state.masterVolume);
    el.masterVolumePct.textContent = `${state.masterVolume} %`;

    const chimeLabels = { bowl: 'Bol', harp: 'Harpe', off: 'Muet' };
    el.chimeStatusLabel.textContent = chimeLabels[state.chimeMode] || 'Bol';
    el.chimeCycleBtn.style.opacity = state.chimeMode === 'off' ? '0.6' : '1';

    el.binauralFreqBtn.textContent = `${state.binauralHz} Hz`;
    el.customMixBtn.classList.toggle('hidden', !state.customMix);

    el.soundRows.forEach((row) => {
      const track = row.dataset.track;
      const pct = Math.round(state.soundLevels[track] || 0);
      row.querySelector('.track-slider').value = String(pct);
      row.querySelector('.track-pct').textContent = `${pct} %`;
      row.classList.toggle('active', pct > 0 && soundEngine.isPlaying);
    });
  }

  function updateTrackVolume(track, pct, autoPlayIfPositive = true) {
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    state.soundLevels[track] = clamped;
    soundEngine.setTrackLevel(track, clamped);
    runtime.pausedSoundForBreak = false;

    if (autoPlayIfPositive && clamped > 0 && !soundEngine.isPlaying) {
      soundEngine.start();
    } else if (!soundEngine.hasAnyActiveTrack() && soundEngine.isPlaying) {
      soundEngine.stop();
    }
    saveState();
    renderSoundUI();
  }

  function toggleMasterAudio() {
    runtime.pausedSoundForBreak = false;
    if (soundEngine.isPlaying) {
      soundEngine.stop();
      renderSoundUI();
      return;
    }
    const sum = Object.values(state.soundLevels).reduce((a, b) => a + b, 0);
    if (sum === 0) {
      state.soundLevels.rain = 55;
      state.soundLevels.brown = 25;
    }
    Object.entries(state.soundLevels).forEach(([k, v]) => soundEngine.setTrackLevel(k, v));
    soundEngine.start();
    saveState();
    renderSoundUI();
  }

  function applySoundLevels(levels, label) {
    ['rain', 'brown', 'cafe', 'forest', 'binaural'].forEach((track) => {
      const v = levels[track] || 0;
      state.soundLevels[track] = v;
      soundEngine.setTrackLevel(track, v);
    });
    runtime.pausedSoundForBreak = false;
    if (soundEngine.hasAnyActiveTrack()) {
      soundEngine.start();
      if (label) showToast(`Ambiance « ${label} » activée`);
    } else {
      soundEngine.stop();
    }
    saveState();
    renderSoundUI();
  }

  /* =========================================================================
     13. ANALYTIQUE HEBDOMADAIRE APPROFONDIE (MULTI-SEMAINES, SÉRIE, DOMAINES)
     ========================================================================= */
  function computeActiveStreak() {
    const activeDays = new Set(state.sessions.map((s) => s.dateKey));
    const today = new Date();
    let streak = 0;
    const cursor = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    // Si rien aujourd'hui, commence la vérification à hier pour ne pas briser la série en cours de journée
    if (!activeDays.has(toDateKey(cursor))) {
      cursor.setDate(cursor.getDate() - 1);
    }
    while (activeDays.has(toDateKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }
    return streak;
  }

  function renderWeeklySection() {
    const week = getWeekDates(runtime.weekOffset);
    const prevWeek = getWeekDates(runtime.weekOffset - 1);
    const weekKeys = new Set(week.map((d) => d.key));
    const prevKeys = new Set(prevWeek.map((d) => d.key));

    if (!weekKeys.has(runtime.selectedDayKey)) {
      const todayInWeek = week.find((d) => d.isToday);
      runtime.selectedDayKey = todayInWeek ? todayInWeek.key : week[0].key;
    }

    const weekSessions = state.sessions.filter((s) => weekKeys.has(s.dateKey));
    const prevSessions = state.sessions.filter((s) => prevKeys.has(s.dateKey));

    el.weekNextBtn.disabled = runtime.weekOffset >= 0;
    const first = week[0];
    const last = week[6];
    const weekTag = runtime.weekOffset === 0 ? 'Cette semaine' : (runtime.weekOffset === -1 ? 'Semaine dernière' : `Il y a ${Math.abs(runtime.weekOffset)} sem.`);
    el.weekRangeLabel.textContent = `${weekTag} · ${first.dayNum} ${first.monthShort} – ${last.dayNum} ${last.monthShort}`;

    const totalProd = weekSessions.reduce((a, s) => a + s.productiveMinutes, 0);
    const totalRaw = weekSessions.reduce((a, s) => a + s.totalMinutes, 0);
    const prevProd = prevSessions.reduce((a, s) => a + s.productiveMinutes, 0);

    el.kpiWeekHours.textContent = formatHoursMins(totalProd);
    if (prevProd > 0) {
      const diff = totalProd - prevProd;
      const sign = diff >= 0 ? '+' : '−';
      el.kpiWeekDelta.textContent = `${sign}${formatHoursMins(Math.abs(diff))} vs sem. préc.`;
    } else {
      el.kpiWeekDelta.textContent = `${weekSessions.length} bloc${weekSessions.length > 1 ? 's' : ''} validé${weekSessions.length > 1 ? 's' : ''}`;
    }

    if (totalRaw > 0) {
      el.kpiFocusQuality.textContent = `${Math.round((totalProd / totalRaw) * 100)} %`;
    } else {
      el.kpiFocusQuality.textContent = '—';
    }
    el.kpiGoalStatus.textContent = `Objectif ${formatGoalHours(state.dailyGoalHours)}/j`;

    const streak = computeActiveStreak();
    el.kpiStreak.textContent = `${streak} jour${streak > 1 ? 's' : ''}`;

    const slots = { Matin: 0, 'Après-midi': 0, Soir: 0 };
    weekSessions.forEach((s) => {
      if (s.hour < 12) slots.Matin += s.productiveMinutes;
      else if (s.hour < 17) slots['Après-midi'] += s.productiveMinutes;
      else slots.Soir += s.productiveMinutes;
    });
    const bestSlot = Object.entries(slots).sort((a, b) => b[1] - a[1])[0];
    el.kpiPeakSlot.textContent = bestSlot && bestSlot[1] > 0 ? bestSlot[0] : 'À découvrir';

    el.chartGoalLegend.innerHTML = `<span class="legend-dash"></span>Objectif ${formatGoalHours(state.dailyGoalHours)}`;

    const dayStats = week.map((d) => {
      const list = weekSessions.filter((s) => s.dateKey === d.key);
      return {
        ...d,
        sessions: list,
        prodMins: list.reduce((a, s) => a + s.productiveMinutes, 0),
        rawMins: list.reduce((a, s) => a + s.totalMinutes, 0)
      };
    });

    const hasDemo = state.sessions.some((s) => s.isDemo) || state.thoughts.some((t) => t.isDemo);
    el.clearDemoBtn.classList.toggle('hidden', !hasDemo);

    renderWeeklyChartSVG(dayStats);
    renderCategoryBreakdown(weekSessions, totalProd);
    renderDayDetail(dayStats);
    renderTodayAndThoughts();
  }

  function renderCategoryBreakdown(weekSessions, totalProd) {
    if (totalProd <= 0) {
      el.categoryBreakdown.classList.add('hidden');
      return;
    }
    const byCat = {};
    weekSessions.forEach((s) => {
      const key = s.category || 'etude';
      byCat[key] = (byCat[key] || 0) + s.productiveMinutes;
    });

    const ranked = Object.entries(byCat)
      .sort((a, b) => b[1] - a[1])
      .map(([id, mins]) => ({
        ...getCategoryObj(id),
        mins,
        pct: Math.round((mins / totalProd) * 100)
      }));

    el.categoryBreakdown.classList.remove('hidden');
    el.breakdownBar.innerHTML = ranked.map((c) =>
      `<div class="breakdown-seg" style="width: ${Math.max(4, c.pct)}%; background: ${c.color};" title="${c.label} : ${formatHoursMins(c.mins)}"></div>`
    ).join('');

    el.breakdownLegend.innerHTML = ranked.slice(0, 4).map((c) =>
      `<span class="legend-item"><span class="cat-dot" style="background: ${c.color};"></span>${c.label} <strong class="tabular-nums">${c.pct} %</strong></span>`
    ).join('');
  }

  function renderWeeklyChartSVG(dayStats) {
    const goalMins = state.dailyGoalHours * 60;
    const maxVal = Math.max(goalMins * 1.18, ...dayStats.map((d) => d.rawMins), 120);

    const W = 380;
    const H = 176;
    const padTop = 22;
    const padBottom = 34;
    const padLeft = 10;
    const padRight = 10;
    const chartH = H - padTop - padBottom;
    const colW = (W - padLeft - padRight) / 7;
    const barW = 24;
    const goalY = padTop + chartH * (1 - goalMins / maxVal);

    let svg = `
      <line x1="${padLeft}" y1="${goalY.toFixed(1)}" x2="${W - padRight}" y2="${goalY.toFixed(1)}"
        stroke="var(--c-accent)" stroke-opacity="0.42" stroke-width="1.3" stroke-dasharray="4 4" />
    `;

    dayStats.forEach((d, i) => {
      const cx = padLeft + colW * i + colW / 2;
      const x = cx - barW / 2;
      const rawH = d.rawMins > 0 ? Math.max(6, (d.rawMins / maxVal) * chartH) : 0;
      const prodH = d.prodMins > 0 ? Math.max(6, (d.prodMins / maxVal) * chartH) : 0;
      const rawY = padTop + chartH - rawH;
      const prodY = padTop + chartH - prodH;

      const isSelected = d.key === runtime.selectedDayKey;
      const fillProd = isSelected ? 'var(--c-accent)' : (d.isToday ? 'var(--c-accent-light)' : 'var(--c-accent)');
      const prodOpacity = isSelected ? '1' : (d.isToday ? '0.92' : '0.45');

      svg += `<g class="chart-day-col" style="cursor: pointer;" data-day="${d.key}">`;
      svg += `<rect x="${(padLeft + colW * i).toFixed(1)}" y="0" width="${colW.toFixed(1)}" height="${H}" fill="transparent" />`;

      if (isSelected) {
        svg += `<rect x="${(cx - 21).toFixed(1)}" y="${padTop - 8}" width="42" height="${chartH + 36}" rx="12" fill="var(--c-accent-tint)" />`;
      }

      if (d.rawMins === 0) {
        svg += `<rect x="${x.toFixed(1)}" y="${(padTop + chartH - 5).toFixed(1)}" width="${barW}" height="5" rx="2.5" fill="var(--c-ring-track)" />`;
      } else {
        if (d.rawMins > d.prodMins) {
          svg += `<rect x="${x.toFixed(1)}" y="${rawY.toFixed(1)}" width="${barW}" height="${rawH.toFixed(1)}" rx="8" fill="var(--c-chart-total)" />`;
        }
        svg += `<rect x="${x.toFixed(1)}" y="${prodY.toFixed(1)}" width="${barW}" height="${prodH.toFixed(1)}" rx="8" fill="${fillProd}" fill-opacity="${prodOpacity}" />`;

        if (isSelected || d.prodMins >= goalMins) {
          const labelVal = d.prodMins >= 60 ? `${(d.prodMins / 60).toFixed(1).replace('.0', '')}h` : `${d.prodMins}m`;
          svg += `<text x="${cx.toFixed(1)}" y="${Math.max(13, rawY - 6).toFixed(1)}" text-anchor="middle" fill="var(--c-ink)" font-size="12" font-weight="600">${labelVal}</text>`;
        }
      }

      svg += `<text x="${cx.toFixed(1)}" y="${H - 12}" text-anchor="middle" fill="${isSelected || d.isToday ? 'var(--c-ink)' : 'var(--c-ink-muted)'}" font-size="12" font-weight="${isSelected || d.isToday ? '700' : '500'}">${d.label}</text>`;
      if (d.isToday) {
        svg += `<circle cx="${cx.toFixed(1)}" cy="${H - 3}" r="2.2" fill="var(--c-accent)" />`;
      }
      svg += `</g>`;
    });

    el.weeklyChart.innerHTML = svg;
    el.weeklyChart.querySelectorAll('.chart-day-col').forEach((node) => {
      node.addEventListener('click', () => {
        runtime.selectedDayKey = node.dataset.day;
        renderWeeklySection();
      });
    });
  }

  function renderDayDetail(dayStats) {
    const chosen = dayStats.find((d) => d.key === runtime.selectedDayKey) || dayStats[0];
    if (!chosen) return;
    el.tabSessionsBtn.textContent = chosen.isToday ? "Aujourd'hui" : `${chosen.label} ${chosen.dayNum}`;
    const dayTitle = chosen.isToday ? `Aujourd'hui (${chosen.label} ${chosen.dayNum})` : `${chosen.label} ${chosen.dayNum}`;
    if (chosen.sessions.length === 0) {
      el.dayDetailText.textContent = `${dayTitle} · Aucune session enregistrée`;
      el.dayDetailExtra.textContent = '0 min';
    } else {
      const pct = chosen.rawMins > 0 ? Math.round((chosen.prodMins / chosen.rawMins) * 100) : 100;
      el.dayDetailText.textContent = `${dayTitle} · ${chosen.sessions.length} bloc${chosen.sessions.length > 1 ? 's' : ''} (${pct} % focalisé)`;
      el.dayDetailExtra.textContent = formatHoursMins(chosen.prodMins);
    }
  }

  function setActiveTab(tab) {
    runtime.activeTab = tab;
    el.tabSessionsBtn.classList.toggle('active', tab === 'sessions');
    el.tabThoughtsBtn.classList.toggle('active', tab === 'thoughts');
    el.panelSessions.classList.toggle('hidden', tab !== 'sessions');
    el.panelThoughts.classList.toggle('hidden', tab !== 'thoughts');
  }

  function renderTodayAndThoughts() {
    const selectedSessions = state.sessions
      .filter((s) => s.dateKey === runtime.selectedDayKey)
      .slice()
      .reverse();

    if (selectedSessions.length === 0) {
      el.panelSessions.innerHTML = `<p class="empty-note">Démarre un bloc ou ajoute une session hors-écran pour suivre ta progression.</p>`;
    } else {
      el.panelSessions.innerHTML = selectedSessions.map((s) => {
        const cat = getCategoryObj(s.category);
        const qPct = Math.round(s.quality * 100);
        return `
          <div class="list-item">
            <div class="list-item-main">
              <span class="cat-dot" style="background: ${cat.color};"></span>
              <div class="list-item-text">
                <div class="list-item-title">${escapeHtml(s.intention)}</div>
                <div class="list-item-meta">${cat.label} · ${String(s.hour).padStart(2, '0')}h · ${qPct} %</div>
              </div>
            </div>
            <div class="list-item-right">
              <span class="tabular-nums" style="font-size: 12.5px; font-weight: 650; color: var(--c-accent);">${s.productiveMinutes} min</span>
              <button type="button" class="item-del-btn session-del-btn" data-id="${s.id}" title="Supprimer cette session" aria-label="Supprimer">×</button>
            </div>
          </div>
        `;
      }).join('');

      el.panelSessions.querySelectorAll('.session-del-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.sessions = state.sessions.filter((s) => s.id !== btn.dataset.id);
          saveState();
          renderMoodSelector();
          renderWeeklySection();
          showToast('Session retirée');
        });
      });
    }

    const pendingCount = state.thoughts.filter((t) => !t.done).length;
    el.thoughtsBadge.textContent = String(pendingCount);
    el.thoughtsBadge.classList.toggle('hidden', pendingCount === 0);

    if (state.thoughts.length === 0) {
      el.panelThoughts.innerHTML = `<p class="empty-note">Aucune pensée parasite en attente — esprit parfaitement dégagé.</p>`;
    } else {
      el.panelThoughts.innerHTML = state.thoughts.map((t) => `
        <div class="list-item">
          <button type="button" class="step-check-btn thought-check" data-id="${t.id}">
            <span class="step-circle" style="border-color: ${t.done ? 'var(--c-accent)' : 'var(--c-border-strong)'}; background: ${t.done ? 'var(--c-accent)' : 'transparent'};">
              ${t.done ? '<svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3"><polyline points="20 6 9 17 4 12"></polyline></svg>' : ''}
            </span>
            <span class="step-text" style="${t.done ? 'text-decoration: line-through; opacity: 0.55;' : ''}">${escapeHtml(t.text)}</span>
          </button>
          <button type="button" class="item-del-btn thought-del" data-id="${t.id}" aria-label="Supprimer">×</button>
        </div>
      `).join('');

      el.panelThoughts.querySelectorAll('.thought-check').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = state.thoughts.find((t) => t.id === btn.dataset.id);
          if (item) {
            item.done = !item.done;
            saveState();
            renderTodayAndThoughts();
          }
        });
      });

      el.panelThoughts.querySelectorAll('.thought-del').forEach((btn) => {
        btn.addEventListener('click', () => {
          state.thoughts = state.thoughts.filter((t) => t.id !== btn.dataset.id);
          saveState();
          renderTodayAndThoughts();
        });
      });
    }
  }

  /* =========================================================================
     14. PRÉFÉRENCES & SAUVEGARDE JSON
     ========================================================================= */
  function renderSettingsModal() {
    el.goalRangeInput.value = String(state.dailyGoalHours);
    el.goalModalValue.textContent = formatGoalHours(state.dailyGoalHours);
    el.toggleWakelock.setAttribute('aria-checked', String(state.wakeLockEnabled));
    el.toggleAutopauseSound.setAttribute('aria-checked', String(state.autoPauseSoundOnBreak));
    el.toggleNotifications.setAttribute('aria-checked', String(state.notificationsEnabled));

    if (!('Notification' in window)) {
      el.notifStatusDesc.textContent = 'Non pris en charge sur ce navigateur.';
    } else if (Notification.permission === 'denied') {
      el.notifStatusDesc.textContent = 'Autorisation bloquée dans les réglages du navigateur.';
    } else {
      el.notifStatusDesc.textContent = 'Alerte douce en fin de bloc si tu es sur une autre fenêtre.';
    }
  }

  function exportBackupJSON() {
    const payload = {
      app: 'Clarté — Deep Work Adaptatif',
      version: 2,
      exportedAt: new Date().toISOString(),
      state
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `clarte-sauvegarde-${toDateKey(new Date())}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Sauvegarde JSON téléchargée');
  }

  function importBackupJSON(file) {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        const incoming = parsed.state || parsed;
        if (!incoming || !Array.isArray(incoming.sessions)) {
          throw new Error('Format invalide');
        }
        state = {
          ...getDefaultState(),
          ...incoming,
          soundLevels: { ...getDefaultState().soundLevels, ...(incoming.soundLevels || {}) }
        };
        saveState();
        applyAllRenders();
        showToast(`Sauvegarde importée (${state.sessions.length} sessions)`);
      } catch (e) {
        showToast('Fichier de sauvegarde non reconnu');
      }
    };
    reader.readAsText(file);
  }

  /* =========================================================================
     15. ÉCOUTEURS D'ÉVÉNEMENTS
     ========================================================================= */
  function toggleZenMode() {
    runtime.zenMode = !runtime.zenMode;
    el.app.classList.toggle('zen-active', runtime.zenMode);
    el.zenLabel.textContent = runtime.zenMode ? 'Quitter Zen' : 'Mode Zen';
    el.zenToggleBtn.classList.toggle('btn-tint', runtime.zenMode);
    el.zenToggleBtn.classList.toggle('btn-soft', !runtime.zenMode);
  }

  function bindEvents() {
    // PWA Install events
    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      runtime.deferredInstallPrompt = e;
      updateInstallButtonVisibility();
    });

    window.addEventListener('appinstalled', () => {
      runtime.deferredInstallPrompt = null;
      updateInstallButtonVisibility();
      el.pwaStatusChip.textContent = 'App installée';
      el.pwaStatusChip.classList.remove('hidden');
      showToast('Clarté est installée sur ton appareil !');
    });

    el.installAppBtn.addEventListener('click', async () => {
      if (runtime.deferredInstallPrompt) {
        runtime.deferredInstallPrompt.prompt();
        const result = await runtime.deferredInstallPrompt.userChoice;
        runtime.deferredInstallPrompt = null;
        if (result && result.outcome === 'accepted') {
          showToast('Installation de Clarté lancée…');
        }
      } else {
        openInstallGuideModal();
      }
    });

    el.installCloseX.addEventListener('click', () => el.installModal.classList.add('hidden'));
    el.installCloseBtn.addEventListener('click', () => el.installModal.classList.add('hidden'));
    el.installModal.addEventListener('click', (e) => {
      if (e.target === el.installModal) el.installModal.classList.add('hidden');
    });

    // Re-acquérir Wake Lock au retour sur l'onglet
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' && runtime.isRunning) {
        requestWakeLock();
      }
    });

    // Intention unique
    el.intentionInput.value = state.intention || '';
    el.intentionInput.addEventListener('input', (e) => {
      state.intention = e.target.value;
      saveState();
    });

    // Plan par étapes
    el.stepsToggleBtn.addEventListener('click', () => {
      runtime.stepsOpen = !runtime.stepsOpen;
      renderSteps();
      if (runtime.stepsOpen && state.steps.length < 3) {
        el.stepInput.focus();
      }
    });

    el.stepForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = el.stepInput.value.trim();
      if (!text || state.steps.length >= 3) return;
      state.steps.push({ id: `st_${Date.now()}`, text, done: false });
      el.stepInput.value = '';
      saveState();
      renderSteps();
    });

    el.stepsClearDoneBtn.addEventListener('click', () => {
      state.steps = state.steps.filter((s) => !s.done);
      saveState();
      renderSteps();
    });

    // Bascule Deep Work / Pause
    el.modeFocusBtn.addEventListener('click', () => {
      if (runtime.mode !== 'focus') resetTimerToMode('focus');
    });
    el.modeBreakBtn.addEventListener('click', () => {
      if (runtime.mode !== 'break') resetTimerToMode('break');
    });

    // Niveau de concentration déclaré
    el.moodPills.forEach((btn) => {
      btn.addEventListener('click', () => {
        const newLevel = Number(btn.dataset.level);
        state.focusLevel = newLevel;
        state.manualOffset = 0;
        saveState();
        if (runtime.mode === 'focus' && !runtime.isRunning && runtime.elapsedFocusedSeconds === 0) {
          resetTimerToMode('focus');
        } else {
          applyTheme();
          renderMoodSelector();
          renderTimer();
          showToast(`Niveau « ${FOCUS_LEVELS[newLevel].name} » appliqué pour le prochain bloc`);
        }
      });
    });

    el.adaptiveBadge.addEventListener('click', () => {
      state.adaptiveDelta = 0;
      state.manualOffset = 0;
      saveState();
      if (runtime.mode === 'focus' && !runtime.isRunning && runtime.elapsedFocusedSeconds === 0) {
        resetTimerToMode('focus');
      } else {
        renderMoodSelector();
        renderTimer();
      }
      showToast('Durées adaptatives réinitialisées');
    });

    // Ajustement -5 / +5 min
    el.minus5Btn.addEventListener('click', () => {
      if (runtime.mode === 'focus') {
        if (getTargetFocusMinutes() <= 15) return;
        state.manualOffset -= 5;
        saveState();
        resetTimerToMode('focus');
      } else {
        const mins = Math.max(3, Math.round(runtime.totalSeconds / 60) - 2);
        runtime.totalSeconds = mins * 60;
        runtime.remainingSeconds = mins * 60;
        renderTimer();
      }
    });
    el.plus5Btn.addEventListener('click', () => {
      if (runtime.mode === 'focus') {
        if (getTargetFocusMinutes() >= 90) return;
        state.manualOffset += 5;
        saveState();
        resetTimerToMode('focus');
      } else {
        const mins = Math.min(30, Math.round(runtime.totalSeconds / 60) + 2);
        runtime.totalSeconds = mins * 60;
        runtime.remainingSeconds = mins * 60;
        renderTimer();
      }
    });

    // Contrôles minuteur
    el.startPauseBtn.addEventListener('click', () => {
      if (runtime.isRunning) pauseTimer();
      else startTimer();
    });

    el.extendBtn.addEventListener('click', () => {
      runtime.totalSeconds += 10 * 60;
      runtime.remainingSeconds += 10 * 60;
      if (runtime.isRunning && runtime.endTimestamp) {
        runtime.endTimestamp += 10 * 60 * 1000;
      }
      renderTimer();
      showToast('+10 min ajoutées — garde ton élan !');
    });

    el.finishEarlyBtn.addEventListener('click', () => {
      pauseTimer();
      const mins = Math.max(1, Math.round(runtime.elapsedFocusedSeconds / 60));
      openCheckinModal(mins);
    });

    el.resetBtn.addEventListener('click', () => resetTimerToMode(runtime.mode));

    // Respiration guidée
    el.breathToggleBtn.addEventListener('click', toggleBreathing);
    el.breathPatternBtn.addEventListener('click', () => {
      state.breathPattern = state.breathPattern === '4-3-6' ? '4-4-4-4' : '4-3-6';
      saveState();
      el.breathPatternBtn.textContent = state.breathPattern;
      if (runtime.breathingActive) {
        stopBreathing();
        toggleBreathing();
      }
      showToast(`Respiration ${state.breathPattern === '4-3-6' ? 'Cohérence 4-3-6' : 'Carrée 4-4-4-4'}`);
    });

    // Sas à pensées parasites
    el.distractionForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const text = el.distractionInput.value.trim();
      if (!text) return;
      state.thoughts.unshift({ id: `t_${Date.now()}`, text, done: false, isDemo: false });
      el.distractionInput.value = '';
      if (runtime.mode === 'focus' && (runtime.isRunning || runtime.elapsedFocusedSeconds > 0)) {
        runtime.sessionDistractions += 1;
      }
      saveState();
      renderTimer();
      renderTodayAndThoughts();
      showToast('Pensée déposée en sécurité pour ta pause');
    });

    // Audio
    el.headerAudioBtn.addEventListener('click', toggleMasterAudio);
    el.soundMasterBtn.addEventListener('click', toggleMasterAudio);

    el.masterVolumeSlider.addEventListener('input', (e) => {
      state.masterVolume = Number(e.target.value);
      soundEngine.setMasterVolume(state.masterVolume);
      saveState();
      renderSoundUI();
    });

    el.chimeCycleBtn.addEventListener('click', () => {
      const order = ['bowl', 'harp', 'off'];
      const nextIdx = (order.indexOf(state.chimeMode) + 1) % order.length;
      state.chimeMode = order[nextIdx];
      saveState();
      renderSoundUI();
      if (state.chimeMode !== 'off') {
        soundEngine.playChime();
      }
      const names = { bowl: 'Bol cristallin', harp: 'Harpe douce', off: 'Carillon muet' };
      showToast(names[state.chimeMode]);
    });

    el.binauralFreqBtn.addEventListener('click', () => {
      state.binauralHz = state.binauralHz === 40 ? 10 : 40;
      soundEngine.setBinauralHz(state.binauralHz);
      saveState();
      renderSoundUI();
      showToast(state.binauralHz === 40 ? 'Onde Gamma 40 Hz (analyse profonde)' : 'Onde Alpha 10 Hz (calme créatif)');
    });

    el.soundRows.forEach((row) => {
      const track = row.dataset.track;
      const slider = row.querySelector('.track-slider');
      const toggleBtn = row.querySelector('.track-toggle');

      slider.addEventListener('input', (e) => updateTrackVolume(track, Number(e.target.value), true));
      toggleBtn.addEventListener('click', () => {
        const cur = state.soundLevels[track] || 0;
        if (cur > 0 && soundEngine.isPlaying) {
          updateTrackVolume(track, 0, false);
        } else {
          updateTrackVolume(track, cur > 0 ? cur : 50, true);
        }
      });
    });

    el.presetBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const preset = SOUND_PRESETS[btn.dataset.preset];
        if (!preset) return;
        if (btn.dataset.preset === 'focus_40') {
          state.binauralHz = 40;
          soundEngine.setBinauralHz(40);
        }
        applySoundLevels(preset, preset.label);
      });
    });

    el.saveMixBtn.addEventListener('click', () => {
      const hasAny = Object.values(state.soundLevels).some((v) => v > 0);
      if (!hasAny) {
        showToast('Active au moins une ambiance avant de sauver ton mix');
        return;
      }
      state.customMix = { ...state.soundLevels };
      saveState();
      renderSoundUI();
      showToast('Mix personnel enregistré sous « Mon mix »');
    });

    el.customMixBtn.addEventListener('click', () => {
      if (state.customMix) {
        applySoundLevels(state.customMix, 'Mon mix');
      }
    });

    // Mode Zen
    el.zenToggleBtn.addEventListener('click', toggleZenMode);

    // Semaine précédente / suivante
    el.weekPrevBtn.addEventListener('click', () => {
      runtime.weekOffset -= 1;
      renderWeeklySection();
    });
    el.weekNextBtn.addEventListener('click', () => {
      if (runtime.weekOffset >= 0) return;
      runtime.weekOffset += 1;
      renderWeeklySection();
    });

    // Onglets & Actions Journal
    el.tabSessionsBtn.addEventListener('click', () => setActiveTab('sessions'));
    el.tabThoughtsBtn.addEventListener('click', () => setActiveTab('thoughts'));

    el.clearDemoBtn.addEventListener('click', () => {
      state.sessions = state.sessions.filter((s) => !s.isDemo);
      state.thoughts = state.thoughts.filter((t) => !t.isDemo);
      saveState();
      renderMoodSelector();
      renderWeeklySection();
      showToast('Exemples effacés — prêt pour ta semaine réelle');
    });

    el.exportBtn.addEventListener('click', () => {
      const week = getWeekDates(runtime.weekOffset);
      const weekKeys = new Set(week.map((d) => d.key));
      const list = state.sessions.filter((s) => weekKeys.has(s.dateKey));
      const totalProd = list.reduce((a, s) => a + s.productiveMinutes, 0);
      const lines = [
        `# Bilan Deep Work — Clarté (${formatHoursMins(totalProd)} réellement productives)`,
        ...week.map((d) => {
          const mins = list.filter((s) => s.dateKey === d.key).reduce((a, s) => a + s.productiveMinutes, 0);
          return `- **${d.label} ${d.dayNum} ${d.monthShort}** : ${formatHoursMins(mins)}`;
        })
      ].join('\n');

      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(lines).then(() => showToast('Bilan Markdown copié !')).catch(() => showToast('Bilan : ' + formatHoursMins(totalProd)));
      } else {
        showToast('Bilan : ' + formatHoursMins(totalProd));
      }
    });

    // Modale Hors-écran
    const closeManual = () => el.manualModal.classList.add('hidden');
    el.manualSessionOpenBtn.addEventListener('click', () => {
      el.manualIntention.value = '';
      el.manualCategory.value = state.category;
      el.manualModal.classList.remove('hidden');
      el.manualIntention.focus();
    });
    el.manualCloseX.addEventListener('click', closeManual);
    el.manualCancelBtn.addEventListener('click', closeManual);
    el.manualModal.addEventListener('click', (e) => {
      if (e.target === el.manualModal) closeManual();
    });
    el.manualForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const intention = el.manualIntention.value.trim();
      const mins = Math.max(5, Math.min(240, Number(el.manualMinutes.value) || 45));
      const quality = Number(el.manualQuality.value) || 0.9;
      const hour = Number(el.manualSlot.value) || 10;
      const category = el.manualCategory.value || 'etude';
      if (!intention) return;

      state.sessions.push({
        id: `m_${Date.now()}`,
        dateKey: runtime.selectedDayKey,
        hour,
        intention,
        category,
        totalMinutes: mins,
        productiveMinutes: Math.max(1, Math.round(mins * quality)),
        quality,
        level: mins >= 65 ? 4 : (mins >= 45 ? 3 : (mins >= 30 ? 2 : 1)),
        distractions: 0,
        isDemo: false
      });
      saveState();
      closeManual();
      renderMoodSelector();
      renderWeeklySection();
      showToast(`+${Math.round(mins * quality)} min hors-écran ajoutées`);
    });

    // Modale Check-in
    el.qualityBtns.forEach((btn) => {
      btn.addEventListener('click', () => selectQualityOption(Number(btn.dataset.quality), Number(btn.dataset.delta)));
    });
    el.modalDiscardBtn.addEventListener('click', () => {
      closeCheckinModal();
      resetTimerToMode('focus');
    });
    el.modalContinueFlowBtn.addEventListener('click', () => commitPendingSession(true));
    el.modalSaveBreakBtn.addEventListener('click', () => commitPendingSession(false));

    // Modale Préférences
    const closeSettings = () => el.settingsModal.classList.add('hidden');
    el.settingsOpenBtn.addEventListener('click', () => {
      renderSettingsModal();
      el.settingsModal.classList.remove('hidden');
    });
    el.settingsCloseX.addEventListener('click', closeSettings);
    el.settingsCloseBtn.addEventListener('click', closeSettings);
    el.settingsModal.addEventListener('click', (e) => {
      if (e.target === el.settingsModal) closeSettings();
    });

    el.goalRangeInput.addEventListener('input', (e) => {
      state.dailyGoalHours = Number(e.target.value);
      el.goalModalValue.textContent = formatGoalHours(state.dailyGoalHours);
      saveState();
      renderMoodSelector();
      renderWeeklySection();
    });

    el.toggleWakelock.addEventListener('click', () => {
      state.wakeLockEnabled = !state.wakeLockEnabled;
      saveState();
      renderSettingsModal();
      if (state.wakeLockEnabled && runtime.isRunning) requestWakeLock();
      else releaseWakeLock();
    });

    el.toggleAutopauseSound.addEventListener('click', () => {
      state.autoPauseSoundOnBreak = !state.autoPauseSoundOnBreak;
      saveState();
      renderSettingsModal();
    });

    el.toggleNotifications.addEventListener('click', async () => {
      if (!('Notification' in window)) {
        showToast('Notifications non disponibles sur ce navigateur');
        return;
      }
      if (state.notificationsEnabled) {
        state.notificationsEnabled = false;
        saveState();
        renderSettingsModal();
        return;
      }
      if (Notification.permission === 'granted') {
        state.notificationsEnabled = true;
        saveState();
        renderSettingsModal();
        showToast('Notifications de fin de session activées');
      } else {
        const perm = await Notification.requestPermission();
        if (perm === 'granted') {
          state.notificationsEnabled = true;
          saveState();
          renderSettingsModal();
          showToast('Notifications activées');
        } else {
          renderSettingsModal();
          showToast('Autorisation refusée par le navigateur');
        }
      }
    });

    el.backupExportBtn.addEventListener('click', exportBackupJSON);
    el.backupImportBtn.addEventListener('click', () => el.backupFileInput.click());
    el.backupFileInput.addEventListener('change', (e) => {
      const file = e.target.files && e.target.files[0];
      if (file) importBackupJSON(file);
      e.target.value = '';
    });

    // Raccourcis clavier
    document.addEventListener('keydown', (e) => {
      const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
      if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
      const anyModalOpen = !el.checkinModal.classList.contains('hidden') ||
        !el.manualModal.classList.contains('hidden') ||
        !el.settingsModal.classList.contains('hidden') ||
        !el.installModal.classList.contains('hidden');
      if (anyModalOpen) {
        if (e.key === 'Escape') {
          el.manualModal.classList.add('hidden');
          el.settingsModal.classList.add('hidden');
          el.installModal.classList.add('hidden');
        }
        return;
      }

      if (e.code === 'Space') {
        e.preventDefault();
        if (runtime.isRunning) pauseTimer();
        else startTimer();
      } else if (e.key === 'r' || e.key === 'R') {
        resetTimerToMode(runtime.mode);
      } else if (e.key === 'm' || e.key === 'M') {
        toggleMasterAudio();
      } else if (e.key === 'f' || e.key === 'F') {
        toggleZenMode();
      }
    });
  }

  /* =========================================================================
     16. RACCOURCIS D'URL PWA & INITIALISATION
     ========================================================================= */
  function handleAppShortcutParams() {
    try {
      const params = new URLSearchParams(window.location.search);
      const lvl = Number(params.get('level'));
      if ([1, 2, 3, 4].includes(lvl)) {
        state.focusLevel = lvl;
        state.manualOffset = 0;
        saveState();
      }
      const action = params.get('action');
      if (action === 'start') {
        resetTimerToMode('focus');
        startTimer();
        showToast(`Bloc ${FOCUS_LEVELS[state.focusLevel].name} démarré via raccourci`);
      }
      if (params.has('action') || params.has('level')) {
        window.history.replaceState({}, '', window.location.pathname);
      }
    } catch (e) {
      // Ignore
    }
  }

  function applyAllRenders() {
    el.intentionInput.value = state.intention || '';
    soundEngine.setMasterVolume(state.masterVolume);
    soundEngine.setBinauralHz(state.binauralHz);
    Object.entries(state.soundLevels).forEach(([k, v]) => {
      soundEngine.levels[k] = (v || 0) / 100;
    });
    renderCategories();
    renderSteps();
    setActiveTab(runtime.activeTab);
    resetTimerToMode('focus');
    renderSoundUI();
    renderWeeklySection();
    updateInstallButtonVisibility();
  }

  function init() {
    buildDialTicks();
    bindEvents();
    registerServiceWorker();
    applyAllRenders();
    handleAppShortcutParams();
  }

  init();
})();
