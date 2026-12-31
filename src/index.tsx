import React, { useCallback, useEffect, useRef, useState } from "react";

/* ═══════════════════════════════════════════════════════════════════════════
   ✏️  EDIT HERE
   Paste your letter between the backticks. Line breaks, punctuation and emojis
   are shown exactly as typed. If your text itself contains a backtick (`),
   a backslash (\) or "${", put a backslash in front of it.
   ═══════════════════════════════════════════════════════════════════════════ */
const LOVE_MESSAGE = `This year, you came into my life unexpectedly, and we met through NM. From there, we started creating so many sweet memories. I still remember that one time when you called me "mairu." 😂 That one word made me smile a little, but at the same time, I felt so comfortable with you.

Slowly, we started focusing on our work, and then came GSA, hackathons, and everything else. We were working hard on so many things together, and new responsibilities kept coming our way. Then, during the college hackathon, we had our arguments and fights, but somewhere along the way, our friendship started developing.

Then came the Chennai trip. I ended up doing something I shouldn't have done, and that led to a huge fight between us. After that, so many things happened. Arguments, misunderstandings, hurt feelings, anger… everything just kept going on.

And then came that one fine day, October 5th, at 4:19 PM. You told me that you didn't want to talk to me anymore. But instead of understanding your feelings and giving you space, I started bothering you even more. I kept trying everything just to get you to talk to me. Slowly, I started behaving like a toxic person.

Even after that, I couldn't stop thinking about how to somehow get things back to the way they were. So, on the day of the symposium, I came to talk to you. But you told me not to stand there, that I was disturbing and torturing you. Even then, I spoke to you patiently and calmly. After that, I walked away and sat outside. I don't even know what was going through my mind at that moment, but I remember sitting there and smiling a lot. 😂

Days kept passing. Sometimes I would see you, sometimes I would quietly check on you, and sometimes I would look at your updates just to know what was happening in your life.

Then, after some time, we spoke again for two days. Even after that, there was one day in class when you cried in front of everyone. Seeing that really hurt me. It felt like something very painful.

I even asked at home about it. They said it's okay if we talk, but honestly, I still don't know how long things will remain this way. Somewhere inside, I still have that fear, and I don't know why.

Even now, you do so many things for me, but when I think about it, I feel bad because I haven't really done anything for you in return.

I know I've hurt you many times. I've been angry with you, disturbed you a lot, betrayed your trust, made you feel insecure, and put you through so much emotional stress. I know I've troubled you in many ways, and I'm genuinely sorry for all of it.

But one thing I want you to know is that I have never wished for anything bad to happen to you. Not even once have I thought that you shouldn't be happy or do well in life.

I honestly don't know what you think about me or how you see me now. But one thing is certain: you are an important person in my life, and you always will be.

I'm sorry for all the mistakes I've made, for every time I hurt you, and for all the moments when I failed to understand you.

And finally, Advance Happy Birthday, Kolukmoluk! 😂😂❤️`;

const LETTER_HEADING = "My Suppi,";
const SIGNATURE = "By Akash❤️";
const FINAL_NOTE = "I just wish that you would always remain the same as you are now. I hope you stay this way forever. That's all I wish for.❤️";

// Optional song: a URL or a path to a file you host, e.g. "/our-song.mp3".
// Left empty (or if the file cannot load), a soft built-in melody plays instead.
const MUSIC_SRC = "";
/* ═══════════════════════════════════════════════════════════════════════════ */

type Stage = "landing" | "opening" | "letter";

interface FxApi {
  burst: (x: number, y: number, count: number) => void;
  formHeart: () => void;
  releaseHeart: () => void;
}

const prefersReducedMotion = (): boolean =>
  typeof window !== "undefined" &&
  !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

/* ───────────────────────────── Particle canvas ───────────────────────────── */

type Kind = "star" | "spark" | "heart" | "petal" | "burst" | "form";

interface Particle {
  kind: Kind;
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  rot: number;
  spin: number;
  phase: number;
  alpha: number;
  life: number;
  sprite: number;
  tx: number;
  ty: number;
}

const rand = (min: number, max: number): number => min + Math.random() * (max - min);

function makeSprite(draw: (c: CanvasRenderingContext2D) => void): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = 96;
  canvas.height = 96;
  const c = canvas.getContext("2d");
  if (c) draw(c);
  return canvas;
}

function heartSprite(color: string): HTMLCanvasElement {
  return makeSprite((c) => {
    c.shadowColor = color;
    c.shadowBlur = 16;
    c.fillStyle = color;
    c.beginPath();
    c.moveTo(48, 76);
    c.bezierCurveTo(8, 50, 14, 20, 32, 20);
    c.bezierCurveTo(42, 20, 48, 30, 48, 34);
    c.bezierCurveTo(48, 30, 54, 20, 64, 20);
    c.bezierCurveTo(82, 20, 88, 50, 48, 76);
    c.fill();
  });
}

function petalSprite(light: string, dark: string): HTMLCanvasElement {
  return makeSprite((c) => {
    const g = c.createLinearGradient(20, 10, 70, 88);
    g.addColorStop(0, light);
    g.addColorStop(1, dark);
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(48, 90);
    c.bezierCurveTo(6, 66, 10, 14, 36, 10);
    c.quadraticCurveTo(46, 10, 48, 20);
    c.quadraticCurveTo(52, 8, 64, 12);
    c.bezierCurveTo(90, 24, 84, 70, 48, 90);
    c.fill();
  });
}

