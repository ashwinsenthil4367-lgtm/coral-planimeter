/* ==========================================================================
   CORAL PLANIMETER — Complete 2D HTML5 Canvas Arcade-Puzzle Engine
   ========================================================================== */

(() => {
  "use strict";

  // --------------------------------------------------------------------------
  // CONSTANTS & TERRAIN TYPES
  // --------------------------------------------------------------------------
  const TILE = {
    WATER: 0,
    CORAL: 1,
    UNSTABLE: 2,
    COLLAPSED: 3,
  };

  const CRUMBLE_DURATION_MS = 2000; // Exact 2-second crumble requirement
  const INITIAL_LIVES = 3;
  const STORAGE_KEY = "coral_planimeter_save_v1";

  // --------------------------------------------------------------------------
  // LEVEL DEFINITIONS (4 DISTINCT PROGRESSIVE LEVELS)
  // --------------------------------------------------------------------------
  const LEVELS = [
    {
      id: 1,
      name: "Coral Beginnings",
      subtitle: "Basic reef survey",
      difficulty: "Easy",
      diffClass: "diff-easy",
      gridSize: 8,
      targetArea: 8,
      timeLimit: null, // Untimed tutorial sector
      description:
        "Learn the twin-wheel planimeter on a calm 8×8 coral bed. Trace a closed boundary around exactly 8 grid cells.",
      instruction:
        "Guide: Trace the glowing 2×4 zone (or any 8-cell loop) and press Space to capture!",
      startLead: { r: 2, c: 1 },
      startAnchor: { r: 3, c: 1 },
      highlightZone: [
        { r: 3, c: 2 }, { r: 3, c: 3 }, { r: 3, c: 4 }, { r: 3, c: 5 },
        { r: 4, c: 2 }, { r: 4, c: 3 }, { r: 4, c: 4 }, { r: 4, c: 5 },
      ],
      corals: [
        [0, 0], [0, 7], [7, 0], [7, 7],
      ],
      unstable: [],
      barriers: [],
    },
    {
      id: 2,
      name: "Tidal Challenge",
      subtitle: "Calcifying barrier currents",
      difficulty: "Medium",
      diffClass: "diff-medium",
      gridSize: 10,
      targetArea: 15,
      timeLimit: 120,
      description:
        "Navigate a 10×10 reef shelf while dodging moving calcifying tide barriers. Capture exactly 15 grid cells.",
      instruction:
        "Watch the red patrol tracks! Time your crossings to enclose exactly 15 cells.",
      startLead: { r: 2, c: 1 },
      startAnchor: { r: 3, c: 1 },
      highlightZone: [],
      corals: [
        [0, 0], [0, 9], [9, 0], [9, 9],
        [1, 1], [8, 8], [4, 8], [5, 0],
      ],
      unstable: [],
      barriers: [
        {
          id: "b2_1",
          waypoints: [{ r: 0, c: 4 }, { r: 3, c: 4 }],
          speed: 1.35, // cells/sec
          phase: 0.1,
        },
        {
          id: "b2_2",
          waypoints: [{ r: 6, c: 5 }, { r: 9, c: 5 }],
          speed: 1.45,
          phase: 0.5,
        },
      ],
    },
    {
      id: 3,
      name: "Crumbling Reef",
      subtitle: "Unstable 2s coral shelves",
      difficulty: "Hard",
      diffClass: "diff-hard",
      gridSize: 12,
      targetArea: 24,
      timeLimit: 150,
      description:
        "Traverse a deep 12×12 bioluminescent reef with crumbling 2-second tiles, tide barriers, and narrow channels. Capture 24 cells.",
      instruction:
        "Amber tiles crumble 2.0s after stepping on them! Keep moving and avoid collapsed pits.",
      startLead: { r: 2, c: 2 },
      startAnchor: { r: 3, c: 2 },
      highlightZone: [],
      corals: [
        [0, 0], [0, 11], [11, 0], [11, 11],
        [1, 4], [1, 7],
        [4, 1], [5, 1], [4, 10], [5, 10],
        [9, 4], [9, 7], [8, 2], [8, 9],
      ],
      unstable: [
        [2, 4], [2, 5], [2, 6],
        [4, 9], [5, 9],
        [7, 4], [7, 5], [7, 6], [7, 7],
        [4, 2], [5, 2],
        [1, 5], [1, 6], [8, 4], [8, 5],
        [3, 1], [6, 1], [3, 10], [6, 10],
      ],
      barriers: [
        {
          id: "b3_1",
          waypoints: [{ r: 0, c: 3 }, { r: 2, c: 3 }],
          speed: 1.45,
          phase: 0.2,
        },
        {
          id: "b3_2",
          waypoints: [{ r: 7, c: 8 }, { r: 10, c: 8 }],
          speed: 1.55,
          phase: 0.65,
        },
      ],
    },
    {
      id: 4,
      name: "The Final Atoll",
      subtitle: "Expert sanctuary mastery",
      difficulty: "Expert",
      diffClass: "diff-expert",
      gridSize: 14,
      targetArea: 35,
      timeLimit: 180,
      description:
        "Conquer the 14×14 sacred atoll combining fast tide barriers, crumbling passes, and tight coral walls. Capture exactly 35 cells.",
      instruction:
        "Final Atoll: Pause on solid staging tiles to time the fast barriers across unstable corridors!",
      startLead: { r: 2, c: 2 },
      startAnchor: { r: 3, c: 2 },
      highlightZone: [],
      corals: [
        [0, 0], [0, 1], [1, 0],
        [0, 13], [0, 12], [1, 13],
        [13, 0], [12, 0], [13, 1],
        [13, 13], [12, 13], [13, 12],
        [1, 5], [1, 6], [1, 7],
        [9, 5], [9, 6], [9, 7],
        [4, 1], [5, 1], [6, 1],
        [4, 11], [5, 11], [6, 11],
        [11, 3], [11, 4], [11, 9], [11, 10],
        [3, 12], [7, 12],
      ],
      unstable: [
        [2, 4], [2, 5], [2, 6], [2, 7],
        [3, 10], [4, 10], [5, 10],
        [8, 7], [8, 6], [8, 5],
        [7, 2], [6, 2],
        [1, 3], [1, 9], [10, 4], [10, 8],
        [3, 1], [7, 1], [3, 11], [7, 11],
      ],
      barriers: [
        {
          id: "b4_1",
          waypoints: [{ r: 0, c: 9 }, { r: 2, c: 9 }],
          speed: 1.95,
          phase: 0.15,
        },
        {
          id: "b4_2",
          waypoints: [{ r: 7, c: 10 }, { r: 7, c: 13 }],
          speed: 2.05,
          phase: 0.45,
        },
        {
          id: "b4_3",
          waypoints: [{ r: 8, c: 3 }, { r: 11, c: 3 }],
          speed: 2.15,
          phase: 0.75,
        },
        {
          id: "b4_4",
          waypoints: [{ r: 4, c: 2 }, { r: 4, c: 5 }],
          speed: 1.85,
          phase: 0.35,
        },
      ],
    },
  ];

  // --------------------------------------------------------------------------
  // WEB AUDIO ENGINE (CORS-FREE UNDERWATER MUSIC & SFX)
  // --------------------------------------------------------------------------
  class SoundEngine {
    constructor() {
      this.enabled = true;
      this.ctx = null;
      this.masterGain = null;
      this.ambientGain = null;
      this.ambientOscs = [];
      this.ambientTimer = null;
      this.ambientRunning = false;
      this.chordStep = 0;
    }

    initContext() {
      if (this.ctx) {
        if (this.ctx.state === "suspended" && this.enabled) {
          this.ctx.resume().catch(() => {});
        }
        return true;
      }
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      try {
        this.ctx = new AudioCtx();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.enabled ? 0.55 : 0;
        this.masterGain.connect(this.ctx.destination);
        if (this.enabled) {
          this.startAmbient();
        }
        return true;
      } catch {
        return false;
      }
    }

    setEnabled(val) {
      this.enabled = Boolean(val);
      if (this.masterGain && this.ctx) {
        const now = this.ctx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.setTargetAtTime(this.enabled ? 0.55 : 0, now, 0.08);
      }
      if (this.enabled) {
        if (this.ctx && this.ctx.state === "suspended") {
          this.ctx.resume().catch(() => {});
        }
        if (this.ctx && !this.ambientRunning) {
          this.startAmbient();
        }
      }
    }

    startAmbient() {
      if (!this.ctx || this.ambientRunning) return;
      this.ambientRunning = true;

      this.ambientGain = this.ctx.createGain();
      this.ambientGain.gain.value = 0.22;

      const filter = this.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.value = 420;
      filter.Q.value = 1.5;

      // Slow underwater filter swell
      const lfo = this.ctx.createOscillator();
      const lfoGain = this.ctx.createGain();
      lfo.frequency.value = 0.14;
      lfoGain.gain.value = 180;
      lfo.connect(lfoGain);
      lfoGain.connect(filter.frequency);
      lfo.start();

      filter.connect(this.ambientGain);
      this.ambientGain.connect(this.masterGain);

      const baseFreqs = [65.41, 98.0, 146.83]; // C2, G2, D3 deep ocean drone
      this.ambientOscs = baseFreqs.map((f, idx) => {
        const osc = this.ctx.createOscillator();
        const oscGain = this.ctx.createGain();
        osc.type = idx === 0 ? "sine" : "triangle";
        osc.frequency.value = f;
        oscGain.gain.value = idx === 0 ? 0.45 : 0.2;
        osc.connect(oscGain);
        oscGain.connect(filter);
        osc.start();
        return { osc, oscGain };
      });
      this.ambientOscs.push({ osc: lfo, oscGain: lfoGain });

      // Gentle bioluminescent shimmer chimes
      const scale = [261.63, 293.66, 392.0, 440.0, 523.25, 587.33];
      this.ambientTimer = window.setInterval(() => {
        if (!this.enabled || !this.ctx || this.ctx.state !== "running") return;
        const freq = scale[this.chordStep % scale.length];
        this.chordStep = (this.chordStep + 2 + (this.chordStep % 3)) % scale.length;
        this.playTone(freq, "sine", 1.1, 0.045, 0.22);
      }, 2800);
    }

    playTone(freq, type = "sine", duration = 0.15, volume = 0.25, attack = 0.01, slideTo = null) {
      if (!this.enabled) return;
      if (!this.initContext() || !this.ctx || this.ctx.state !== "running") return;
      const now = this.ctx.currentTime;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      if (slideTo) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
      }
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(volume, now + attack);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
      osc.connect(gain);
      gain.connect(this.masterGain);
      osc.start(now);
      osc.stop(now + duration + 0.02);
    }

    playMove() {
      this.playTone(390, "sine", 0.075, 0.16, 0.004, 540);
    }

    playUndo() {
      this.playTone(460, "sine", 0.08, 0.14, 0.004, 300);
    }

    playLoopReady(exact) {
      if (exact) {
        this.playTone(523.25, "triangle", 0.16, 0.18, 0.01);
        setTimeout(() => this.playTone(783.99, "sine", 0.22, 0.2, 0.01), 65);
      } else {
        this.playTone(392.0, "sine", 0.14, 0.14, 0.01);
      }
    }

    playCapture() {
      const notes = [523.25, 659.25, 783.99, 1046.5];
      notes.forEach((n, i) => {
        setTimeout(() => this.playTone(n, "triangle", 0.34, 0.22, 0.01), i * 55);
      });
    }

    playInvalid() {
      this.playTone(190, "sawtooth", 0.18, 0.14, 0.01, 130);
    }

    playWarning() {
      this.playTone(680, "triangle", 0.11, 0.13, 0.005, 580);
    }

    playCollision() {
      this.playTone(150, "sawtooth", 0.32, 0.28, 0.005, 48);
      setTimeout(() => this.playTone(110, "square", 0.22, 0.16, 0.005, 40), 40);
    }

    playLevelComplete() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51];
      notes.forEach((n, i) => {
        setTimeout(() => this.playTone(n, "triangle", 0.38, 0.22, 0.012), i * 85);
      });
    }

    playVictory() {
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
      notes.forEach((n, i) => {
        setTimeout(() => this.playTone(n, "triangle", 0.55, 0.25, 0.015), i * 95);
      });
    }
  }

  // --------------------------------------------------------------------------
  // FLOOD-FILL & CLOSED-LOOP TERRITORY ENGINE
  // --------------------------------------------------------------------------
  const TerritoryEngine = {
    key(r, c) {
      return `${r},${c}`;
    },

    isAdjacent(a, b) {
      return Math.abs(a.r - b.r) + Math.abs(a.c - b.c) === 1;
    },

    /**
     * Evaluates whether the current trail closes a valid loop (either by stepping
     * back onto an earlier trail cell or standing orthogonally adjacent to one).
     * Returns { closed, loopCells, enclosedCells, count, reason }.
     */
    evaluateTrail(trail, grid, gridSize) {
      if (!trail || trail.length < 8) {
        return {
          closed: false,
          loopCells: [],
          enclosedCells: [],
          count: 0,
          reason: "Trace at least 8 cells to enclose a reef loop.",
        };
      }

      const head = trail[trail.length - 1];

      const runFloodFill = (rawSlice, exactOverlap) => {
        const boundarySet = new Set();
        const loopCells = [];
        for (const cell of rawSlice) {
          const k = this.key(cell.r, cell.c);
          if (!boundarySet.has(k)) {
            boundarySet.add(k);
            loopCells.push({ r: cell.r, c: cell.c });
          }
        }

        // Flood-fill (BFS) from padded outside ocean ring (N+2 x N+2)
        const pad = gridSize + 2;
        const outside = Array.from({ length: pad }, () => new Uint8Array(pad));
        const queue = [[0, 0]];
        outside[0][0] = 1;
        let qHead = 0;

        const dirs = [
          [-1, 0],
          [1, 0],
          [0, -1],
          [0, 1],
        ];

        while (qHead < queue.length) {
          const [rr, cc] = queue[qHead++];
          for (const [dr, dc] of dirs) {
            const nrr = rr + dr;
            const ncc = cc + dc;
            if (nrr < 0 || nrr >= pad || ncc < 0 || ncc >= pad) continue;
            if (outside[nrr][ncc]) continue;
            const gr = nrr - 1;
            const gc = ncc - 1;
            if (gr >= 0 && gr < gridSize && gc >= 0 && gc < gridSize) {
              if (boundarySet.has(this.key(gr, gc))) continue;
            }
            outside[nrr][ncc] = 1;
            queue.push([nrr, ncc]);
          }
        }

        const enclosedCells = [];
        for (let r = 0; r < gridSize; r++) {
          for (let c = 0; c < gridSize; c++) {
            if (boundarySet.has(this.key(r, c))) continue;
            if (outside[r + 1][c + 1]) continue;
            const cellType = grid[r][c];
            if (cellType === TILE.CORAL || cellType === TILE.COLLAPSED) continue;
            enclosedCells.push({ r, c });
          }
        }

        return {
          closed: true,
          exactOverlap,
          loopCells,
          enclosedCells,
          count: enclosedCells.length,
          reason:
            enclosedCells.length > 0
              ? `Loop closed (${enclosedCells.length} cells enclosed).`
              : "Loop encloses 0 open reef cells.",
        };
      };

      // 1. Check exact revisit of an earlier trail node (cycle length >= 8)
      for (let i = 0; i <= trail.length - 9; i++) {
        if (trail[i].r === head.r && trail[i].c === head.c) {
          return runFloodFill(trail.slice(i, trail.length - 1), true);
        }
      }

      // 2. Otherwise check orthogonal adjacency to an earlier node that encloses > 0 open cells
      for (let i = 0; i <= trail.length - 8; i++) {
        if (this.isAdjacent(head, trail[i])) {
          const res = runFloodFill(trail.slice(i), false);
          if (res.count > 0) {
            return res;
          }
        }
      }

      return {
        closed: false,
        loopCells: [],
        enclosedCells: [],
        count: 0,
        reason: "Boundary is not closed yet. Return to your trail to close the loop.",
      };
    },
  };

  // --------------------------------------------------------------------------
  // BACKGROUND OCEAN ANIMATION CANVAS
  // --------------------------------------------------------------------------
  class OceanBackdrop {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext("2d");
      this.bubbles = [];
      this.motes = [];
      this.kelp = [];
      this.width = 0;
      this.height = 0;
      this.resize();
      window.addEventListener("resize", () => this.resize());
    }

    resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.width = window.innerWidth;
      this.height = window.innerHeight;
      this.canvas.width = Math.floor(this.width * dpr);
      this.canvas.height = Math.floor(this.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.seedEntities();
    }

    seedEntities() {
      const bubbleCount = Math.max(24, Math.floor(this.width / 42));
      this.bubbles = Array.from({ length: bubbleCount }, () => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 2 + Math.random() * 5.5,
        speed: 18 + Math.random() * 34,
        swayAmp: 6 + Math.random() * 14,
        phase: Math.random() * Math.PI * 2,
      }));

      const moteCount = Math.max(36, Math.floor(this.width / 26));
      const palette = ["#22d3ee", "#2dd4bf", "#a855f7", "#38bdf8"];
      this.motes = Array.from({ length: moteCount }, (_, i) => ({
        x: Math.random() * this.width,
        y: Math.random() * this.height,
        r: 1.2 + Math.random() * 2.4,
        vx: (Math.random() - 0.5) * 14,
        vy: -4 - Math.random() * 10,
        color: palette[i % palette.length],
        phase: Math.random() * Math.PI * 2,
      }));

      const kelpCount = Math.max(10, Math.floor(this.width / 110));
      this.kelp = Array.from({ length: kelpCount }, (_, i) => ({
        x: ((i + 0.5) / kelpCount) * this.width + (Math.random() - 0.5) * 40,
        h: 70 + Math.random() * 110,
        hue: i % 2 === 0 ? "rgba(45, 212, 191, 0.16)" : "rgba(168, 85, 247, 0.14)",
        phase: Math.random() * Math.PI * 2,
      }));
    }

    render(timeSec, dt) {
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);

      // Subtle swaying caustic light shafts from above
      for (let i = 0; i < 5; i++) {
        const xBase = w * (0.12 + i * 0.2) + Math.sin(timeSec * 0.35 + i) * 35;
        const grad = ctx.createLinearGradient(xBase, 0, xBase + 70, h * 0.72);
        grad.addColorStop(0, "rgba(34, 211, 238, 0.08)");
        grad.addColorStop(1, "rgba(34, 211, 238, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(xBase - 35, 0);
        ctx.lineTo(xBase + 55, 0);
        ctx.lineTo(xBase + 165, h * 0.78);
        ctx.lineTo(xBase - 75, h * 0.78);
        ctx.closePath();
        ctx.fill();
      }

      // Swaying sea plants along bottom
      for (const k of this.kelp) {
        const sway = Math.sin(timeSec * 1.1 + k.phase) * 22;
        ctx.strokeStyle = k.hue;
        ctx.lineWidth = 8;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(k.x, h + 6);
        ctx.quadraticCurveTo(k.x + sway * 0.5, h - k.h * 0.55, k.x + sway, h - k.h);
        ctx.stroke();
      }

      // Bioluminescent motes
      for (const m of this.motes) {
        m.x += m.vx * dt;
        m.y += m.vy * dt;
        if (m.y < -10) {
          m.y = h + 10;
          m.x = Math.random() * w;
        }
        if (m.x < -10) m.x = w + 10;
        if (m.x > w + 10) m.x = -10;
        const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(timeSec * 2 + m.phase));
        ctx.globalAlpha = alpha;
        ctx.fillStyle = m.color;
        ctx.beginPath();
        ctx.arc(m.x, m.y, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      // Rising bubbles
      for (const b of this.bubbles) {
        b.y -= b.speed * dt;
        if (b.y < -16) {
          b.y = h + 16;
          b.x = Math.random() * w;
        }
        const bx = b.x + Math.sin(timeSec * 1.6 + b.phase) * b.swayAmp;
        ctx.strokeStyle = "rgba(165, 243, 252, 0.32)";
        ctx.fillStyle = "rgba(34, 211, 238, 0.08)";
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(bx, b.y, b.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
        ctx.beginPath();
        ctx.arc(bx - b.r * 0.32, b.y - b.r * 0.32, Math.max(0.7, b.r * 0.25), 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // --------------------------------------------------------------------------
  // MAIN GAME CONTROLLER
  // --------------------------------------------------------------------------
  class CoralPlanimeterGame {
    constructor() {
      this.sound = new SoundEngine();
      this.backdrop = new OceanBackdrop(document.getElementById("bg-canvas"));

      // Canvas & sizing
      this.canvas = document.getElementById("game-canvas");
      this.ctx = this.canvas.getContext("2d");
      this.canvasFrame = document.getElementById("canvas-frame");
      this.canvasPx = 560;
      this.cellSize = 56;
      this.boardPad = 16;

      // Persistent progress
      this.progress = this.loadProgress();
      this.sound.setEnabled(this.progress.soundEnabled);

      // Active game state
      this.screen = "menu"; // menu | levels | instructions | game | complete | gameover | victory
      this.currentLevelIdx = 0;
      this.level = null;
      this.grid = [];
      this.unstableTimers = new Map(); // key -> { triggered: bool, elapsedMs: number, warned: bool }
      this.barriers = [];
      this.lead = { r: 0, c: 0 };
      this.anchor = { r: 0, c: 0 };
      this.visualLead = { r: 0, c: 0 };
      this.visualAnchor = { r: 0, c: 0 };
      this.trail = [];
      this.evalResult = { closed: false, loopCells: [], enclosedCells: [], count: 0 };
      this.lives = INITIAL_LIVES;
      this.score = 0;
      this.timeRemaining = null;
      this.attemptPhase = "playing"; // playing | paused | capturing | resetting | complete | gameover
      this.statusText = "Ready";
      this.hoverCell = null;
      this.autoQueue = [];
      this.autoStepTimer = 0;
      this.particles = [];
      this.rings = [];
      this.floatingTexts = [];
      this.captureGlowCells = [];
      this.flashFeedbackTimer = 0;
      this.flashFeedbackType = "none"; // none | error | success
      this.barrierWarnActive = false;
      this.barrierWarnCooldown = 0;
      this.shakeTimer = 0;
      this.wheelAngle = 0;
      this.lastFrameTime = performance.now();

      this.cacheDOM();
      this.bindEvents();
      this.syncSoundUI();
      this.renderLevelCards();
      this.updatePlayButtonLabel();
      this.resizeGameCanvas();

      window.addEventListener("resize", () => this.resizeGameCanvas());
      requestAnimationFrame((ts) => this.loop(ts));
    }

    // ------------------------------------------------------------------------
    // PROGRESS STORAGE
    // ------------------------------------------------------------------------
    loadProgress() {
      const defaults = {
        unlockedLevel: 1,
        completed: {}, // { 1: bestScore, ... }
        soundEnabled: true,
      };
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return defaults;
        const parsed = JSON.parse(raw);
        return {
          unlockedLevel: Math.max(1, Math.min(4, Number(parsed.unlockedLevel) || 1)),
          completed: parsed.completed && typeof parsed.completed === "object" ? parsed.completed : {},
          soundEnabled: parsed.soundEnabled !== undefined ? Boolean(parsed.soundEnabled) : true,
        };
      } catch {
        return defaults;
      }
    }

    saveProgress() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.progress));
      } catch {
        // Ignore storage errors in restricted environments
      }
    }

    // ------------------------------------------------------------------------
    // DOM BINDINGS
    // ------------------------------------------------------------------------
    cacheDOM() {
      this.screens = {
        menu: document.getElementById("screen-menu"),
        levels: document.getElementById("screen-levels"),
        instructions: document.getElementById("screen-instructions"),
        game: document.getElementById("screen-game"),
        complete: document.getElementById("screen-complete"),
        gameover: document.getElementById("screen-gameover"),
        victory: document.getElementById("screen-victory"),
      };
      this.els = {
        btnPlay: document.getElementById("btn-play"),
        btnPlayLabel: document.getElementById("btn-play-label"),
        btnLevels: document.getElementById("btn-levels"),
        btnInstructions: document.getElementById("btn-instructions"),
        btnMenuSound: document.getElementById("btn-menu-sound"),
        menuSoundDot: document.getElementById("menu-sound-dot"),
        menuSoundStatus: document.getElementById("menu-sound-status"),
        btnLevelsBack: document.getElementById("btn-levels-back"),
        btnLevelsSound: document.getElementById("btn-levels-sound"),
        levelsGrid: document.getElementById("levels-grid"),
        btnResetProgress: document.getElementById("btn-reset-progress"),
        btnInstBack: document.getElementById("btn-instructions-back"),
        btnInstSound: document.getElementById("btn-inst-sound"),

        hudLevelBadge: document.getElementById("hud-level-badge"),
        hudProgress: document.getElementById("hud-progress"),
        hudScore: document.getElementById("hud-score"),
        hudAreaPill: document.getElementById("hud-area-pill"),
        hudCaptured: document.getElementById("hud-captured"),
        hudTarget: document.getElementById("hud-target"),
        hudTime: document.getElementById("hud-time"),
        hudLives: document.getElementById("hud-lives"),
        hudStatus: document.getElementById("hud-status"),
        btnHudSound: document.getElementById("btn-hud-sound"),
        btnHudPause: document.getElementById("btn-hud-pause"),
        btnHudRestart: document.getElementById("btn-hud-restart"),
        btnHudMenu: document.getElementById("btn-hud-menu"),
        feedbackBanner: document.getElementById("feedback-banner"),
        btnCapture: document.getElementById("btn-capture"),
        btnUndo: document.getElementById("btn-undo"),
        btnClearTrace: document.getElementById("btn-clear-trace"),

        overlayPause: document.getElementById("overlay-pause"),
        btnResume: document.getElementById("btn-resume"),
        btnPauseRestart: document.getElementById("btn-pause-restart"),
        btnPauseSound: document.getElementById("btn-pause-sound"),
        btnPauseLevels: document.getElementById("btn-pause-levels"),
        btnPauseMenu: document.getElementById("btn-pause-menu"),

        completeTitle: document.getElementById("complete-title"),
        completeSubtitle: document.getElementById("complete-subtitle"),
        completeArea: document.getElementById("complete-area"),
        completeScore: document.getElementById("complete-score"),
        completeTotalScore: document.getElementById("complete-total-score"),
        completeUnlockMsg: document.getElementById("complete-unlock-msg"),
        btnNextLevel: document.getElementById("btn-next-level"),
        btnCompleteReplay: document.getElementById("btn-complete-replay"),
        btnCompleteLevels: document.getElementById("btn-complete-levels"),

        gameoverReason: document.getElementById("gameover-reason"),
        gameoverLevel: document.getElementById("gameover-level"),
        gameoverScore: document.getElementById("gameover-score"),
        btnRetry: document.getElementById("btn-retry"),
        btnGameoverLevels: document.getElementById("btn-gameover-levels"),
        btnGameoverMenu: document.getElementById("btn-gameover-menu"),

        victoryTotalScore: document.getElementById("victory-total-score"),
        victoryLevelsSummary: document.getElementById("victory-levels-summary"),
        btnPlayAgain: document.getElementById("btn-play-again"),
        btnVictoryLevels: document.getElementById("btn-victory-levels"),
        btnVictoryMenu: document.getElementById("btn-victory-menu"),
      };
    }

    bindEvents() {
      const unlockAudio = () => this.sound.initContext();

      // Main Menu
      this.els.btnPlay.addEventListener("click", () => {
        unlockAudio();
        const targetLvl = Math.min(this.progress.unlockedLevel, LEVELS.length);
        this.startLevel(targetLvl - 1, true);
      });
      this.els.btnLevels.addEventListener("click", () => {
        unlockAudio();
        this.renderLevelCards();
        this.showScreen("levels");
      });
      this.els.btnInstructions.addEventListener("click", () => {
        unlockAudio();
        this.showScreen("instructions");
      });

      // Sound toggles
      const toggleSound = () => {
        unlockAudio();
        this.progress.soundEnabled = !this.progress.soundEnabled;
        this.sound.setEnabled(this.progress.soundEnabled);
        this.saveProgress();
        this.syncSoundUI();
      };
      this.els.btnMenuSound.addEventListener("click", toggleSound);
      this.els.btnLevelsSound.addEventListener("click", toggleSound);
      this.els.btnInstSound.addEventListener("click", toggleSound);
      this.els.btnHudSound.addEventListener("click", toggleSound);
      this.els.btnPauseSound.addEventListener("click", toggleSound);

      // Navigation buttons
      this.els.btnLevelsBack.addEventListener("click", () => this.showScreen("menu"));
      this.els.btnInstBack.addEventListener("click", () => this.showScreen("menu"));
      this.els.btnResetProgress.addEventListener("click", () => {
        this.progress.unlockedLevel = 1;
        this.progress.completed = {};
        this.saveProgress();
        this.renderLevelCards();
        this.updatePlayButtonLabel();
      });

      // Gameplay HUD & controls
      this.els.btnHudPause.addEventListener("click", () => this.togglePause());
      this.els.btnHudRestart.addEventListener("click", () => this.restartLevel());
      this.els.btnHudMenu.addEventListener("click", () => this.showScreen("menu"));
      this.els.btnCapture.addEventListener("click", () => {
        unlockAudio();
        this.attemptCapture();
      });
      this.els.btnUndo.addEventListener("click", () => {
        unlockAudio();
        this.undoLastStep();
      });
      this.els.btnClearTrace.addEventListener("click", () => {
        unlockAudio();
        this.clearTrace();
      });

      // Touch D-Pad
      document.querySelectorAll(".dpad-btn").forEach((btn) => {
        btn.addEventListener("click", () => {
          unlockAudio();
          const dir = btn.dataset.dir;
          if (dir === "up") this.handleDirectionalMove(-1, 0);
          if (dir === "down") this.handleDirectionalMove(1, 0);
          if (dir === "left") this.handleDirectionalMove(0, -1);
          if (dir === "right") this.handleDirectionalMove(0, 1);
        });
      });

      // Pause overlay
      this.els.btnResume.addEventListener("click", () => this.togglePause(false));
      this.els.btnPauseRestart.addEventListener("click", () => this.restartLevel());
      this.els.btnPauseLevels.addEventListener("click", () => {
        this.renderLevelCards();
        this.showScreen("levels");
      });
      this.els.btnPauseMenu.addEventListener("click", () => this.showScreen("menu"));

      // Level Completed screen
      this.els.btnNextLevel.addEventListener("click", () => {
        const nextIdx = this.currentLevelIdx + 1;
        if (nextIdx < LEVELS.length) {
          this.startLevel(nextIdx, false);
        } else {
          this.showFinalVictory();
        }
      });
      this.els.btnCompleteReplay.addEventListener("click", () => this.startLevel(this.currentLevelIdx, false));
      this.els.btnCompleteLevels.addEventListener("click", () => {
        this.renderLevelCards();
        this.showScreen("levels");
      });

      // Game Over screen
      this.els.btnRetry.addEventListener("click", () => this.startLevel(this.currentLevelIdx, true));
      this.els.btnGameoverLevels.addEventListener("click", () => {
        this.renderLevelCards();
        this.showScreen("levels");
      });
      this.els.btnGameoverMenu.addEventListener("click", () => this.showScreen("menu"));

      // Final Victory screen
      this.els.btnPlayAgain.addEventListener("click", () => this.startLevel(0, true));
      this.els.btnVictoryLevels.addEventListener("click", () => {
        this.renderLevelCards();
        this.showScreen("levels");
      });
      this.els.btnVictoryMenu.addEventListener("click", () => this.showScreen("menu"));

      // Canvas mouse & pointer interactions
      this.canvas.addEventListener("mousemove", (e) => {
        this.hoverCell = this.getGridCellFromPointer(e);
      });
      this.canvas.addEventListener("mouseleave", () => {
        this.hoverCell = null;
      });
      this.canvas.addEventListener("click", (e) => {
        unlockAudio();
        if (this.screen !== "game" || this.attemptPhase !== "playing") return;
        const cell = this.getGridCellFromPointer(e);
        if (cell) this.handleCanvasCellClick(cell);
      });

      // Keyboard controls (no accidental repeat!)
      window.addEventListener("keydown", (e) => {
        if (this.screen !== "game") return;

        const key = e.key;
        const moveMap = {
          ArrowUp: [-1, 0],
          ArrowDown: [1, 0],
          ArrowLeft: [0, -1],
          ArrowRight: [0, 1],
          w: [-1, 0],
          W: [-1, 0],
          s: [1, 0],
          S: [1, 0],
          a: [0, -1],
          A: [0, -1],
          d: [0, 1],
          D: [0, 1],
        };

        if (moveMap[key] || e.code === "Space" || key === "Escape") {
          e.preventDefault();
        }

        // Prevent accidental repeated movement from held keys
        if (e.repeat) return;

        unlockAudio();

        if (key === "Escape") {
          if (this.attemptPhase === "playing" || this.attemptPhase === "paused") {
            this.togglePause();
          }
          return;
        }

        if (key === "r" || key === "R") {
          if (this.attemptPhase === "playing" || this.attemptPhase === "paused") {
            this.restartLevel();
          }
          return;
        }

        if (this.attemptPhase !== "playing") return;

        if (moveMap[key]) {
          this.autoQueue = [];
          const [dr, dc] = moveMap[key];
          this.handleDirectionalMove(dr, dc);
          return;
        }

        if (e.code === "Space") {
          this.autoQueue = [];
          this.attemptCapture();
          return;
        }

        if (key === "c" || key === "C") {
          this.autoQueue = [];
          this.clearTrace();
        }
      });
    }

    showScreen(name) {
      this.screen = name;
      Object.entries(this.screens).forEach(([k, el]) => {
        el.classList.toggle("active", k === name);
      });
      this.els.overlayPause.classList.add("hidden");
      if (name === "game") {
        requestAnimationFrame(() => this.resizeGameCanvas());
      }
      if (name === "menu") {
        this.updatePlayButtonLabel();
      }
    }

    syncSoundUI() {
      const on = this.progress.soundEnabled;
      this.els.btnMenuSound.textContent = on ? "🔊 Sound ON" : "🔇 Sound OFF";
      this.els.btnMenuSound.classList.toggle("active", on);
      this.els.btnMenuSound.setAttribute("aria-pressed", String(on));
      this.els.menuSoundDot.classList.toggle("muted", !on);
      this.els.menuSoundStatus.textContent = on
        ? "Sound: ON (Ambient & Effects)"
        : "Sound: OFF (Muted)";

      const miniLabel = on ? "🔊 ON" : "🔇 OFF";
      this.els.btnLevelsSound.textContent = miniLabel;
      this.els.btnInstSound.textContent = miniLabel;
      this.els.btnHudSound.textContent = on ? "🔊" : "🔇";
      this.els.btnPauseSound.textContent = on ? "🔊 Sound: ON" : "🔇 Sound: OFF";
    }

    updatePlayButtonLabel() {
      const lvl = Math.min(this.progress.unlockedLevel, LEVELS.length);
      this.els.btnPlayLabel.textContent =
        lvl > 1 ? `Play Level ${lvl}` : "Play Game";
    }

    renderLevelCards() {
      this.els.levelsGrid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const isUnlocked = lvl.id <= this.progress.unlockedLevel;
        const bestScore = this.progress.completed[lvl.id];
        const isDone = bestScore !== undefined;

        const card = document.createElement("div");
        card.className = `level-card ${isUnlocked ? "unlocked" : "locked"} ${isDone ? "completed" : ""}`;
        card.setAttribute("data-level-id", String(lvl.id));

        const statusMarkup = isDone
          ? `<span class="status-badge status-completed">✓ Completed (Best: ${bestScore})</span>`
          : isUnlocked
          ? `<span class="status-badge status-unlocked">◈ Unlocked</span>`
          : `<span class="status-badge status-locked">🔒 Complete Level ${lvl.id - 1} to Unlock</span>`;

        card.innerHTML = `
          <div class="level-card-top">
            <span class="level-num">Level ${lvl.id}</span>
            <span class="diff-badge ${lvl.diffClass}">${lvl.difficulty}</span>
          </div>
          <h3 class="level-name">${lvl.name}</h3>
          <p class="level-desc">${lvl.description}</p>
          <div class="level-meta">
            <span>Grid: ${lvl.gridSize}×${lvl.gridSize}</span>
            <span>Target: ${lvl.targetArea} cells</span>
            <span>${lvl.timeLimit ? `Timer: ${lvl.timeLimit}s` : "Untimed"}</span>
          </div>
          <div class="level-card-footer">
            ${statusMarkup}
            <button class="btn ${isUnlocked ? "btn-primary" : "btn-ghost"} btn-sm" ${isUnlocked ? "" : "disabled"}>
              ${isUnlocked ? (isDone ? "Replay" : "Play") : "Locked"}
            </button>
          </div>
        `;

        if (isUnlocked) {
          const btn = card.querySelector("button");
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            this.sound.initContext();
            this.startLevel(idx, true);
          });
          card.style.cursor = "pointer";
          card.addEventListener("click", () => {
            this.sound.initContext();
            this.startLevel(idx, true);
          });
        }

        this.els.levelsGrid.appendChild(card);
      });
    }

    // ------------------------------------------------------------------------
    // LEVEL INITIALIZATION & RESET
    // ------------------------------------------------------------------------
    startLevel(levelIdx, resetTotalScore = false) {
      this.currentLevelIdx = levelIdx;
      this.level = LEVELS[levelIdx];
      if (resetTotalScore) {
        this.score = 0;
      }
      this.lives = INITIAL_LIVES;
      this.timeRemaining = this.level.timeLimit;
      this.buildLevelGrid();
      this.resetAttemptState(true);
      this.showScreen("game");
      this.resizeGameCanvas();
      this.setFeedback(this.level.instruction, "info");
      this.updateHUD();
    }

    restartLevel() {
      if (!this.level) return;
      this.lives = INITIAL_LIVES;
      this.timeRemaining = this.level.timeLimit;
      this.buildLevelGrid();
      this.resetAttemptState(true);
      this.els.overlayPause.classList.add("hidden");
      this.setFeedback(`Level ${this.level.id} restarted. Capture ${this.level.targetArea} cells!`, "info");
      this.updateHUD();
    }

    buildLevelGrid() {
      const n = this.level.gridSize;
      this.grid = Array.from({ length: n }, () => new Uint8Array(n));
      this.unstableTimers.clear();

      for (const [r, c] of this.level.corals) {
        this.grid[r][c] = TILE.CORAL;
      }
      for (const [r, c] of this.level.unstable) {
        this.grid[r][c] = TILE.UNSTABLE;
        this.unstableTimers.set(TerritoryEngine.key(r, c), {
          triggered: false,
          elapsedMs: 0,
          warned: false,
        });
      }

      // Reset moving barriers
      this.barriers = this.level.barriers.map((b) => ({
        id: b.id,
        waypoints: b.waypoints,
        speed: b.speed,
        phase: b.phase || 0,
        pos: { ...b.waypoints[0] },
        prevPos: { ...b.waypoints[0] },
        angle: 0,
      }));
    }

    resetAttemptState(restoreUnstable = true) {
      if (restoreUnstable) {
        const n = this.level.gridSize;
        for (let r = 0; r < n; r++) {
          for (let c = 0; c < n; c++) {
            if (this.grid[r][c] === TILE.COLLAPSED) {
              this.grid[r][c] = TILE.UNSTABLE;
            }
          }
        }
        for (const [, state] of this.unstableTimers.entries()) {
          state.triggered = false;
          state.elapsedMs = 0;
          state.warned = false;
        }
      }

      this.lead = { ...this.level.startLead };
      this.anchor = { ...this.level.startAnchor };
      this.visualLead = { ...this.lead };
      this.visualAnchor = { ...this.anchor };
      this.trail = [{ ...this.lead }];
      this.evalResult = TerritoryEngine.evaluateTrail(this.trail, this.grid, this.level.gridSize);
      this.attemptPhase = "playing";
      this.statusText = "Tracing";
      this.autoQueue = [];
      this.captureGlowCells = [];
      this.flashFeedbackTimer = 0;
      this.flashFeedbackType = "none";
      this.barrierWarnActive = false;

      // Ensure starting tile triggers if unstable (none of our starts are unstable)
      this.triggerTileIfUnstable(this.lead.r, this.lead.c);
    }

    togglePause(forceState = null) {
      if (this.screen !== "game") return;
      if (this.attemptPhase !== "playing" && this.attemptPhase !== "paused") return;

      const shouldPause = forceState !== null ? forceState : this.attemptPhase === "playing";
      if (shouldPause) {
        this.attemptPhase = "paused";
        this.statusText = "Paused";
        this.els.overlayPause.classList.remove("hidden");
      } else {
        this.attemptPhase = "playing";
        this.statusText = this.evalResult.closed ? "Loop Ready" : "Tracing";
        this.els.overlayPause.classList.add("hidden");
      }
      this.updateHUD();
    }

    // ------------------------------------------------------------------------
    // MOVEMENT & TWO-NODE PLANIMETER LOGIC
    // ------------------------------------------------------------------------
    isWalkable(r, c) {
      const n = this.level.gridSize;
      if (r < 0 || r >= n || c < 0 || c >= n) return false;
      const t = this.grid[r][c];
      return t !== TILE.CORAL && t !== TILE.COLLAPSED;
    }

    handleDirectionalMove(dr, dc) {
      if (this.attemptPhase !== "playing") return false;
      const nr = this.lead.r + dr;
      const nc = this.lead.c + dc;
      return this.tryStepTo(nr, nc);
    }

    tryStepTo(nr, nc) {
      if (this.attemptPhase !== "playing") return false;
      if (!this.isWalkable(nr, nc)) {
        this.sound.playInvalid();
        this.setFeedback("Blocked! Cannot move onto coral rock or collapsed abyss.", "warn");
        return false;
      }

      const len = this.trail.length;

      // 1. Immediate backtrack onto trail[len - 2] retracts one step cleanly
      if (len >= 2 && this.trail[len - 2].r === nr && this.trail[len - 2].c === nc) {
        return this.undoLastStep();
      }

      // 2. If a loop was already closed via exact overlap and player steps somewhere else,
      //    start a fresh segment from the current lead position so trails never tangle.
      if (this.evalResult.closed && this.evalResult.exactOverlap) {
        this.anchor = { ...this.lead };
        this.lead = { r: nr, c: nc };
        this.trail = [{ ...this.anchor }, { ...this.lead }];
        this.triggerTileIfUnstable(nr, nc);
        this.afterStepUpdate();
        this.sound.playMove();
        return true;
      }

      // 3. Check if stepping onto an earlier trail cell
      let hitIdx = -1;
      for (let i = 0; i < len; i++) {
        if (this.trail[i].r === nr && this.trail[i].c === nc) {
          hitIdx = i;
          break;
        }
      }

      if (hitIdx !== -1) {
        // Prevent tiny non-enclosing self-intersections (< 8 cells)
        if (len - hitIdx < 8) {
          this.sound.playInvalid();
          this.setFeedback("Loop too small! Keep expanding around open cells or Undo.", "warn");
          return false;
        }
      }

      // Advance the two connected wheels: Anchor slides to Lead's old cell, Lead advances
      this.anchor = { ...this.lead };
      this.lead = { r: nr, c: nc };
      this.trail.push({ r: nr, c: nc });
      this.triggerTileIfUnstable(nr, nc);

      this.afterStepUpdate();
      this.sound.playMove();
      return true;
    }

    undoLastStep() {
      if (this.attemptPhase !== "playing") return false;
      if (this.trail.length <= 1) {
        this.setFeedback("At start of trace.", "info");
        return false;
      }
      const prev = this.trail[this.trail.length - 2];
      if (!this.isWalkable(prev.r, prev.c)) {
        this.sound.playInvalid();
        this.setFeedback("Previous tile has collapsed! Find another route forward.", "danger");
        return false;
      }

      this.trail.pop();
      this.lead = { ...this.trail[this.trail.length - 1] };
      if (this.trail.length >= 2) {
        this.anchor = { ...this.trail[this.trail.length - 2] };
      } else {
        const sa = this.level.startAnchor;
        this.anchor = this.isWalkable(sa.r, sa.c) ? { ...sa } : { ...this.lead };
      }
      this.triggerTileIfUnstable(this.lead.r, this.lead.c);
      this.afterStepUpdate();
      this.sound.playUndo();
      return true;
    }

    clearTrace() {
      if (this.attemptPhase !== "playing") return;
      this.trail = [{ ...this.lead }];
      this.evalResult = TerritoryEngine.evaluateTrail(this.trail, this.grid, this.level.gridSize);
      this.statusText = "Trace Cleared";
      this.setFeedback("Active trace cleared from current position. Trace a new boundary!", "info");
      this.updateHUD();
    }

    triggerTileIfUnstable(r, c) {
      if (this.grid[r][c] !== TILE.UNSTABLE) return;
      const k = TerritoryEngine.key(r, c);
      const state = this.unstableTimers.get(k);
      if (state && !state.triggered) {
        state.triggered = true;
        state.elapsedMs = 0;
        state.warned = false;
        this.sound.playWarning();
      }
    }

    afterStepUpdate() {
      const prevClosed = this.evalResult.closed;
      this.evalResult = TerritoryEngine.evaluateTrail(this.trail, this.grid, this.level.gridSize);

      if (this.evalResult.closed) {
        const exact = this.evalResult.count === this.level.targetArea;
        if (!prevClosed) {
          this.sound.playLoopReady(exact);
        }
        if (exact) {
          this.statusText = "Exact Match!";
          this.setFeedback(
            `Exact match: ${this.evalResult.count} / ${this.level.targetArea} cells enclosed! Press SPACE to capture!`,
            "success"
          );
        } else {
          this.statusText = `Closed (${this.evalResult.count}/${this.level.targetArea})`;
          this.setFeedback(
            `Loop closed with ${this.evalResult.count} cells (Need ${this.level.targetArea}). Undo/adjust or trace again!`,
            "warn"
          );
        }
      } else {
        this.statusText = "Tracing";
        if (this.trail.length > 2) {
          this.setFeedback(this.level.instruction, "info");
        }
      }

      this.checkTrapped();
      this.updateHUD();
    }

    // Mouse pathfinding helper: click adjacent cell -> 1 step; click distant cell -> BFS auto-walk
    handleCanvasCellClick(cell) {
      if (cell.r === this.lead.r && cell.c === this.lead.c) return;
      if (TerritoryEngine.isAdjacent(this.lead, cell)) {
        this.autoQueue = [];
        this.tryStepTo(cell.r, cell.c);
        return;
      }

      if (!this.isWalkable(cell.r, cell.c)) {
        this.sound.playInvalid();
        this.setFeedback("Cannot route onto coral rock or collapsed pit.", "warn");
        return;
      }

      const path = this.findShortPath(this.lead, cell);
      if (path && path.length > 0) {
        this.autoQueue = path;
        this.autoStepTimer = 0;
      } else {
        this.sound.playInvalid();
        this.setFeedback("Click an adjacent available grid cell (or clear path) to navigate.", "warn");
      }
    }

    findShortPath(start, goal) {
      const n = this.level.gridSize;
      const visited = new Set([TerritoryEngine.key(start.r, start.c)]);
      const queue = [{ r: start.r, c: start.c, path: [] }];
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];

      // Avoid crossing existing trail mid-body unless closing onto goal
      const trailSet = new Set(this.trail.slice(1, -1).map((p) => TerritoryEngine.key(p.r, p.c)));

      while (queue.length > 0) {
        const cur = queue.shift();
        if (cur.r === goal.r && cur.c === goal.c) {
          return cur.path;
        }
        for (const [dr, dc] of dirs) {
          const nr = cur.r + dr;
          const nc = cur.c + dc;
          if (nr < 0 || nr >= n || nc < 0 || nc >= n) continue;
          const k = TerritoryEngine.key(nr, nc);
          if (visited.has(k) || !this.isWalkable(nr, nc)) continue;
          const isGoal = nr === goal.r && nc === goal.c;
          if (trailSet.has(k) && !isGoal) continue;
          visited.add(k);
          queue.push({ r: nr, c: nc, path: [...cur.path, { r: nr, c: nc }] });
        }
      }
      return null;
    }

    // ------------------------------------------------------------------------
    // TERRITORY VALIDATION & CAPTURE
    // ------------------------------------------------------------------------
    attemptCapture() {
      if (this.attemptPhase !== "playing") return;

      this.evalResult = TerritoryEngine.evaluateTrail(this.trail, this.grid, this.level.gridSize);

      if (!this.evalResult.closed) {
        this.sound.playInvalid();
        this.triggerErrorFlash();
        this.setFeedback(
          "Capture failed: Boundary is not closed! Connect back to your start path.",
          "danger"
        );
        this.statusText = "Open Loop";
        this.updateHUD();
        return;
      }

      if (this.evalResult.count !== this.level.targetArea) {
        this.sound.playInvalid();
        this.triggerErrorFlash();
        const diff = this.evalResult.count - this.level.targetArea;
        const hint = diff > 0 ? `${diff} too many` : `${Math.abs(diff)} too few`;
        this.setFeedback(
          `Incorrect area: ${this.evalResult.count} cells enclosed (${hint} — need exactly ${this.level.targetArea})!`,
          "warn"
        );
        this.statusText = `Wrong Area (${this.evalResult.count})`;
        this.updateHUD();
        return;
      }

      // SUCCESS! All 4 capture conditions met:
      // 1. Boundary closed 2. Area calculated 3. Exact match 4. No obstacle collision
      this.onLevelCaptured();
    }

    triggerErrorFlash() {
      this.flashFeedbackType = "error";
      this.flashFeedbackTimer = 0.55;
      this.shakeTimer = 0.25;
    }

    onLevelCaptured() {
      this.attemptPhase = "capturing";
      this.autoQueue = [];
      this.captureGlowCells = [...this.evalResult.enclosedCells];
      this.flashFeedbackType = "success";
      this.flashFeedbackTimer = 1.2;
      this.statusText = "Captured!";

      // Compute score: base area * 100 + time bonus + remaining lives bonus
      const areaBonus = this.level.targetArea * 100;
      const timeBonus = this.timeRemaining !== null ? Math.ceil(this.timeRemaining) * 10 : 250;
      const lifeBonus = this.lives * 150;
      const levelPoints = areaBonus + timeBonus + lifeBonus;
      this.score += levelPoints;

      // Save completion & unlock next level
      const prevBest = this.progress.completed[this.level.id] || 0;
      this.progress.completed[this.level.id] = Math.max(prevBest, levelPoints);
      if (this.level.id >= this.progress.unlockedLevel && this.level.id < LEVELS.length) {
        this.progress.unlockedLevel = this.level.id + 1;
      }
      this.saveProgress();

      // Visual & sound celebration
      if (this.level.id === LEVELS.length) {
        this.sound.playVictory();
      } else {
        this.sound.playCapture();
      }

      for (const cell of this.captureGlowCells) {
        const px = this.boardPad + (cell.c + 0.5) * this.cellSize;
        const py = this.boardPad + (cell.r + 0.5) * this.cellSize;
        this.spawnBurst(px, py, 7, ["#22d3ee", "#2dd4bf", "#a855f7", "#fde047"]);
      }
      this.spawnRing(
        this.boardPad + (this.lead.c + 0.5) * this.cellSize,
        this.boardPad + (this.lead.r + 0.5) * this.cellSize,
        "#34d399"
      );
      this.floatingTexts.push({
        x: this.canvasPx / 2,
        y: this.canvasPx / 2,
        text: `+${levelPoints} PTS • ${this.level.targetArea} CELLS CAPTURED!`,
        life: 1.3,
        maxLife: 1.3,
        color: "#6ee7b7",
      });

      this.setFeedback(
        `Success! Exact ${this.level.targetArea} cells captured (+${levelPoints} pts)!`,
        "success"
      );
      this.updateHUD();

      const delayMs = this.level.id === LEVELS.length ? 1400 : 1050;
      setTimeout(() => {
        if (this.screen !== "game" || this.attemptPhase !== "capturing") return;
        if (this.level.id === LEVELS.length) {
          this.showFinalVictory();
        } else {
          this.showLevelCompleted(levelPoints);
        }
      }, delayMs);
    }

    showLevelCompleted(levelPoints) {
      this.attemptPhase = "complete";
      this.sound.playLevelComplete();
      this.els.completeTitle.textContent = `Level ${this.level.id} Completed!`;
      this.els.completeSubtitle.textContent = `${this.level.name} surveyed with exact boundary precision.`;
      this.els.completeArea.textContent = `${this.level.targetArea} / ${this.level.targetArea} cells`;
      this.els.completeScore.textContent = String(levelPoints);
      this.els.completeTotalScore.textContent = String(this.score);
      this.els.completeUnlockMsg.textContent = `Level ${this.level.id + 1} Unlocked!`;
      this.showScreen("complete");
    }

    showFinalVictory() {
      this.attemptPhase = "complete";
      this.sound.playVictory();
      const totalSaved = Object.values(this.progress.completed).reduce((a, b) => a + b, 0);
      const displayTotal = Math.max(this.score, totalSaved);
      this.els.victoryTotalScore.textContent = String(displayTotal);

      this.els.victoryLevelsSummary.innerHTML = "";
      LEVELS.forEach((lvl) => {
        const pts = this.progress.completed[lvl.id] || 0;
        const chip = document.createElement("div");
        chip.className = "victory-lvl-chip";
        chip.innerHTML = `
          <span>✓ Lvl ${lvl.id}: ${lvl.name}</span>
          <strong>${lvl.targetArea} cells${pts ? ` • ${pts} pts` : ""}</strong>
        `;
        this.els.victoryLevelsSummary.appendChild(chip);
      });
      this.showScreen("victory");
    }

    // ------------------------------------------------------------------------
    // HAZARDS: MOVING BARRIERS, 2s CRUMBLE TILES & TRAPPED CHECK
    // ------------------------------------------------------------------------
    updateHazards(dtMs) {
      const dtSec = dtMs / 1000;

      // 1. Update unstable tiles (exact 2000ms timer)
      for (const [key, state] of this.unstableTimers.entries()) {
        if (!state.triggered) continue;
        state.elapsedMs += dtMs;

        if (state.elapsedMs >= 1300 && !state.warned) {
          state.warned = true;
          this.sound.playWarning();
        }

        if (state.elapsedMs >= CRUMBLE_DURATION_MS) {
          state.triggered = false;
          const [rStr, cStr] = key.split(",");
          const r = Number(rStr);
          const c = Number(cStr);
          this.grid[r][c] = TILE.COLLAPSED;

          const px = this.boardPad + (c + 0.5) * this.cellSize;
          const py = this.boardPad + (r + 0.5) * this.cellSize;
          this.spawnBurst(px, py, 14, ["#fbbf24", "#fb7185", "#94a3b8"]);
          this.sound.playCollision();

          const leadOn = this.lead.r === r && this.lead.c === c;
          const anchorOn = this.anchor.r === r && this.anchor.c === c;
          if (leadOn || anchorOn) {
            this.handleHazardLoss("Tile collapsed beneath your planimeter!");
            return;
          }
          // Check if collapsing this tile trapped the player
          if (this.checkTrapped()) return;
        }
      }

      // 2. Update moving calcifying tide barriers along waypoints
      let nearWarning = false;
      for (const b of this.barriers) {
        b.prevPos = { ...b.pos };
        const p0 = b.waypoints[0];
        const p1 = b.waypoints[1];
        const dist = Math.hypot(p1.r - p0.r, p1.c - p0.c);
        if (dist > 0) {
          b.phase = (b.phase + (b.speed * dtSec) / (dist * 2)) % 1;
          // Ping-pong smoothly 0 -> 1 -> 0
          const ping = b.phase < 0.5 ? b.phase * 2 : 2 - b.phase * 2;
          b.pos.r = p0.r + (p1.r - p0.r) * ping;
          b.pos.c = p0.c + (p1.c - p0.c) * ping;
        }
        b.angle += dtSec * 4.5;

        const dLead = Math.hypot(b.pos.r - this.lead.r, b.pos.c - this.lead.c);
        const dAnchor = Math.hypot(b.pos.r - this.anchor.r, b.pos.c - this.anchor.c);
        const minDist = Math.min(dLead, dAnchor);

        if (minDist < 0.44) {
          const px = this.boardPad + (b.pos.c + 0.5) * this.cellSize;
          const py = this.boardPad + (b.pos.r + 0.5) * this.cellSize;
          this.spawnBurst(px, py, 20, ["#fb7185", "#f472b6", "#fde047"]);
          this.handleHazardLoss("Hit by a Calcifying Tide Barrier!");
          return;
        }
        if (minDist < 1.85) {
          nearWarning = true;
        }
      }

      if (nearWarning && !this.barrierWarnActive && this.barrierWarnCooldown <= 0) {
        this.sound.playWarning();
        this.barrierWarnCooldown = 1.2;
      }
      this.barrierWarnActive = nearWarning;
      if (this.barrierWarnCooldown > 0) {
        this.barrierWarnCooldown = Math.max(0, this.barrierWarnCooldown - dtSec);
      }

      // 3. Level timer (where applicable)
      if (this.timeRemaining !== null) {
        this.timeRemaining -= dtSec;
        if (this.timeRemaining <= 0) {
          this.timeRemaining = 0;
          this.lives = 0;
          this.triggerGameOver("Tidal survey timer expired before capturing the reef!");
        }
      }
    }

    checkTrapped() {
      if (this.attemptPhase !== "playing") return false;
      const dirs = [[-1, 0], [1, 0], [0, -1], [0, 1]];
      let canMove = false;
      for (const [dr, dc] of dirs) {
        if (this.isWalkable(this.lead.r + dr, this.lead.c + dc)) {
          canMove = true;
          break;
        }
      }
      if (!canMove && !(this.evalResult.closed && this.evalResult.count === this.level.targetArea)) {
        this.handleHazardLoss("Planimeter trapped by collapsed coral shelves!");
        return true;
      }
      return false;
    }

    handleHazardLoss(reason) {
      if (this.attemptPhase !== "playing") return;
      this.autoQueue = [];
      this.lives -= 1;
      this.shakeTimer = 0.4;
      this.sound.playCollision();

      if (this.lives <= 0) {
        this.triggerGameOver(reason);
        return;
      }

      this.attemptPhase = "resetting";
      this.statusText = "Resetting...";
      this.setFeedback(`${reason} Attempt reset (${this.lives} ${this.lives === 1 ? "life" : "lives"} left).`, "danger");
      this.updateHUD();

      setTimeout(() => {
        if (this.screen !== "game" || this.attemptPhase !== "resetting") return;
        this.resetAttemptState(true);
        this.updateHUD();
      }, 650);
    }

    triggerGameOver(reason) {
      this.attemptPhase = "gameover";
      this.autoQueue = [];
      this.els.gameoverReason.textContent = reason;
      this.els.gameoverLevel.textContent = `Level ${this.level.id}: ${this.level.name}`;
      this.els.gameoverScore.textContent = String(this.score);
      this.updateHUD();
      setTimeout(() => {
        if (this.screen === "game" && this.attemptPhase === "gameover") {
          this.showScreen("gameover");
        }
      }, 450);
    }

    // ------------------------------------------------------------------------
    // HUD & FEEDBACK
    // ------------------------------------------------------------------------
    setFeedback(msg, tone = "info") {
      this.els.feedbackBanner.textContent = msg;
      this.els.feedbackBanner.className = `feedback-banner ${tone}`;
    }

    updateHUD() {
      if (!this.level) return;

      this.els.hudLevelBadge.textContent = `LVL ${this.level.id} • ${this.level.name.toUpperCase()}`;
      this.els.hudScore.textContent = String(this.score);
      this.els.hudTarget.textContent = String(this.level.targetArea);
      this.els.hudCaptured.textContent = String(this.evalResult.closed ? this.evalResult.count : 0);

      const exact = this.evalResult.closed && this.evalResult.count === this.level.targetArea;
      const mismatch = this.evalResult.closed && this.evalResult.count !== this.level.targetArea;
      this.els.hudAreaPill.classList.toggle("exact-match", exact);
      this.els.hudAreaPill.classList.toggle("mismatch", mismatch);
      this.els.btnCapture.classList.toggle("ready", exact);

      if (this.timeRemaining === null) {
        this.els.hudTime.textContent = "UNTIMED";
      } else {
        const secs = Math.max(0, Math.ceil(this.timeRemaining));
        const m = Math.floor(secs / 60);
        const s = secs % 60;
        this.els.hudTime.textContent = `${m}:${String(s).padStart(2, "0")}`;
      }

      this.els.hudLives.textContent =
        "♥".repeat(Math.max(0, this.lives)) + "♡".repeat(Math.max(0, INITIAL_LIVES - this.lives));

      this.els.hudStatus.textContent = this.barrierWarnActive && this.attemptPhase === "playing"
        ? "⚠ Tide Near!"
        : this.statusText;

      // Update 4-pip progress indicator
      this.els.hudProgress.innerHTML = "";
      LEVELS.forEach((lvl) => {
        const pip = document.createElement("span");
        const isDone = this.progress.completed[lvl.id] !== undefined;
        const isCurrent = lvl.id === this.level.id;
        pip.className = `progress-pip ${isDone ? "done" : ""} ${isCurrent ? "current" : ""}`;
        pip.title = `Level ${lvl.id}: ${lvl.name}`;
        this.els.hudProgress.appendChild(pip);
      });
    }

    // ------------------------------------------------------------------------
    // CANVAS SIZING & COORDINATE TRANSFORMS
    // ------------------------------------------------------------------------
    resizeGameCanvas() {
      if (!this.level) return;
      const frameRect = this.canvasFrame.getBoundingClientRect();
      const maxW = Math.max(260, frameRect.width - 12);
      const maxH = Math.max(260, frameRect.height - 12);
      const side = Math.floor(Math.min(maxW, maxH, 660));
      this.canvasPx = side;
      this.boardPad = Math.max(12, Math.floor(side * 0.032));
      this.cellSize = (side - this.boardPad * 2) / this.level.gridSize;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      this.canvas.style.width = `${side}px`;
      this.canvas.style.height = `${side}px`;
      this.canvas.width = Math.floor(side * dpr);
      this.canvas.height = Math.floor(side * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    getGridCellFromPointer(e) {
      if (!this.level) return null;
      const rect = this.canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * this.canvasPx;
      const y = ((e.clientY - rect.top) / rect.height) * this.canvasPx;
      const c = Math.floor((x - this.boardPad) / this.cellSize);
      const r = Math.floor((y - this.boardPad) / this.cellSize);
      if (r < 0 || r >= this.level.gridSize || c < 0 || c >= this.level.gridSize) {
        return null;
      }
      return { r, c };
    }

    // ------------------------------------------------------------------------
    // PARTICLES & EFFECTS
    // ------------------------------------------------------------------------
    spawnBurst(x, y, count, colors) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 140;
        this.particles.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd,
          r: 2 + Math.random() * 3.5,
          color: colors[i % colors.length],
          life: 0.45 + Math.random() * 0.45,
          maxLife: 0.9,
        });
      }
    }

    spawnRing(x, y, color) {
      this.rings.push({ x, y, r: 8, maxR: this.cellSize * 2.2, color, life: 0.6, maxLife: 0.6 });
    }

    // ------------------------------------------------------------------------
    // MAIN REQUESTANIMATIONFRAME LOOP
    // ------------------------------------------------------------------------
    loop(now) {
      const dtMs = Math.min(50, Math.max(1, now - this.lastFrameTime));
      const dtSec = dtMs / 1000;
      const timeSec = now / 1000;
      this.lastFrameTime = now;

      this.backdrop.render(timeSec, dtSec);

      if (this.screen === "game" && this.level) {
        if (this.attemptPhase === "playing") {
          // Process mouse path auto-steps smoothly
          if (this.autoQueue.length > 0) {
            this.autoStepTimer += dtMs;
            if (this.autoStepTimer >= 120) {
              this.autoStepTimer = 0;
              const nextCell = this.autoQueue.shift();
              if (!this.tryStepTo(nextCell.r, nextCell.c)) {
                this.autoQueue = [];
              }
            }
          }
          this.updateHazards(dtMs);
          this.updateHUD();
        }

        // Smooth visual interpolation of twin wheels
        const lerpRate = Math.min(1, dtSec * 18);
        this.visualLead.r += (this.lead.r - this.visualLead.r) * lerpRate;
        this.visualLead.c += (this.lead.c - this.visualLead.c) * lerpRate;
        this.visualAnchor.r += (this.anchor.r - this.visualAnchor.r) * lerpRate;
        this.visualAnchor.c += (this.anchor.c - this.visualAnchor.c) * lerpRate;
        this.wheelAngle += dtSec * 2.2;

        if (this.flashFeedbackTimer > 0) {
          this.flashFeedbackTimer = Math.max(0, this.flashFeedbackTimer - dtSec);
        }
        if (this.shakeTimer > 0) {
          this.shakeTimer = Math.max(0, this.shakeTimer - dtSec);
        }

        this.updateEffects(dtSec);
        this.renderBoard(timeSec);
      }

      requestAnimationFrame((ts) => this.loop(ts));
    }

    updateEffects(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= dt;
        if (p.life <= 0) this.particles.splice(i, 1);
      }
      for (let i = this.rings.length - 1; i >= 0; i--) {
        const rg = this.rings[i];
        rg.life -= dt;
        if (rg.life <= 0) this.rings.splice(i, 1);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.y -= 26 * dt;
        ft.life -= dt;
        if (ft.life <= 0) this.floatingTexts.splice(i, 1);
      }
    }

    // ------------------------------------------------------------------------
    // BOARD CANVAS RENDERING
    // ------------------------------------------------------------------------
    renderBoard(timeSec) {
      const ctx = this.ctx;
      const size = this.canvasPx;
      const pad = this.boardPad;
      const cs = this.cellSize;
      const n = this.level.gridSize;

      ctx.save();
      if (this.shakeTimer > 0) {
        const mag = this.shakeTimer * 12;
        ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
      }

      // Deep ocean board background
      const bgGrad = ctx.createRadialGradient(size * 0.5, size * 0.45, 20, size * 0.5, size * 0.5, size * 0.72);
      bgGrad.addColorStop(0, "#0a254d");
      bgGrad.addColorStop(0.65, "#051430");
      bgGrad.addColorStop(1, "#02091b");
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, size, size);

      // Prepare lookup sets for fast highlighting
      const enclosedSet = new Set(
        (this.attemptPhase === "capturing" ? this.captureGlowCells : this.evalResult.enclosedCells).map((p) =>
          TerritoryEngine.key(p.r, p.c)
        )
      );
      const guideSet = new Set(
        (this.level.highlightZone || []).map((p) => TerritoryEngine.key(p.r, p.c))
      );
      const exactMatch = this.evalResult.closed && this.evalResult.count === this.level.targetArea;

      // 1. Render Grid Tiles
      for (let r = 0; r < n; r++) {
        for (let c = 0; c < n; c++) {
          const x = pad + c * cs;
          const y = pad + r * cs;
          const k = TerritoryEngine.key(r, c);
          const type = this.grid[r][c];
          const inset = Math.max(1.5, cs * 0.05);

          // Base cell fill
          if (type === TILE.COLLAPSED) {
            // Abyssal collapsed void
            ctx.fillStyle = "#01040d";
            this.roundRect(ctx, x + inset, y + inset, cs - inset * 2, cs - inset * 2, 6);
            ctx.fill();
            ctx.strokeStyle = "rgba(251, 113, 133, 0.28)";
            ctx.lineWidth = 1;
            ctx.stroke();

            // Subtle cross crack mark
            ctx.strokeStyle = "rgba(148, 163, 184, 0.22)";
            ctx.beginPath();
            ctx.moveTo(x + cs * 0.28, y + cs * 0.28);
            ctx.lineTo(x + cs * 0.72, y + cs * 0.72);
            ctx.moveTo(x + cs * 0.72, y + cs * 0.28);
            ctx.lineTo(x + cs * 0.28, y + cs * 0.72);
            ctx.stroke();
            continue;
          }

          // Water / Unstable / Coral tile base
          ctx.fillStyle = type === TILE.UNSTABLE
            ? "rgba(30, 41, 78, 0.75)"
            : "rgba(9, 32, 68, 0.62)";
          this.roundRect(ctx, x + inset, y + inset, cs - inset * 2, cs - inset * 2, 6);
          ctx.fill();

          // Glowing grid border
          ctx.strokeStyle = type === TILE.UNSTABLE
            ? "rgba(251, 191, 36, 0.42)"
            : "rgba(34, 211, 238, 0.2)";
          ctx.lineWidth = 1;
          ctx.stroke();

          // Level 1 Highlighted Guide Zone
          if (guideSet.has(k)) {
            const pulse = 0.22 + 0.14 * Math.sin(timeSec * 3.2);
            ctx.fillStyle = `rgba(45, 212, 191, ${pulse})`;
            this.roundRect(ctx, x + inset + 1, y + inset + 1, cs - inset * 2 - 2, cs - inset * 2 - 2, 5);
            ctx.fill();
            ctx.save();
            ctx.setLineDash([4, 4]);
            ctx.strokeStyle = "rgba(103, 232, 249, 0.65)";
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.restore();
          }

          // Enclosed Territory Fill
          if (enclosedSet.has(k)) {
            if (this.flashFeedbackType === "error" && this.flashFeedbackTimer > 0) {
              ctx.fillStyle = "rgba(251, 113, 133, 0.42)";
            } else if (exactMatch || this.attemptPhase === "capturing") {
              const glow = 0.36 + 0.16 * Math.sin(timeSec * 6);
              ctx.fillStyle = `rgba(52, 211, 153, ${glow})`;
            } else {
              ctx.fillStyle = "rgba(251, 191, 36, 0.28)";
            }
            this.roundRect(ctx, x + inset + 1, y + inset + 1, cs - inset * 2 - 2, cs - inset * 2 - 2, 5);
            ctx.fill();
          }

          // Unstable tile cracks & 2.0s countdown animation
          if (type === TILE.UNSTABLE) {
            this.renderUnstableTile(ctx, x, y, cs, k, timeSec);
          }

          // Permanent Coral Reef Obstacle
          if (type === TILE.CORAL) {
            this.renderCoralObstacle(ctx, x + cs * 0.5, y + cs * 0.5, cs, r * 7 + c, timeSec);
          }

          // Hover & adjacent available move indicator
          if (this.attemptPhase === "playing" && this.isWalkable(r, c)) {
            const isAdj = TerritoryEngine.isAdjacent(this.lead, { r, c });
            const isHovered = this.hoverCell && this.hoverCell.r === r && this.hoverCell.c === c;
            if (isHovered) {
              ctx.strokeStyle = "#67e8f9";
              ctx.lineWidth = 2;
              this.roundRect(ctx, x + inset, y + inset, cs - inset * 2, cs - inset * 2, 6);
              ctx.stroke();
            } else if (isAdj) {
              ctx.fillStyle = "rgba(34, 211, 238, 0.14)";
              ctx.beginPath();
              ctx.arc(x + cs * 0.5, y + cs * 0.5, cs * 0.11, 0, Math.PI * 2);
              ctx.fill();
            }
          }
        }
      }

      // 2. Render Barrier Patrol Tracks (so players can read paths clearly)
      for (const b of this.barriers) {
        const p0 = b.waypoints[0];
        const p1 = b.waypoints[1];
        ctx.save();
        ctx.setLineDash([5, 6]);
        ctx.strokeStyle = "rgba(244, 114, 182, 0.35)";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(pad + (p0.c + 0.5) * cs, pad + (p0.r + 0.5) * cs);
        ctx.lineTo(pad + (p1.c + 0.5) * cs, pad + (p1.r + 0.5) * cs);
        ctx.stroke();
        ctx.restore();
      }

      // 3. Render Active Planimeter Boundary Trace
      this.renderTrail(ctx, pad, cs, timeSec, exactMatch);

      // 4. Render Moving Calcifying Tide Barriers + Proximity Warnings
      this.renderBarriers(ctx, pad, cs, timeSec);

      // 5. Render Two-Node Planimeter Network (Anchor Wheel + Arm + Lead Wheel)
      this.renderPlanimeter(ctx, pad, cs, timeSec);

      // 6. Render Particles, Expanding Rings & Floating Text
      for (const rg of this.rings) {
        const t = 1 - rg.life / rg.maxLife;
        ctx.strokeStyle = rg.color;
        ctx.globalAlpha = 1 - t;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(rg.x, rg.y, rg.r + (rg.maxR - rg.r) * t, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      for (const p of this.particles) {
        ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
        ctx.fillStyle = p.color;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      for (const ft of this.floatingTexts) {
        ctx.globalAlpha = Math.min(1, ft.life / ft.maxLife + 0.2);
        ctx.font = `800 ${Math.max(13, Math.floor(size * 0.032))}px "Segoe UI", sans-serif`;
        ctx.textAlign = "center";
        ctx.fillStyle = ft.color;
        ctx.shadowColor = "rgba(0,0,0,0.85)";
        ctx.shadowBlur = 8;
        ctx.fillText(ft.text, ft.x, ft.y);
        ctx.shadowBlur = 0;
      }
      ctx.globalAlpha = 1;

      ctx.restore();
    }

    renderUnstableTile(ctx, x, y, cs, key, timeSec) {
      const state = this.unstableTimers.get(key);
      const cx = x + cs * 0.5;
      const cy = y + cs * 0.5;

      // Cracked crystal lines
      ctx.save();
      if (state && state.triggered) {
        const frac = Math.min(1, state.elapsedMs / CRUMBLE_DURATION_MS);
        const remSec = Math.max(0, (CRUMBLE_DURATION_MS - state.elapsedMs) / 1000);
        const jitter = frac > 0.65 ? Math.sin(timeSec * 55) * 2.2 : 0;

        ctx.translate(jitter, -jitter * 0.5);
        const urgentColor = frac > 0.65 ? "#fb7185" : "#fbbf24";
        ctx.fillStyle = frac > 0.65 ? "rgba(244, 63, 94, 0.34)" : "rgba(251, 191, 36, 0.24)";
        this.roundRect(ctx, x + 3, y + 3, cs - 6, cs - 6, 6);
        ctx.fill();

        // Radial countdown arc
        ctx.strokeStyle = urgentColor;
        ctx.lineWidth = Math.max(2.5, cs * 0.08);
        ctx.beginPath();
        ctx.arc(cx, cy, cs * 0.33, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * (1 - frac));
        ctx.stroke();

        // Visible countdown number
        ctx.fillStyle = "#fffbeb";
        ctx.font = `800 ${Math.max(9, Math.floor(cs * 0.27))}px Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(remSec.toFixed(1), cx, cy + 1);
      } else {
        // Untouched unstable indicator (amber diamond fracture)
        ctx.strokeStyle = "rgba(251, 191, 36, 0.6)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(cx, y + cs * 0.22);
        ctx.lineTo(x + cs * 0.78, cy);
        ctx.lineTo(cx, y + cs * 0.78);
        ctx.lineTo(x + cs * 0.22, cy);
        ctx.closePath();
        ctx.stroke();

        ctx.fillStyle = "rgba(251, 191, 36, 0.55)";
        ctx.font = `700 ${Math.max(8, Math.floor(cs * 0.22))}px Consolas, monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText("2s", cx, cy);
      }
      ctx.restore();
    }

    renderCoralObstacle(ctx, cx, cy, cs, seed, timeSec) {
      const sway = Math.sin(timeSec * 1.8 + seed) * (cs * 0.03);
      const r = cs * 0.34;
      const isPurple = seed % 2 === 0;
      const mainCol = isPurple ? "#a855f7" : "#38bdf8";
      const glowCol = isPurple ? "rgba(192, 132, 252, 0.38)" : "rgba(56, 189, 248, 0.38)";

      ctx.save();
      ctx.fillStyle = glowCol;
      ctx.beginPath();
      ctx.arc(cx, cy, r * 1.12, 0, Math.PI * 2);
      ctx.fill();

      // Coral branches
      ctx.strokeStyle = mainCol;
      ctx.lineWidth = Math.max(3, cs * 0.11);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(cx, cy + r * 0.65);
      ctx.lineTo(cx + sway * 0.5, cy - r * 0.65);
      ctx.moveTo(cx, cy + r * 0.2);
      ctx.lineTo(cx - r * 0.55 + sway, cy - r * 0.4);
      ctx.moveTo(cx, cy + r * 0.15);
      ctx.lineTo(cx + r * 0.55 + sway, cy - r * 0.35);
      ctx.stroke();

      // Bioluminescent polyp tips
      ctx.fillStyle = "#e0f2fe";
      [
        [cx + sway * 0.5, cy - r * 0.68],
        [cx - r * 0.55 + sway, cy - r * 0.42],
        [cx + r * 0.55 + sway, cy - r * 0.37],
      ].forEach(([tx, ty]) => {
        ctx.beginPath();
        ctx.arc(tx, ty, Math.max(1.8, cs * 0.055), 0, Math.PI * 2);
        ctx.fill();
      });
      ctx.restore();
    }

    renderTrail(ctx, pad, cs, timeSec, exactMatch) {
      if (this.trail.length === 0) return;

      const trailColor = exactMatch
        ? "#34d399"
        : this.evalResult.closed
        ? "#fbbf24"
        : "#22d3ee";

      ctx.save();
      // Draw connected boundary ribbon
      if (this.trail.length >= 2) {
        ctx.strokeStyle = trailColor;
        ctx.shadowColor = trailColor;
        ctx.shadowBlur = 12;
        ctx.lineWidth = Math.max(3.5, cs * 0.16);
        ctx.lineCap = "round";
        ctx.lineJoin = "round";
        ctx.beginPath();
        this.trail.forEach((p, idx) => {
          const px = pad + (p.c + 0.5) * cs;
          const py = pad + (p.r + 0.5) * cs;
          if (idx === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        });
        // If closed via adjacency (not overlap), draw closing snap tether
        if (this.evalResult.closed && !this.evalResult.exactOverlap && this.evalResult.loopCells.length > 0) {
          const first = this.evalResult.loopCells[0];
          ctx.lineTo(pad + (first.c + 0.5) * cs, pad + (first.r + 0.5) * cs);
        }
        ctx.stroke();
        ctx.shadowBlur = 0;
      }

      // Draw boundary nodes along trail
      this.trail.forEach((p, idx) => {
        const px = pad + (p.c + 0.5) * cs;
        const py = pad + (p.r + 0.5) * cs;
        const isStart = idx === 0;
        ctx.fillStyle = isStart ? "#fde047" : trailColor;
        ctx.beginPath();
        ctx.arc(px, py, isStart ? Math.max(4, cs * 0.14) : Math.max(2.2, cs * 0.075), 0, Math.PI * 2);
        ctx.fill();
        if (isStart) {
          ctx.strokeStyle = "rgba(253, 224, 71, 0.55)";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(px, py, cs * (0.23 + 0.04 * Math.sin(timeSec * 4)), 0, Math.PI * 2);
          ctx.stroke();
        }
      });
      ctx.restore();
    }

    renderBarriers(ctx, pad, cs, timeSec) {
      for (const b of this.barriers) {
        const bx = pad + (b.pos.c + 0.5) * cs;
        const by = pad + (b.pos.r + 0.5) * cs;

        const dMin = Math.min(
          Math.hypot(b.pos.r - this.lead.r, b.pos.c - this.lead.c),
          Math.hypot(b.pos.r - this.anchor.r, b.pos.c - this.anchor.c)
        );

        ctx.save();
        // Approach warning aura
        if (dMin < 1.85) {
          const warnPulse = 0.25 + 0.28 * Math.abs(Math.sin(timeSec * 10));
          ctx.fillStyle = `rgba(251, 113, 133, ${warnPulse})`;
          ctx.beginPath();
          ctx.arc(bx, by, cs * 0.72, 0, Math.PI * 2);
          ctx.fill();
        }

        // Calcified barrier glow
        const grad = ctx.createRadialGradient(bx, by, 2, bx, by, cs * 0.45);
        grad.addColorStop(0, "#ffe4e6");
        grad.addColorStop(0.4, "#fb7185");
        grad.addColorStop(1, "rgba(190, 18, 60, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(bx, by, cs * 0.45, 0, Math.PI * 2);
        ctx.fill();

        // Spinning spiked crystal ring
        ctx.translate(bx, by);
        ctx.rotate(b.angle);
        ctx.strokeStyle = "#fda4af";
        ctx.fillStyle = "#9f1239";
        ctx.lineWidth = 2;
        const spikes = 6;
        const outerR = cs * 0.34;
        const innerR = cs * 0.18;
        ctx.beginPath();
        for (let i = 0; i < spikes * 2; i++) {
          const r = i % 2 === 0 ? outerR : innerR;
          const a = (i * Math.PI) / spikes;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = "#fff1f2";
        ctx.beginPath();
        ctx.arc(0, 0, cs * 0.1, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }

    renderPlanimeter(ctx, pad, cs, timeSec) {
      const ax = pad + (this.visualAnchor.c + 0.5) * cs;
      const ay = pad + (this.visualAnchor.r + 0.5) * cs;
      const lx = pad + (this.visualLead.c + 0.5) * cs;
      const ly = pad + (this.visualLead.r + 0.5) * cs;

      ctx.save();

      // Barrier warning pulse around player wheels
      if (this.barrierWarnActive) {
        const pulse = 0.4 + 0.4 * Math.abs(Math.sin(timeSec * 12));
        ctx.strokeStyle = `rgba(251, 113, 133, ${pulse})`;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(lx, ly, cs * 0.46, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Articulated Planimeter Link Arm connecting both boundary wheels
      ctx.strokeStyle = "#bae6fd";
      ctx.shadowColor = "#38bdf8";
      ctx.shadowBlur = 10;
      ctx.lineWidth = Math.max(4, cs * 0.13);
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(ax, ay);
      ctx.lineTo(lx, ly);
      ctx.stroke();
      ctx.shadowBlur = 0;

      // Central articulation joint
      const mx = (ax + lx) * 0.5;
      const my = (ay + ly) * 0.5;
      ctx.fillStyle = "#e0f2fe";
      ctx.beginPath();
      ctx.arc(mx, my, Math.max(2.5, cs * 0.08), 0, Math.PI * 2);
      ctx.fill();

      // Anchor / Follower Boundary Wheel (Violet)
      this.drawWheel(ctx, ax, ay, cs * 0.27, "#c084fc", "#4c1d95", "#f5d0fe", -this.wheelAngle);

      // Lead / Tracer Boundary Wheel (Cyan-Turquoise)
      this.drawWheel(ctx, lx, ly, cs * 0.33, "#22d3ee", "#083344", "#a5f3fc", this.wheelAngle);

      ctx.restore();
    }

    drawWheel(ctx, x, y, radius, strokeCol, fillCol, coreCol, angle) {
      ctx.save();
      ctx.translate(x, y);

      // Outer bioluminescent halo
      ctx.fillStyle = strokeCol;
      ctx.globalAlpha = 0.22;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.35, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Rotating spokes / gear ticks
      ctx.rotate(angle);
      ctx.fillStyle = fillCol;
      ctx.strokeStyle = strokeCol;
      ctx.lineWidth = Math.max(2, radius * 0.22);
      ctx.beginPath();
      ctx.arc(0, 0, radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = coreCol;
      ctx.lineWidth = Math.max(1.2, radius * 0.12);
      for (let i = 0; i < 4; i++) {
        const a = (i * Math.PI) / 2;
        ctx.beginPath();
        ctx.moveTo(Math.cos(a) * radius * 0.45, Math.sin(a) * radius * 0.45);
        ctx.lineTo(Math.cos(a) * radius * 0.9, Math.sin(a) * radius * 0.9);
        ctx.stroke();
      }

      // Wheel hub
      ctx.fillStyle = coreCol;
      ctx.beginPath();
      ctx.arc(0, 0, radius * 0.34, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    }

    roundRect(ctx, x, y, w, h, r) {
      const rr = Math.min(r, w / 2, h / 2);
      ctx.beginPath();
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + w, y, x + w, y + h, rr);
      ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, rr);
      ctx.arcTo(x, y, x + w, y, rr);
      ctx.closePath();
    }
  }

  // Boot the game once DOM is ready
  window.addEventListener("DOMContentLoaded", () => {
    window.__coralGame = new CoralPlanimeterGame();
  });
})();
