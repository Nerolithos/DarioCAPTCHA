import { useEffect, useRef, useState } from 'react';
import { asset } from './game';
import { preloadImages, preloadLaterImages, priorityImages } from './preload';

function ClaudeMark() {
  return <svg viewBox="0 0 120 120" aria-hidden="true">
    {Array.from({ length: 11 }, (_, i) => <path key={i}
      d={`M${56 + i % 3} ${12 + i % 4 * 2} Q60 ${8 + i % 3} 64 ${13 + i % 3} L63 48 60 62 56 46Z`}
      transform={`rotate(${i * 360 / 11 - 9} 60 60)`} />)}
    <circle cx="60" cy="60" r="8" />
  </svg>;
}

function ClaudeIcon() {
  return <span className="claude-app-icon"><ClaudeMark /></span>;
}

// Every layer shares the wallpaper coordinates so the hill stays aligned at all sizes.
function DesktopLandscape() {
  const [visible, setVisible] = useState(false);
  const head = useRef<SVGGElement>(null);
  const eyes = useRef<SVGGElement>(null);

  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let pointer: { x: number; y: number } | null = null;
    const paint = () => {
      frame = 0;
      const matrix = head.current?.getScreenCTM();
      let dx = 0, dy = 0;
      if (pointer && matrix && !reduced.matches) {
        // Convert from viewport pixels into the animated portrait's SVG coordinates.
        const local = new DOMPoint(pointer.x, pointer.y).matrixTransform(matrix.inverse());
        dx = Math.tanh((local.x - 433.7) / 100) * 1.9;
        dy = Math.tanh((local.y - 319.3) / 100) * 1.1;
      }
      eyes.current?.querySelectorAll<SVGGElement>('.watching-iris').forEach(iris => {
        iris.style.transform = `translate(${dx}px, ${dy}px)`;
      });
    };
    const schedule = () => { if (!frame) frame = requestAnimationFrame(paint); };
    const reset = () => { pointer = null; schedule(); };
    const follow = (event: PointerEvent) => {
      pointer = event.pointerType === 'mouse' || event.pointerType === 'pen'
        ? { x: event.clientX, y: event.clientY } : null;
      schedule();
    };
    window.addEventListener('pointermove', follow, { passive: true });
    window.addEventListener('pointerdown', follow, { passive: true });
    document.documentElement.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('resize', reset);
    document.addEventListener('visibilitychange', reset);
    reduced.addEventListener('change', reset);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('pointermove', follow);
      window.removeEventListener('pointerdown', follow);
      document.documentElement.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('resize', reset);
      document.removeEventListener('visibilitychange', reset);
      reduced.removeEventListener('change', reset);
    };
  }, []);
  return <svg className="desktop-landscape" viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <defs><clipPath id="grass-foreground"><path d="M0 332 Q95 314 190 315 Q275 313 350 324 Q440 336 510 342 Q595 350 660 362 L710 367 755 376 800 382 V600 H0Z" /></clipPath></defs>
    <image href={asset('bliss.jpg')} width="800" height="600" />
    <g ref={head} className={`desktop-peeker ${visible ? 'visible' : ''}`}>
      <image href={asset('dario-peeking.webp')} x="345" y="238" width="180" height="177" onLoad={() => setVisible(true)} />
      <defs>
        <radialGradient id="eye-white"><stop stopColor="#e1d8c9" /><stop offset=".75" stopColor="#c8b9a7" /><stop offset="1" stopColor="#a28b77" /></radialGradient>
        <clipPath id="watching-left"><path d="M410.3 320 Q415.9 315.7 422.1 319.8 Q416.9 323.5 410.3 320Z" /></clipPath>
        <clipPath id="watching-right"><path d="M444.1 318.9 Q450.1 314.5 456.3 318.5 Q450.5 322.1 444.1 318.9Z" /></clipPath>
        <clipPath id="iris-left"><ellipse cx="417" cy="319.7" rx="2.65" ry="2.8" /></clipPath>
        <clipPath id="iris-right"><ellipse cx="450.3" cy="318.5" rx="2.65" ry="2.8" /></clipPath>
      </defs>
      <g ref={eyes} className="watching-eyes">
        {(['left', 'right'] as const).map(side => <g key={side} clipPath={`url(#watching-${side})`}>
          <rect x={side === 'left' ? 409 : 443} y="314" width="15" height="11" fill="url(#eye-white)" />
          <g className="watching-iris"><g clipPath={`url(#iris-${side})`}>
            {/* Reuse the larger right iris for both eyes, preserving identical texture and size. */}
            <image href={asset('dario-peeking.webp')} x="345" y="238" width="180" height="177" transform={side === 'left' ? 'translate(-33.3 1.2)' : undefined} />
          </g></g>
        </g>)}
      </g>
    </g>
    <image href={asset('bliss.jpg')} width="800" height="600" clipPath="url(#grass-foreground)" />
  </svg>;
}