function glowSprite(): HTMLCanvasElement {
  return makeSprite((c) => {
    const g = c.createRadialGradient(48, 48, 0, 48, 48, 48);
    g.addColorStop(0, "rgba(255,250,240,1)");
    g.addColorStop(0.2, "rgba(247,222,184,.8)");
    g.addColorStop(1, "rgba(247,222,184,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, 96, 96);
  });
}

function ParticleField({
  apiRef,
  front,
}: {
  apiRef: React.MutableRefObject<FxApi | null>;
  front: boolean;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = prefersReducedMotion();
    const hearts = [heartSprite("#f27d9d"), heartSprite("#ffc2d1"), heartSprite("#c92f5d")];
    const petals = [petalSprite("#ff9bb5", "#a3173f"), petalSprite("#ffd0da", "#d4547a")];
    const glow = glowSprite();

    let width = 0;
    let height = 0;
    let particles: Particle[] = [];
    let frame = 0;
    let last = 0;
    let forming = false;

    const create = (kind: Kind, x: number, y: number): Particle => {
      const p: Particle = {
        kind, x, y, vx: 0, vy: 0, size: 8, rot: rand(0, Math.PI * 2), spin: 0,
        phase: rand(0, Math.PI * 2), alpha: 1, life: 1, sprite: 0, tx: 0, ty: 0,
      };
      if (kind === "star") {
        p.size = rand(2, 8);
      } else if (kind === "spark") {
        p.size = rand(4, 14);
        p.vy = rand(-0.25, -0.05);
        p.vx = rand(-0.1, 0.1);
      } else if (kind === "heart") {
        p.size = rand(10, 24);
        p.vy = rand(-0.65, -0.25);
        p.alpha = rand(0.25, 0.65);
        p.rot = rand(-0.3, 0.3);
        p.sprite = Math.floor(rand(0, hearts.length));
      } else if (kind === "petal") {
        p.size = rand(13, 27);
        p.vy = rand(0.4, 1);
        p.vx = rand(-0.15, 0.35);
        p.spin = rand(-0.015, 0.015);
        p.alpha = rand(0.45, 0.85);
        p.sprite = Math.floor(rand(0, petals.length));
      }
      return p;
    };

    const seed = () => {
      const small = width < 700;
      const add = (kind: Kind, n: number) => {
        for (let i = 0; i < n; i++) particles.push(create(kind, rand(0, width), rand(0, height)));
      };
      particles = [];
      add("star", small ? 55 : 120);
      add("spark", small ? 16 : 34);
      add("heart", small ? 10 : 22);
      add("petal", small ? 12 : 24);
    };

    const paint = (img: HTMLCanvasElement, p: Particle, alpha: number, flip = 1) => {
      ctx.save();
      ctx.globalAlpha = Math.max(0, Math.min(1, alpha));
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.scale(flip, 1);
      ctx.drawImage(img, -p.size / 2, -p.size / 2, p.size, p.size);
      ctx.restore();
    };

    const render = (time: number) => {
      const dt = last ? Math.min((time - last) / 16.67, 3) : 1;
      last = time;
      const t = time / 1000;
      ctx.clearRect(0, 0, width, height);

      particles = particles.filter((p) => p.life > 0);
      for (const p of particles) {
        if (p.kind === "star") {
          paint(glow, p, 0.25 + 0.65 * Math.abs(Math.sin(t * 0.9 + p.phase)));
          continue;
        }
        if (p.kind === "form") {
          const ease = 1 - Math.pow(0.94, dt);
          p.x += (p.tx - p.x) * ease;
          p.y += (p.ty - p.y) * ease;
          const beat = 1 + 0.12 * Math.max(0, Math.sin(t * 5));
          const size = p.size;
          p.size = size * beat;
          paint(hearts[p.sprite], p, p.alpha);
          p.size = size;
          continue;
        }
        p.x += (p.vx + Math.sin(t + p.phase) * 0.25) * dt;
        p.y += p.vy * dt;
        p.rot += p.spin * dt;

        if (p.kind === "burst") {
          p.vx *= Math.pow(0.975, dt);
          p.vy = p.vy * Math.pow(0.975, dt) + 0.04 * dt;
          p.life -= 0.009 * dt;
          paint(hearts[p.sprite], p, p.life);
          continue;
        }

        if (p.y < -30) p.y = height + 30;
        if (p.y > height + 30) p.y = -30;
        if (p.x < -30) p.x = width + 30;
        if (p.x > width + 30) p.x = -30;

        if (p.kind === "spark") paint(glow, p, 0.2 + 0.5 * Math.abs(Math.sin(t * 2 + p.phase)));
        else if (p.kind === "heart") paint(hearts[p.sprite], p, p.alpha);
        else paint(petals[p.sprite], p, p.alpha, Math.cos(t * 1.4 + p.phase));
      }
      if (!reduced) frame = requestAnimationFrame(render);
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const nextWidth = window.innerWidth;
      const nextHeight = window.innerHeight;
      const widthChanged = nextWidth !== width;
      width = nextWidth;
      height = nextHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      // Mobile address bars change only the height, so keep the same particles then.
      if (widthChanged && !forming) seed();
      if (reduced) render(0);
    };

    apiRef.current = {
      burst: (x, y, count) => {
        if (reduced) return;
        for (let i = 0; i < count; i++) {
          const p = create("burst", x, y);
          const angle = rand(0, Math.PI * 2);
          const speed = rand(1.5, 8);
          p.vx = Math.cos(angle) * speed;
          p.vy = Math.sin(angle) * speed - 1.5;
          p.size = rand(10, 30);
          p.sprite = Math.floor(rand(0, hearts.length));
          particles.push(p);
        }
      },
      formHeart: () => {
        forming = true;
        particles = particles.filter((p) => p.kind !== "form" && p.kind !== "burst");
        const count = width < 700 ? 110 : 190;
        const scale = Math.min((width * 0.82) / 32, (height * 0.42) / 29);
        for (let i = 0; i < count; i++) {
          const a = (i / count) * Math.PI * 2;
          const ring = i % 4 === 0 ? 0.72 : 1;
          const p = create("form", rand(0, width), rand(0, height));
          p.tx = width / 2 + 16 * Math.pow(Math.sin(a), 3) * scale * ring;
          p.ty =
            height * 0.34 -
            (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a)) *
              scale * ring;
          p.size = rand(12, 22);
          p.rot = rand(-0.3, 0.3);
          p.sprite = i % 3;
          if (reduced) {
            p.x = p.tx;
            p.y = p.ty;
          }
          particles.push(p);
        }
        if (reduced) render(0);
      },
      releaseHeart: () => {
        forming = false;
        for (const p of particles) {
          if (p.kind !== "form") continue;
          p.kind = "burst";
          p.vx = rand(-4, 4);
          p.vy = rand(-6, 1);
          p.life = reduced ? 0 : 1;
        }
        if (reduced) render(0);
      },
    };

    resize();
    window.addEventListener("resize", resize);
    if (!reduced) frame = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("resize", resize);
      apiRef.current = null;
    };
  }, [apiRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        inset: 0,
        width: "100%",
        height: "100%",
        pointerEvents: "none",
        zIndex: front ? 45 : 1,
      }}
    />
  );
}

