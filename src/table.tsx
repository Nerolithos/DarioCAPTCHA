import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import type { ChallengeProps } from './game';
import { useText } from './i18n';

type Point = { x: number; y: number };
const width = 480;
const height = 258;
const startingPoint = { x: 240, y: 204 };
const tips = [{ x: -78, y: -5 }, { x: -78, y: 4 }];

function onTable({ x, y }: Point) {
  const edge = 71 - (y - 17) * 0.39;
  return y >= 17 && y <= 132 && x >= edge && x <= width - edge;
}

function placement({ x, y }: Point) {
  if (x - 78 <= 354 && x + 74 >= 311 && y >= 28 && y <= 87) return 'bottle';
  if (tips.every(tip => onTable({ x: x + tip.x, y: y + tip.y }))) return 'flat';
  if (tips.some(tip => onTable({ x: x + tip.x, y: y + tip.y })) || [0, -54, 70].some(offset => onTable({ x: x + offset, y }))) return 'overhang';
  return 'floor';
}

function TableScene({ bottleActive }: { bottleActive: boolean }) {
  return <svg className="table-art" viewBox="0 0 480 258" aria-hidden="true">
    <rect width="480" height="258" fill="#e2ddc9" />
    <path fill="#d4c7aa" d="M0 95h480v163H0z" />
    <path fill="none" stroke="#b6a789" strokeWidth="1.25" d="M0 183h480M0 221h480m-451 37 137-163m-32 163 64-163m147 163-64-163m171 163L315 95" />
    <path fill="#9c8b6d" opacity=".35" d="m51 150 380-10 42 34-406 17-42-15z" />
    <path fill="#785446" d="M48 144h23l-6 47H53zm362 0h19l-3 47h-11z" />
    <path fill="#9f6c52" stroke="#805940" d="M26 132h428v16H26z" />
    <path fill="#ba8c65" stroke="#876b50" strokeWidth="1.5" d="M71 17h338l45 115H26z" />
    <path fill="none" stroke="#9f704e" opacity=".72" d="M67 31q125 9 347 0M59 54q153-13 365 2M52 77q140 8 381 0M38 110q153-11 408 0" />
    <path stroke="#e6ba85" strokeWidth="2" d="M28 131h424" />
    <ellipse cx="333" cy="102" rx="30" ry="10" fill="#714a33" opacity=".35" />
    {bottleActive && <ellipse cx="333" cy="82" rx="34" ry="19" fill="none" stroke="#f8df9b" strokeWidth="3" strokeDasharray="4 4" />}
    <path fill="#61342b" stroke="#492d27" d="M316 55c0-5 7-9 7-14h20c0 5 7 9 7 14v35q0 10-17 10t-17-10z" />
    <path fill="#9f5d40" d="M321 58q0-3 5-8v40l-5-1z" />
    <path fill="#f0d28a" stroke="#935f42" d="M317 65h32v19h-32z" />
    <path d="M325 70h16m-15 4h14m-11 4h8" stroke="#885144" fill="none" />
    <rect x="321" y="34" width="24" height="11" rx="2" fill="#ae4b3e" stroke="#813328" />
    <path d="M325 37v5m4-5v5m4-5v5m4-5v5m4-5v5" stroke="#d88367" />
  </svg>;
}

export function ChopstickTable({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [point, setPoint] = useState(startingPoint);
  const [moving, setMoving] = useState(false);
  const [note, setNote] = useState('');
  const drag = useRef<{ id: number; origin: Point; start: Point } | null>(null);
  const scene = useRef<HTMLDivElement>(null);
  const outcome = placement(point);

  function dragPoint(event: PointerEvent<HTMLButtonElement>, origin: Point, start: Point) {
    const box = scene.current!.getBoundingClientRect();
    return {
      x: Math.min(404, Math.max(78, start.x + (event.clientX - origin.x) * width / box.width)),
      y: Math.min(236, Math.max(25, start.y + (event.clientY - origin.y) * height / box.height)),
    };
  }

  function place(next: Point) {
    if (locked) return;
    const result = placement(next);
    if (result === 'floor') {
      setNote('Place the chopsticks on the table first.');
      return;
    }
    finish({
      flagged: result !== 'flat',
      message: result === 'flat' ? 'Tips resting on the table.' : result === 'bottle' ? 'Chopsticks resting on the soy sauce bottle.' : 'Tips hanging over the edge.',
    });
  }

  function moveWithKeys(event: KeyboardEvent<HTMLButtonElement>) {
    const offsets: Record<string, Point> = { ArrowUp: { x: 0, y: -8 }, ArrowDown: { x: 0, y: 8 }, ArrowLeft: { x: -8, y: 0 }, ArrowRight: { x: 8, y: 0 } };
    const offset = offsets[event.key];
    if (!offset) return;
    event.preventDefault();
    setNote('');
    setPoint(current => ({ x: Math.min(404, Math.max(78, current.x + offset.x)), y: Math.min(236, Math.max(25, current.y + offset.y)) }));
  }

  return <div className="table-game">
    <div className="table-scene" ref={scene}>
      <TableScene bottleActive={moving && outcome === 'bottle'} />
      <button type="button" className={`table-chopsticks ${moving ? 'moving' : ''}`} disabled={locked}
        aria-label={t('Pair of chopsticks')}
        style={{ left: `${point.x / width * 100}%`, top: `${point.y / height * 100}%` }}
        onKeyDown={moveWithKeys}
        onClick={event => { if (event.detail === 0) place(point); }}
        onPointerDown={event => {
          if (event.button !== 0 || drag.current) return;
          const origin = { x: event.clientX, y: event.clientY };
          drag.current = { id: event.pointerId, origin, start: point };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={event => {
          const active = drag.current;
          if (active?.id !== event.pointerId || !scene.current) return;
          const next = dragPoint(event, active.origin, active.start);
          setMoving(true);
          setNote('');
          setPoint(next);
        }}
        onPointerUp={event => {
          const active = drag.current;
          if (active?.id !== event.pointerId || !scene.current) return;
          drag.current = null;
          setMoving(false);
          if (Math.hypot(event.clientX - active.origin.x, event.clientY - active.origin.y) < 4) return;
          const next = dragPoint(event, active.origin, active.start);
          setPoint(next);
          place(next);
        }}
        onLostPointerCapture={() => { drag.current = null; setMoving(false); }}>
        <svg viewBox="0 0 160 30" aria-hidden="true">
          <path d="M3 9 156 6l1 6L3 12Zm0 9 153 2v6L3 21Z" fill="#543326" stroke="#f2cb90" strokeWidth="1" />
          <path d="m115 7 32-.5m-32 14 31 1" stroke="#c08055" />
        </svg>
      </button>
    </div>
    <p className="hint">{t('Drag the pair, or move it with the arrow keys and press Enter.')}</p>
    <div className="challenge-actions">
      <div className="message" role="status">{note && t(note)}</div>
      <button className="primary" type="button" disabled={locked} onClick={() => place(point)}>{t('Place chopsticks')}</button>
    </div>
  </div>;
}