export function Desktop({ enter }: { enter: () => void }) {
  const [opened, setOpened] = useState(false);
  const [progress, setProgress] = useState({ loaded: 0, failed: 0 });
  const [attempt, setAttempt] = useState(0);
  const [slow, setSlow] = useState(false);
  const [animated, setAnimated] = useState(false);
  const [now, setNow] = useState(() => new Date());
  const title = useRef<HTMLHeadingElement>(null);
  const enterRef = useRef(enter);
  enterRef.current = enter;
  const complete = progress.loaded + progress.failed === priorityImages.length;
  const ready = progress.loaded === priorityImages.length;

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!opened) return;
    title.current?.focus();
    const timer = window.setTimeout(() => setAnimated(true), window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 2400);
    return () => clearTimeout(timer);
  }, [opened]);

  useEffect(() => {
    if (!opened) return;
    let active = true;
    setProgress({ loaded: 0, failed: 0 });
    setSlow(false);
    const timer = window.setTimeout(() => { if (active) setSlow(true); }, 12000);
    void preloadImages(priorityImages, 'high', (loaded, failed) => {
      if (active) setProgress({ loaded, failed });
    }).then(() => { void preloadLaterImages(); });
    return () => { active = false; clearTimeout(timer); };
  }, [opened, attempt]);

  useEffect(() => {
    if (ready && animated) enterRef.current();
  }, [ready, animated]);

  return <div className="win-desktop">
    <DesktopLandscape />
    <button className="desktop-shortcut" onClick={() => setOpened(true)} disabled={opened} aria-label="Open Claude">
      <ClaudeIcon /><span className="desktop-icon-label">Claude</span>
    </button>
    {opened && <section className="claude-window" aria-labelledby="boot-title">
      <header className="win-titlebar"><span><ClaudeIcon />Claude</span><span className="win-window-decoration" aria-hidden="true"><i>─</i><i>□</i><i>×</i></span></header>
      <div className="claude-splash">
        <div className="claude-burst" aria-hidden="true"><ClaudeMark /></div>
        <h1 ref={title} tabIndex={-1} id="boot-title">Claude</h1>
        <p className="boot-caption">A little patience. A lot of intelligence.</p>
        <div className="boot-loading">
          <div className="boot-meter" role="progressbar" aria-label="Loading question images" aria-valuemin={0} aria-valuemax={priorityImages.length} aria-valuenow={progress.loaded}><i style={{ width: `${progress.loaded / priorityImages.length * 100}%` }} /></div>
          <p role="status">{ready ? 'Ready when you are.' : complete ? 'Some images couldn’t load.' : 'Starting Claude…'} <span>{progress.loaded} / {priorityImages.length}</span></p>
        </div>
        {(slow || (complete && !ready)) && <div className="boot-recovery">
          <p>Taking longer than expected. You can retry or continue.</p>
          {complete && <button onClick={() => setAttempt(value => value + 1)}>Retry loading</button>}
          <button onClick={() => enterRef.current()}>Continue anyway</button>
        </div>}
        <span className="boot-footnote">DarioCAPTCHA · Unofficial parody</span>
      </div>
    </section>}
    <footer className="win-taskbar">
      <div className="win-taskbar-center">
        <span className="win-start" aria-hidden="true"><span className="win-flag"><i /><i /><i /><i /></span></span>
        <span className="win-search" aria-hidden="true"><svg viewBox="0 0 24 24"><circle cx="10.5" cy="10.5" r="6.5" /><path d="m16 16 5 5" /></svg></span>
        <button className={`win-task ${opened ? 'running' : ''}`} aria-label="Launch Claude from taskbar" onClick={() => setOpened(true)} disabled={opened}><ClaudeIcon /></button>
      </div>
      <div className="win-tray"><svg className="win-network" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 8q9-8 18 0M6 12q6-5 12 0m-9 4q3-3 6 0" /><circle cx="12" cy="20" r="1" /></svg>
        <time className="win-clock" dateTime={now.toISOString()}><span>{now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span><span>{now.toLocaleDateString()}</span></time>
      </div>
    </footer>
  </div>;
}