/* ───────────────────────────────── SVG art ───────────────────────────────── */

const HEART_PATH =
  "M50 88C22 68 6 52 6 32C6 18 17 8 30 8C39 8 46 13 50 21C54 13 61 8 70 8C83 8 94 18 94 32C94 52 78 68 50 88Z";

function Heart({ size, className, id }: { size: number | string; className?: string; id: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 100 96" aria-hidden="true">
      <defs>
        <radialGradient id={id} cx="35%" cy="28%" r="80%">
          <stop offset="0%" stopColor="#ffd6df" />
          <stop offset="45%" stopColor="#ee5c86" />
          <stop offset="100%" stopColor="#7d0f34" />
        </radialGradient>
      </defs>
      <path d={HEART_PATH} fill={`url(#${id})`} />
    </svg>
  );
}

function Ornament() {
  return (
    <svg className="ornament" viewBox="0 0 240 24" aria-hidden="true">
      <path
        d="M4 12H86C96 12 100 4 106 8M236 12H154C144 12 140 4 134 8M40 16H92M148 16H200"
        fill="none"
        stroke="currentColor"
        strokeWidth="0.8"
        strokeLinecap="round"
      />
      <path
        d="M120 21C110 14 107 10 110 6C113 3 118 4 120 8C122 4 127 3 130 6C133 10 130 14 120 21Z"
        fill="currentColor"
      />
    </svg>
  );
}

function Corner({ style }: { style: React.CSSProperties }) {
  return (
    <svg className="corner" style={style} viewBox="0 0 80 80" aria-hidden="true">
      <path
        d="M4 76V24C4 12 12 4 24 4H76M12 58V28C12 18 18 12 28 12H58M12 28C24 30 30 24 28 12"
        fill="none"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinecap="round"
      />
      <circle cx="22" cy="22" r="2.5" fill="currentColor" />
    </svg>
  );
}

/* ─────────────────────────────── Music player ────────────────────────────── */

const CHORDS: number[][] = [
  [261.63, 329.63, 392.0, 493.88],
  [220.0, 261.63, 329.63, 392.0],
  [174.61, 220.0, 261.63, 329.63],
  [196.0, 246.94, 293.66, 392.0],
];

