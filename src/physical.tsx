import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { type ChallengeProps } from './game';
import { useText } from './i18n';
import { Countdown, useCountdown, useLatest } from './shared';

type Point = { x: number; y: number };
const WIDTH = 340;
const HEIGHT = 170;
const START = { x: 36, y: 85 };
const EXIT = { x: 304, y: 85 };
const clamp = (value: number, min: number, max: number) => Math.min(Math.max(value, min), max);
const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const position = (point: Point) => ({ left: `${point.x / WIDTH * 100}%`, top: `${point.y / HEIGHT * 100}%` });
const gateStyle = (x: number, y: number, height: number) =>
  ({ left: `${x / WIDTH * 100}%`, top: `${y / HEIGHT * 100}%`, height: `${height / HEIGHT * 100}%` });

function coordinates(event: PointerEvent, board: HTMLElement): Point {
  const box = board.getBoundingClientRect();
  return { x: (event.clientX - box.left) * WIDTH / box.width, y: (event.clientY - box.top) * HEIGHT / box.height };
}

function arrowMove(event: KeyboardEvent, point: Point) {
  const offsets: Record<string, Point> = {
    ArrowLeft: { x: -8, y: 0 },
    ArrowRight: { x: 8, y: 0 },
    ArrowUp: { x: 0, y: -8 },
    ArrowDown: { x: 0, y: 8 },
  };
  const offset = offsets[event.key];
  if (!offset) return null;
  event.preventDefault();
  return { x: point.x + offset.x, y: point.y + offset.y };
}

function gatesAt(elapsed: number, reducedMotion: boolean) {
  return [
    { x: 123, center: 86 + (reducedMotion ? -32 : 35 * Math.sin(elapsed / 1160)) },
    { x: 216, center: 86 + (reducedMotion ? 30 : 36 * Math.sin(elapsed / 1370 + 2)) },
  ];
}