function MusicPlayer() {
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(0.6);
  const [useSynth, setUseSynth] = useState(MUSIC_SRC.trim() === "");
  const [error, setError] = useState("");
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const contextRef = useRef<AudioContext | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const loopRef = useRef<number>(0);
  const fadeRef = useRef<number>(0);
  const stepRef = useRef(0);
  const volumeRef = useRef(volume);

  const stopTimers = useCallback(() => {
    window.clearInterval(loopRef.current);
    window.clearInterval(fadeRef.current);
  }, []);

  useEffect(
    () => () => {
      stopTimers();
      audioRef.current?.pause();
      audioRef.current = null;
      void contextRef.current?.close().catch(() => undefined);
      contextRef.current = null;
    },
    [stopTimers]
  );

  const playNote = (ctx: AudioContext, out: AudioNode, freq: number, at: number, length: number, peak: number) => {
    const osc = ctx.createOscillator();
    const env = ctx.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    env.gain.setValueAtTime(0.0001, at);
    env.gain.exponentialRampToValueAtTime(peak, at + 0.05);
    env.gain.exponentialRampToValueAtTime(0.0001, at + length);
    osc.connect(env).connect(out);
    osc.start(at);
    osc.stop(at + length + 0.05);
  };

  const startSynth = async () => {
    const Ctor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) throw new Error("Audio unsupported");
    if (!contextRef.current) {
      contextRef.current = new Ctor();
      gainRef.current = contextRef.current.createGain();
      gainRef.current.connect(contextRef.current.destination);
    }
    const ctx = contextRef.current;
    const gain = gainRef.current as GainNode;
    await ctx.resume();
    gain.gain.cancelScheduledValues(ctx.currentTime);
    gain.gain.setValueAtTime(0, ctx.currentTime);
    gain.gain.linearRampToValueAtTime(volumeRef.current, ctx.currentTime + 2.5);

    const bar = () => {
      const chord = CHORDS[stepRef.current++ % CHORDS.length];
      const now = ctx.currentTime + 0.05;
      playNote(ctx, gain, chord[0] / 2, now, 3.8, 0.12);
      [0, 1, 2, 3, 2, 1, 2, 3].forEach((n, i) =>
        playNote(ctx, gain, chord[n] * 2, now + i * 0.45, 1.6, 0.07)
      );
    };
    window.clearInterval(loopRef.current);
    bar();
    loopRef.current = window.setInterval(bar, 3600);
  };

  const startFile = async () => {
    if (!audioRef.current) {
      audioRef.current = new Audio(MUSIC_SRC);
      audioRef.current.loop = true;
    }
    const audio = audioRef.current;
    audio.volume = 0;
    await audio.play();
    window.clearInterval(fadeRef.current);
    fadeRef.current = window.setInterval(() => {
      const next = Math.min(volumeRef.current, audio.volume + 0.02);
      audio.volume = next;
      if (next >= volumeRef.current) window.clearInterval(fadeRef.current);
    }, 80);
  };

  const toggle = async () => {
    setError("");
    if (playing) {
      stopTimers();
      audioRef.current?.pause();
      void contextRef.current?.suspend();
      setPlaying(false);
      return;
    }
    try {
      if (useSynth) {
        await startSynth();
      } else {
        try {
          await startFile();
        } catch {
          setUseSynth(true);
          await startSynth();
        }
      }
      setPlaying(true);
    } catch {
      setError("Music isn't available on this device");
    }
  };

  const changeVolume = (value: number) => {
    setVolume(value);
    volumeRef.current = value;
    window.clearInterval(fadeRef.current);
    if (audioRef.current) audioRef.current.volume = value;
    const ctx = contextRef.current;
    if (ctx && gainRef.current) {
      gainRef.current.gain.cancelScheduledValues(ctx.currentTime);
      gainRef.current.gain.setValueAtTime(value, ctx.currentTime);
    }
  };

  return (
    <div className="player" role="group" aria-label="Background music">
      <button className="round" onClick={toggle} aria-label={playing ? "Pause music" : "Play music"}>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          {playing ? (
            <path d="M7 5h3.5v14H7zM13.500 5H17v14h-3.500z" fill="currentColor" />
          ) : (
            <path d="M8 5l12 7-12 7z" fill="currentColor" />
          )}
        </svg>
      </button>
      <div className={`bars ${playing ? "on" : ""}`} aria-hidden="true">
        {[0, 1, 2, 3].map((i) => (
          <span key={i} style={{ animationDelay: `${i * 0.17}s` }} />
        ))}
      </div>
      <span className="player-label" aria-live="polite">
        {error || (useSynth ? "Soft melody" : "Our song")}
      </span>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={volume}
        onChange={(e) => changeVolume(Number(e.target.value))}
        aria-label="Volume"
      />
    </div>
  );
}

/* ──────────────────────────────── The letter ─────────────────────────────── */

function Letter({
  onReadAgain,
  onRestart,
  onSurprise,
}: {
  onReadAgain: () => void;
  onRestart: () => void;
  onSurprise: () => void;
}) {
  const rootRef = useRef<HTMLElement>(null);
  const [unfolding, setUnfolding] = useState(!prefersReducedMotion());
  const isPlaceholder = LOVE_MESSAGE === "Paste my complete personal message here";
  const lines = LOVE_MESSAGE.split(/\r?\n/);

  useEffect(() => {
    const timer = window.setTimeout(() => setUnfolding(false), 1800);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    const nodes = Array.from(rootRef.current?.querySelectorAll<HTMLElement>(".reveal") ?? []);
    if (!("IntersectionObserver" in window)) {
      nodes.forEach((n) => n.classList.add("in"));
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        let order = 0;
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          const el = entry.target as HTMLElement;
          el.style.transitionDelay = `${Math.min(order++, 10) * 0.13}s`;
          el.classList.add("in");
          observer.unobserve(el);
        });
      },
      { threshold: 0 }
    );
    nodes.forEach((n) => observer.observe(n));
    return () => observer.disconnect();
  }, []);

  return (
    <main className="letter-page" ref={rootRef}>
      <article className={`sheet ${unfolding ? "unfolding" : ""}`}>
        <Corner style={{ top: 12, left: 12 }} />
        <Corner style={{ top: 12, right: 12, transform: "scaleX(-1)" }} />
        <Corner style={{ bottom: 12, left: 12, transform: "scaleY(-1)" }} />
        <Corner style={{ bottom: 12, right: 12, transform: "scale(-1)" }} />

        <header style={{ textAlign: "center" }}>
          <div className="reveal">
            <Heart size={62} className="beat" id="letter-heart" />
          </div>
          <h1 className="script heading reveal">{LETTER_HEADING}</h1>
          <div className="reveal">
            <Ornament />
          </div>
        </header>

        <div className="message">
          {isPlaceholder ? (
            <p className="reveal hint">
              Your letter will appear here. Open src/index.tsx and put your own words inside
              LOVE_MESSAGE.
            </p>
          ) : (
            lines.map((line, i) => (
              <p className="reveal" key={i}>
                {line === "" ? <br /> : line}
              </p>
            ))
          )}
        </div>

        <footer style={{ textAlign: "center" }}>
          <div className="reveal">
            <Ornament />
          </div>
          <p className="script signature reveal">{SIGNATURE}</p>
        </footer>
      </article>

      <section className="finale">
        <div className="reveal">
          <Heart size="clamp(130px, 34vw, 210px)" className="beat big-heart" id="final-heart" />
        </div>
        <p className="script note reveal">{FINAL_NOTE}</p>
        <div className="actions reveal">
          <button className="glow-btn" onClick={onSurprise}>One Last Surprise ✨</button>
          <button className="ghost-btn" onClick={onReadAgain}>Read Again ❤️</button>
          <button className="ghost-btn" onClick={onRestart}>Back to Beginning</button>
        </div>
      </section>
    </main>
  );
}

/* ─────────────────────────────── Application ─────────────────────────────── */

function App() {
  const [stage, setStage] = useState<Stage>("landing");
  const [origin, setOrigin] = useState({ dx: 0, dy: 0 });
  const [readKey, setReadKey] = useState(0);
  const [surprise, setSurprise] = useState(false);
  const [showTop, setShowTop] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const fxRef = useRef<FxApi | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  const scrollTop = useCallback((smooth: boolean) => {
    window.scrollTo({ top: 0, behavior: smooth && !prefersReducedMotion() ? "smooth" : "auto" });
  }, []);

  // Ambient glow, parallax and scroll position are written to CSS variables (no re-renders).
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    let frame = 0;
    let x = window.innerWidth / 2;
    let y = window.innerHeight / 2;
    const reduced = prefersReducedMotion();
    const apply = () => {
      frame = 0;
      root.style.setProperty("--mx", `${x}px`);
      root.style.setProperty("--my", `${y}px`);
      if (!reduced) {
        root.style.setProperty("--px", `${(x / window.innerWidth - 0.5) * 36}px`);
        root.style.setProperty("--py", `${(y / window.innerHeight - 0.5) * 36}px`);
        root.style.setProperty("--sy", `${Math.min(window.scrollY * 0.06, 160)}px`);
      }
      setShowTop(window.scrollY > 500);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const move = (e: PointerEvent) => {
      x = e.clientX;
      y = e.clientY;
      schedule();
    };
    const tap = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && !(e.target as Element).closest("button, input")) {
        fxRef.current?.burst(e.clientX, e.clientY, 5);
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerup", tap, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", tap);
      window.removeEventListener("scroll", schedule);
    };
  }, []);

  useEffect(() => {
    if (stage !== "opening") return;
    const reduced = prefersReducedMotion();
    const burst = window.setTimeout(
      () => fxRef.current?.burst(window.innerWidth / 2, window.innerHeight / 2, 90),
      reduced ? 0 : 1900
    );
    const done = window.setTimeout(() => {
      scrollTop(false);
      setStage("letter");
    }, reduced ? 250 : 3300);
    return () => {
      window.clearTimeout(burst);
      window.clearTimeout(done);
    };
  }, [stage, scrollTop]);

  const closeSurprise = useCallback(() => {
    fxRef.current?.releaseHeart();
    setSurprise(false);
  }, []);

  useEffect(() => {
    if (!surprise) return;
    const previous = document.activeElement as HTMLElement | null;
    document.body.style.overflow = "hidden";
    fxRef.current?.formHeart();
    closeRef.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeSurprise();
      if (e.key === "Tab") {
        e.preventDefault();
        closeRef.current?.focus();
      }
    };
    const onResize = () => fxRef.current?.formHeart();
    window.addEventListener("keydown", onKey);
    window.addEventListener("resize", onResize);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
      window.removeEventListener("resize", onResize);
      previous?.focus({ preventScroll: true });
    };
  }, [surprise, closeSurprise]);

  const open = (e: React.MouseEvent<HTMLButtonElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top + rect.height / 2;
    setOrigin({ dx: x - window.innerWidth / 2, dy: y - window.innerHeight / 2 });
    fxRef.current?.burst(x, y, 40);
    setStage("opening");
  };

  const restart = () => {
    scrollTop(false);
    setStage("landing");
  };

  const readAgain = () => {
    scrollTop(false);
    setReadKey((k) => k + 1);
  };

  return (
    <div className="app" ref={rootRef}>
      <style>{CSS}</style>

      <div className="backdrop" aria-hidden="true">
        <div className="aurora" />
        <div className="orb orb-a" />
        <div className="orb orb-b" />
        <div className="orb orb-c" />
        <div className="cursor-glow" />
      </div>

      <ParticleField apiRef={fxRef} front={stage === "opening" || surprise} />

      {stage !== "letter" && (
        <section className={`landing ${stage === "opening" ? "leaving" : ""}`}>
          <div className="halo" aria-hidden="true">
            <Heart size="min(108vw, 76vh)" className="beat" id="halo-heart" />
          </div>
          <p className="eyebrow">Something written only for you</p>
          <h1 className="script title">A letter from Akash</h1>
          <button className="glow-btn open-btn" onClick={open} disabled={stage === "opening"}>
            Open the letter❤️
          </button>
        </section>
      )}

      {stage === "opening" && (
        <div className="opening" role="status" aria-label="Opening your letter">
          <div className="rays" />
          <div
            className="morph"
            style={{ "--dx": `${origin.dx}px`, "--dy": `${origin.dy}px` } as React.CSSProperties}
          >
            <div className="paper">
              <Ornament />
              <span className="script">Unakaga</span>
            </div>
            <div className="half left">
              <Heart size="100%" id="half-left" />
            </div>
            <div className="half right">
              <Heart size="100%" id="half-right" />
            </div>
          </div>
        </div>
      )}

      {stage === "letter" && (
        <>
          <MusicPlayer />
          <Letter key={readKey} onReadAgain={readAgain} onRestart={restart} onSurprise={() => setSurprise(true)} />
          {showTop && !surprise && (
            <button className="round to-top" onClick={() => scrollTop(true)} aria-label="Scroll to top">
              ↑
            </button>
          )}
        </>
      )}

      {surprise && (
        <div className="surprise" role="dialog" aria-modal="true" aria-labelledby="surprise-title">
          <h2 id="surprise-title" className="script">You are my forever memories</h2>
          <button ref={closeRef} className="ghost-btn" onClick={closeSurprise}>
            Keep this moment ❤️
          </button>
        </div>
      )}
    </div>
  );
}