export function Customs({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [item, setItem] = useState(START);
  const [gates, setGates] = useState(() => gatesAt(0, false));
  const [note, setNote] = useState('');
  const [attempts, setAttempts] = useState(0);
  const board = useRef<HTMLDivElement>(null);
  const current = useRef(START);
  const gatePositions = useRef(gates);
  const mode = useRef<'pointer' | 'keyboard' | null>(null);
  const pointer = useRef<number | null>(null);
  const started = useRef(false);
  const cleared = useRef(false);

  function move(next: Point) {
    if (!mode.current || locked || cleared.current) return;
    const point = { x: clamp(next.x, 20, 320), y: clamp(next.y, 15, 155) };
    const origin = current.current;
    const steps = Math.max(1, Math.ceil(distance(origin, point) / 5));
    for (let step = 1; step <= steps; step += 1) {
      const x = origin.x + (point.x - origin.x) * step / steps;
      const y = origin.y + (point.y - origin.y) * step / steps;
      if (gatePositions.current.some(gate => Math.abs(x - gate.x) < 22 && Math.abs(y - gate.center) > 29)) {
        mode.current = null;
        pointer.current = null;
        current.current = START;
        setItem(START);
        setAttempts(value => value + 1);
        setNote('RESTRICTED');
        return;
      }
    }
    current.current = point;
    setItem(point);
    if (Math.abs(point.x - EXIT.x) <= 19 && Math.abs(point.y - EXIT.y) <= 27) {
      mode.current = null;
      pointer.current = null;
      cleared.current = true;
      setNote('CLEARED');
      finish({ message: 'Shipment cleared.' });
    }
  }
  const moveItem = useLatest(move);

  useEffect(() => {
    if (locked) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const start = performance.now();
    let request = 0;
    const scan = (time: number) => {
      const next = gatesAt(time - start, reducedMotion || mode.current === 'keyboard');
      gatePositions.current = next;
      setGates(next);
      if (mode.current === 'pointer') moveItem.current(current.current);
      if (!reducedMotion) request = requestAnimationFrame(scan);
    };
    request = requestAnimationFrame(scan);
    return () => cancelAnimationFrame(request);
  }, [locked, moveItem]);

  function release() {
    if (mode.current !== 'pointer') return;
    mode.current = null;
    pointer.current = null;
    current.current = START;
    setItem(START);
    setNote('Shipment returned to intake.');
  }

  return <>
    <div className="board customs-board" ref={board} aria-label={t('Customs corridor')}>
      <div className="dock customs-dock" style={position(START)} aria-hidden="true">{t('IN')}</div>
      <div className="dock customs-dock exit" style={position(EXIT)} aria-hidden="true">{t('OUT')}</div>
      {gates.map(({ x, center }) => <div key={x} aria-hidden="true">
        <i className="gate" style={gateStyle(x, 0, center - 38)} />
        <i className="gate" style={gateStyle(x, center + 38, HEIGHT - center - 38)} />
      </div>)}
      <button className="cargo" style={position(item)} disabled={locked} aria-label={t('GPU shipment. Use arrow keys to move.')} title={t('Drag the GPU')} onPointerDown={event => {
        if (pointer.current !== null || event.button !== 0) return;
        mode.current = 'pointer';
        pointer.current = event.pointerId;
        event.currentTarget.setPointerCapture(event.pointerId);
        setNote('');
        started.current = true;
      }} onPointerMove={event => {
        if (pointer.current === event.pointerId && board.current) move(coordinates(event, board.current));
      }} onPointerUp={event => {
        if (pointer.current !== event.pointerId) return;
        if (board.current) move(coordinates(event, board.current));
        release();
      }} onPointerCancel={release} onLostPointerCapture={release} onKeyDown={event => {
        const next = arrowMove(event, current.current);
        if (!next) return;
        mode.current = 'keyboard';
        gatePositions.current = gatesAt(0, true);
        setGates(gatePositions.current);
        if (!started.current || note) setNote('');
        started.current = true;
        move(next);
      }}><i /><i /><i /></button>
      {(note === 'RESTRICTED' || note === 'CLEARED') && <div aria-hidden="true" className={`stamp board-stamp ${note === 'CLEARED' ? 'good' : ''}`}>{note && t(note)}</div>}
    </div>
    <p className="hint">{t('Drag the GPU past the red zones. Arrow keys also work.')}</p>
    <div className="challenge-actions">
      <div className="message" role="status">{note && t(note)}</div>
      {attempts >= 2 && <button className="secondary" disabled={locked} onClick={() => finish({ message: 'Shipment impounded.' })}>{t('Declare item')}</button>}
    </div>
  </>;
}

const EGG_SLOTS = [{ x: 61, y: 70 }, { x: 106, y: 83 }, { x: 77, y: 109 }];
const SERVING = { x: 254, y: 89 };
const EGG_DURATION = 15000;
const EGG_SURFACE = 124;
type EggPlacement = { index: number; point: Point };
type Grip = EggPlacement & {
  pointer: number | null;
  offset: Point;
  movedAt: number;
  slipBudget: number;
};

export function Eggs({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [served, setServed] = useState<number[]>([]);
  const [resting, setResting] = useState(EGG_SLOTS);
  const [held, setHeld] = useState<EggPlacement | null>(null);
  const [slipped, setSlipped] = useState<EggPlacement | null>(null);
  const [deadline, setDeadline] = useState<number | null>(null);
  const [note, setNote] = useState('');
  const board = useRef<HTMLDivElement>(null);
  const hold = useRef<Grip | null>(null);
  const done = useRef(false);
  const servedCount = useRef(0);

  function complete(count: number) {
    if (done.current) return;
    done.current = true;
    hold.current = null;
    setHeld(null);
    setDeadline(null);
    finish(count >= 3 ? { flagged: true, message: 'Three eggs. Disturbingly competent.' }
      : { message: t('Dexterity sample: {count}/3 eggs.', { count }) });
  }
  const remaining = useCountdown(deadline, () => complete(servedCount.current));

  function grab(index: number, pointer: number | null, contact = resting[index]) {
    if (hold.current || slipped || locked || done.current) return false;
    const point = resting[index];
    const now = performance.now();
    hold.current = {
      index, point, pointer, movedAt: now,
      offset: { x: point.x - contact.x, y: point.y - contact.y },
      slipBudget: -Math.log1p(-Math.random()),
    };
    setSlipped(null);
    setHeld({ index, point });
    setNote('');
    if (deadline === null) setDeadline(now + EGG_DURATION);
    return true;
  }

  function move(next: Point, pointerMove: boolean) {
    const grip = hold.current;
    if (!grip) return;
    const point = { x: clamp(next.x, 15, 325), y: clamp(next.y, 16, EGG_SURFACE) };
    const travel = distance(grip.point, point);
    if (!travel) return;
    const now = performance.now();
    const speed = travel / Math.max(8, now - grip.movedAt);
    // A longer carry increases the chance of slipping, with extra risk on quick drags.
    const extraRisk = pointerMove ? clamp(speed - 0.52, 0, 3) * 0.0016 : 0;
    grip.slipBudget -= travel * (0.0026 + extraRisk);
    if (grip.slipBudget <= 0) {
      hold.current = null;
      setHeld(null);
      setResting(current => current.map((rest, index) => index === grip.index ? { x: point.x, y: EGG_SURFACE } : rest));
      setSlipped({ index: grip.index, point });
      setNote('Grip slipped. Pick the egg up where it landed.');
      return;
    }
    grip.point = point;
    grip.movedAt = now;
    setHeld({ index: grip.index, point });
  }

  function movePointer(event: PointerEvent<HTMLButtonElement>) {
    const grip = hold.current;
    if (!grip || grip.pointer !== event.pointerId || !board.current) return;
    const pointer = coordinates(event, board.current);
    move({ x: pointer.x + grip.offset.x, y: pointer.y + grip.offset.y }, true);
  }

  function serve(index: number, keyboard = false) {
    const count = servedCount.current + 1;
    servedCount.current = count;
    setServed(current => [...current, index]);
    setNote(t('{count}/3 eggs transferred.', { count }));
    if (count === 3) complete(count);
    else if (keyboard) board.current?.querySelector<HTMLButtonElement>(`button[data-egg]:not([data-egg="${index}"])`)?.focus();
  }

  function drop() {
    const grip = hold.current;
    if (!grip) return;
    hold.current = null;
    setHeld(null);
    if (deadline !== null && performance.now() >= deadline) {
      complete(servedCount.current);
    } else if (distance(grip.point, SERVING) <= 49) {
      serve(grip.index, grip.pointer === null);
    } else {
      setResting(current => current.map((rest, index) => index === grip.index ? grip.point : rest));
      setNote('Egg set down outside the target bowl.');
    }
  }

  function land(index: number) {
    if (slipped?.index !== index) return;
    setSlipped(null);
    if (!done.current && distance(resting[index], SERVING) <= 49) serve(index);
  }

  return <>
    <div className="board egg-board" ref={board} aria-label={t('Two bowls and three eggs')}>
      <div className="bowl" style={position({ x: 82, y: 89 })} aria-hidden="true" />
      <div className="bowl" style={position(SERVING)} aria-hidden="true" />
      <span className="bowl-label mono" style={position({ x: 82, y: 151 })}>{t('BOWL A')}</span>
      <span className="bowl-label mono" style={position({ x: 254, y: 151 })}>{t('BOWL B')}</span>
      {served.map((index, order) => <span className="egg placed-egg" key={index} style={position({ x: 226 + order * 25, y: 86 + (order === 1 ? 16 : -4) })} aria-hidden="true" />)}
      {resting.map((point, index) => served.includes(index) ? null :
        <button key={index} data-egg={index}
          className={`egg ${held?.index === index ? 'held' : ''} ${slipped?.index === index ? 'slipped' : ''}`}
          style={{
            ...position(held?.index === index ? held.point : point),
            ...(slipped?.index === index ? {
              '--slip-y': position(slipped.point).top,
            } : {}),
          } as CSSProperties}
          onAnimationEnd={() => land(index)}
          aria-label={t('Egg {number}. Press space to pick up or drop. Use arrow keys to move.', { number: index + 1 })} disabled={locked}
          onPointerDown={event => {
            if (event.button !== 0 || !board.current || !grab(index, event.pointerId, coordinates(event, board.current))) return;
            event.currentTarget.setPointerCapture(event.pointerId);
          }} onPointerMove={movePointer} onPointerUp={event => {
            if (hold.current?.pointer !== event.pointerId) return;
            movePointer(event);
            drop();
          }} onLostPointerCapture={event => {
            if (hold.current?.pointer === event.pointerId) {
              hold.current = null;
              setHeld(null);
            }
          }} onClick={event => {
            if (event.detail !== 0) return;
            if (hold.current?.index === index) drop();
            else grab(index, null);
          }} onKeyDown={event => {
            const grip = hold.current;
            if (grip?.index !== index) return;
            const next = arrowMove(event, grip.point);
            if (next) move(next, false);
          }} />)}
      {held && <svg className="chopsticks" viewBox={`0 0 ${WIDTH} ${HEIGHT}`} preserveAspectRatio="none" aria-hidden="true">
        <g transform={`translate(${held.point.x},${held.point.y}) rotate(-18)`}>
          <path d="M7 -7 116 -18l1 5L7 -4q-2-1 0-3Z M7 6 116 12v5L7 9q-2-1 0-3Z" />
          <path className="chopstick-grain" d="m20-7 91-9M20 7l91 7" />
        </g>
      </svg>}
    </div>
    {deadline !== null && <Countdown remaining={remaining} duration={EGG_DURATION} />}
    <p className="hint">{t('Drag slowly. Keyboard: Space to grip or drop, arrows to move.')}</p>
    <div className="challenge-actions">
      <div className="message" role="status">{note && t(note)}</div>
      <button className="secondary" disabled={locked || Boolean(slipped)} onClick={() => complete(servedCount.current)}>{t('Submit sample')}</button>
    </div>
  </>;
}