/* ───────────────────────────────── Styles ────────────────────────────────── */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,300;9..40,400;9..40,500&family=Great+Vibes&family=Playfair+Display:ital,wght@0,500;0,600;1,500&display=swap');

*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
html, body { background: #160712; overflow-x: hidden; }
body { -webkit-font-smoothing: antialiased; }
button, input { font: inherit; }

.app {
  --wine: #5c0f2b; --plum: #160712; --rose: #ee6d91; --blush: #ffc9d6;
  --champagne: #f3dcb5; --white: #fff8f5;
  --mx: 50vw; --my: 50vh; --px: 0px; --py: 0px; --sy: 0px;
  min-height: 100vh; min-height: 100svh;
  color: var(--white);
  font-family: 'DM Sans', system-ui, sans-serif;
}
.script { font-family: 'Great Vibes', cursive; font-weight: 400; }

.backdrop { position: fixed; inset: 0; overflow: hidden; pointer-events: none; z-index: 0; }
.aurora {
  position: absolute; inset: -20%;
  background:
    radial-gradient(ellipse at 20% 20%, rgba(122,20,58,.75), transparent 55%),
    radial-gradient(ellipse at 82% 30%, rgba(78,26,92,.7), transparent 55%),
    radial-gradient(ellipse at 50% 95%, rgba(150,30,66,.6), transparent 60%),
    linear-gradient(160deg, #240a1c, #12050f 55%, #2a0716);
  animation: drift 18s ease-in-out infinite alternate;
}
.orb { position: absolute; width: 55vmax; height: 55vmax; border-radius: 50%; translate: var(--px) var(--py); }
.orb-a { top: -22vmax; left: -18vmax; background: radial-gradient(circle, rgba(238,109,145,.28), transparent 68%); animation: float 14s ease-in-out infinite; }
.orb-b { right: -24vmax; top: 24%; background: radial-gradient(circle, rgba(243,220,181,.15), transparent 68%); animation: float 18s ease-in-out -6s infinite; }
.orb-c { bottom: calc(-30vmax + var(--sy)); left: 18%; background: radial-gradient(circle, rgba(170,40,110,.3), transparent 68%); animation: float 22s ease-in-out -3s infinite; }
.cursor-glow {
  position: absolute; left: 0; top: 0; width: 480px; height: 480px; margin: -240px 0 0 -240px;
  translate: var(--mx) var(--my); opacity: 0;
  background: radial-gradient(circle, rgba(255,170,192,.17), transparent 65%);
}
@media (hover: hover) and (pointer: fine) { .cursor-glow { opacity: 1; } }

.landing {
  position: relative; z-index: 2; overflow: hidden;
  min-height: 100vh; min-height: 100svh; padding: 32px 20px;
  display: flex; flex-direction: column; align-items: center; justify-content: center; text-align: center;
  transition: opacity 1s ease, filter 1s ease, scale 1.4s ease;
}
.landing.leaving { opacity: 0; filter: blur(14px); scale: 1.12; pointer-events: none; }
.halo { position: absolute; inset: 0; display: grid; place-items: center; opacity: .17; z-index: -1; translate: calc(var(--px) * -.5) calc(var(--py) * -.5); }
.halo svg { filter: drop-shadow(0 0 70px #ee4d7c); }
.eyebrow { font-family: 'Playfair Display', serif; font-style: italic; letter-spacing: .08em; color: var(--champagne); font-size: clamp(.95rem, 2.6vw, 1.2rem); animation: rise 1.4s ease .2s both; }
.title { font-size: clamp(3.2rem, 11vw, 7.5rem); line-height: 1.15; margin: 10px 0 44px; text-shadow: 0 0 36px rgba(238,109,145,.65); animation: rise 1.6s ease .5s both; }

.glow-btn, .ghost-btn {
  min-height: 52px; padding: 14px 32px; border-radius: 999px; cursor: pointer;
  font-family: 'Playfair Display', serif; font-size: 1.05rem; color: var(--white);
  transition: transform .25s ease, box-shadow .35s ease, background-color .3s ease, filter .3s ease;
  -webkit-tap-highlight-color: transparent; touch-action: manipulation;
}
.glow-btn {
  border: 1px solid rgba(255,224,232,.65);
  background: linear-gradient(120deg, #9d1c47, #ee6d91 50%, #9d1c47); background-size: 220% 100%;
  box-shadow: 0 0 24px rgba(238,109,145,.6), 0 0 70px rgba(238,109,145,.32), inset 0 1px 0 rgba(255,255,255,.35);
}
.glow-btn:hover { background-position: 100% 0; transform: translateY(-3px) scale(1.04); box-shadow: 0 0 34px rgba(255,140,172,.85), 0 0 100px rgba(238,109,145,.5); }
.glow-btn:active, .ghost-btn:active { transform: scale(.95); filter: brightness(1.15); }
.ghost-btn { border: 1px solid rgba(243,220,181,.45); background: rgba(255,255,255,.05); }
.ghost-btn:hover { background: rgba(255,201,214,.14); transform: translateY(-2px); }
.open-btn { font-size: clamp(1.15rem, 3.6vw, 1.4rem); padding: 20px 46px; animation: rise 1.6s ease .9s backwards, pulse 1.8s ease-in-out 2.5s infinite; }
.open-btn:hover { animation-play-state: paused; }
button:focus-visible, input:focus-visible { outline: 2px solid var(--champagne); outline-offset: 4px; }

.opening { position: fixed; inset: 0; z-index: 30; display: grid; place-items: center; pointer-events: none; overflow: hidden; }
.rays {
  position: absolute; width: 160vmax; height: 160vmax; border-radius: 50%;
  background: repeating-conic-gradient(rgba(255,214,190,.13) 0 5deg, transparent 5deg 18deg);
  -webkit-mask-image: radial-gradient(circle, #000, transparent 55%); mask-image: radial-gradient(circle, #000, transparent 55%);
  animation: rays 3.3s ease both;
}
.morph { position: relative; width: min(62vw, 300px); aspect-ratio: 100 / 96; animation: morph 1.5s cubic-bezier(.2,.8,.2,1) both; }
.half { position: absolute; inset: 0; filter: drop-shadow(0 0 30px #ee4d7c); }
.half svg { display: block; width: 100%; height: 100%; }
.half.left { clip-path: polygon(-20% -20%, 50% -20%, 50% 120%, -20% 120%); transform-origin: 20% 70%; animation: split-left 1.2s ease-in-out 1.8s forwards; }
.half.right { clip-path: polygon(50% -20%, 120% -20%, 120% 120%, 50% 120%); transform-origin: 80% 70%; animation: split-right 1.2s ease-in-out 1.8s forwards; }
.paper {
  position: absolute; inset: 12% 12%; display: flex; flex-direction: column; align-items: center; justify-content: center;
  background: linear-gradient(160deg, #fffaf4, #f6dfc4); color: var(--wine); border-radius: 10px;
  box-shadow: 0 0 80px rgba(255,228,200,.8); font-size: clamp(2.6rem, 11vw, 3.6rem);
  opacity: 0; animation: paper 1.4s ease 1.9s both;
}

.letter-page { position: relative; z-index: 2; padding: clamp(92px, 12vw, 120px) 16px 60px; animation: fade 1.1s ease both; }
.sheet {
  position: relative; width: min(100%, 780px); margin: 0 auto;
  padding: clamp(52px, 8vw, 88px) clamp(24px, 7vw, 80px);
  border-radius: 28px; border: 1px solid rgba(255,214,224,.3);
  background: linear-gradient(165deg, rgba(255,240,240,.13), rgba(255,210,222,.055) 40%, rgba(60,10,38,.4));
  box-shadow: 0 40px 100px rgba(0,0,0,.5), 0 0 70px rgba(238,109,145,.2), inset 0 1px 0 rgba(255,255,255,.22);
  -webkit-backdrop-filter: blur(10px); backdrop-filter: blur(10px);
}
.sheet::before { content: ''; position: absolute; inset: 7px; border-radius: 22px; border: 1px solid rgba(243,220,181,.2); pointer-events: none; }
.sheet.unfolding { max-height: 92vh; overflow: hidden; transform-origin: 50% 0; animation: unfold 1.7s cubic-bezier(.2,.75,.2,1) both; }
.corner { position: absolute; width: clamp(40px, 9vw, 68px); height: auto; color: var(--champagne); opacity: .65; pointer-events: none; }
.heading { font-size: clamp(3rem, 10vw, 5rem); line-height: 1.3; color: var(--blush); text-shadow: 0 0 28px rgba(238,109,145,.7); overflow-wrap: anywhere; }
.ornament { width: min(240px, 80%); color: var(--champagne); margin: 8px 0; }
.message { margin: 36px 0; font-size: clamp(1.06rem, 2.4vw, 1.22rem); line-height: 1.95; font-weight: 300; }
.message p { white-space: pre-wrap; overflow-wrap: anywhere; min-height: 1.95em; }
.message .hint { text-align: center; font-style: italic; opacity: .8; }
.signature { font-size: clamp(2.4rem, 7vw, 3.4rem); color: var(--champagne); margin-top: 16px; }

.reveal { opacity: 0; transform: translateY(22px); filter: blur(5px); transition: opacity 1s ease, transform 1s ease, filter 1s ease; }
.reveal.in { opacity: 1; transform: none; filter: none; }

.finale { max-width: 780px; margin: 0 auto; padding: 110px 4px 60px; text-align: center; }
.big-heart { filter: drop-shadow(0 0 45px rgba(238,77,124,.85)); }
.note { font-size: clamp(2.2rem, 6.5vw, 3.6rem); line-height: 1.4; margin: 30px 0 42px; text-shadow: 0 0 24px rgba(238,109,145,.55); }
.actions { display: flex; flex-wrap: wrap; justify-content: center; gap: 14px; }

.player {
  position: fixed; z-index: 20; top: max(14px, env(safe-area-inset-top)); left: 50%; translate: -50% 0;
  width: max-content; max-width: calc(100% - 24px);
  display: flex; align-items: center; gap: 12px; padding: 7px 18px 7px 7px; border-radius: 999px;
  background: rgba(35,8,27,.78); border: 1px solid rgba(255,214,224,.25);
  -webkit-backdrop-filter: blur(14px); backdrop-filter: blur(14px);
  box-shadow: 0 10px 34px rgba(0,0,0,.4); animation: fade 1.4s ease .8s both;
}
.round {
  flex: none; width: 44px; height: 44px; border-radius: 50%; display: grid; place-items: center; cursor: pointer;
  color: var(--white); border: 1px solid rgba(255,224,232,.5); background: linear-gradient(135deg, #ee6d91, #8b1640);
  box-shadow: 0 0 18px rgba(238,109,145,.55);
}
.bars { display: flex; align-items: flex-end; gap: 3px; height: 18px; }
.bars span { width: 3px; height: 5px; border-radius: 2px; background: var(--blush); }
.bars.on span { animation: bars .8s ease-in-out infinite alternate; }
.player-label { font-size: .85rem; color: var(--champagne); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; min-width: 0; }
.player input { width: clamp(60px, 18vw, 110px); height: 32px; accent-color: var(--rose); cursor: pointer; }
.to-top { position: fixed; z-index: 20; right: 16px; bottom: max(16px, env(safe-area-inset-bottom)); font-size: 1.2rem; animation: fade .5s ease both; }

.surprise {
  position: fixed; inset: 0; z-index: 40; overflow-y: auto;
  display: flex; flex-direction: column; align-items: center; justify-content: flex-end; gap: 16px;
  padding: 24px 20px max(6vh, 28px); text-align: center;
  background: radial-gradient(circle at 50% 34%, #5c0f35, #12040e 72%); animation: fade 1s ease both;
}
.surprise h2 { font-size: clamp(2.8rem, 10vw, 5.5rem); line-height: 1.25; text-shadow: 0 0 34px #ee4d7c; animation: rise 1.6s ease 1s both; }
.surprise p { font-family: 'Playfair Display', serif; font-style: italic; color: var(--champagne); animation: rise 1.6s ease 1.6s both; }
.surprise button { flex: none; animation: fade 1s ease 2.2s both; }

.beat { animation: beat 1.8s ease-in-out infinite; transform-origin: center; }

@keyframes drift { to { transform: translate3d(4%, -3%, 0) scale(1.1); } }
@keyframes float { 50% { transform: translate3d(5vmax, 4vmax, 0) scale(1.12); } }
@keyframes beat { 0%, 40%, 100% { transform: scale(1); } 14% { transform: scale(1.1); } 28% { transform: scale(.98); } }
@keyframes pulse { 0%, 40%, 100% { scale: 1; } 14% { scale: 1.07; } 28% { scale: 1; } }
@keyframes rise { from { opacity: 0; transform: translateY(26px); } to { opacity: 1; transform: none; } }
@keyframes fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes rays { 0% { opacity: 0; transform: scale(.3); } 55% { opacity: 1; } 100% { opacity: 0; transform: scale(1.1) rotate(40deg); } }
@keyframes morph {
  0% { transform: translate(var(--dx), var(--dy)) scale(.2, .08); opacity: 0; }
  30% { opacity: 1; }
  75% { transform: translate(0, 0) scale(1.12); }
  100% { transform: none; }
}
@keyframes split-left { to { transform: translateX(-55%) rotate(-28deg); opacity: 0; } }
@keyframes split-right { to { transform: translateX(55%) rotate(28deg); opacity: 0; } }
@keyframes paper {
  0% { opacity: 0; transform: perspective(900px) rotateX(-80deg) scale(.6); }
  50% { opacity: 1; transform: perspective(900px) rotateX(0) scale(1); }
  100% { opacity: 0; transform: scale(1.9); }
}
@keyframes unfold {
  0% { opacity: 0; transform: perspective(1500px) rotateX(-75deg) scale(.86); }
  60% { opacity: 1; }
  100% { opacity: 1; transform: perspective(1500px) rotateX(0) scale(1); }
}
@keyframes bars { to { height: 18px; } }

@media (max-width: 480px) {
  .player-label { display: none; }
  .actions button { width: 100%; }
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: .01ms !important; animation-delay: 0s !important; animation-iteration-count: 1 !important; transition-duration: .01ms !important; transition-delay: 0s !important; }
  .reveal { opacity: 1; transform: none; filter: none; }
}
`;

export default App;
