import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { ChallengeProps } from './game';
import { useText } from './i18n';
import { useLatest } from './shared';

type Reader = 'insert' | 'tap';
type Trip =
  | { phase: 'entry' }
  | { phase: 'boarding' | 'pickup' | 'ride'; entry: Reader }
  | { phase: 'exit'; entry: Reader; rejectedTap: boolean }
  | { phase: 'cleared'; entry: Reader; flagged: boolean };

const viewWidth = 360;
const viewHeight = 224;
const inHand = { x: 63, y: 188 };
const returned = { x: 250, y: 101 };
const readers = { tap: { x: 177, y: 88 }, insert: { x: 151, y: 135 } };
type Point = typeof inHand;
const pin = ({ x, y }: Point) => ({ left: `${x / viewWidth * 100}%`, top: `${y / viewHeight * 100}%` });

function GateDrawing({ open }: { open: boolean }) {
  return <svg className="subway-ink" viewBox="0 0 360 224" aria-hidden="true">
    <path d="M12 203H348 M15 45H345 M18 52H342 M289 78v87m9-91v91M289 164l16 8m-7-7 16-7" className="subway-fine" />
    <path d="M36 128c-1-12 7-21 18-21 12 0 21 10 20 22-1 12-8 18-19 18s-18-7-19-19Zm19 19v27m0-22-17 17m17-15 24 9m-24 10-12 27m12-27 11 27" />
    <path d="M125 105l64-35 61 30-71 36-54-31z M125 105v59l54 28v-56m0 56 71-36v-56" className="subway-machine" />
    <path d="m135 156 34 18m21 5 47-24m-47 19 36-19m11-43v37" className="subway-fine" />
    <path d="m164 96 14 7 22-12-13-7-23 12zm3-13c1-5 4-9 8-11m-15 11c2-8 6-13 13-17" className="subway-fine" />
    <path d="m136 125 29 15v8l-29-16z M229 104l12-6" />
    <circle cx="241" cy="118" r="3" />
    <path d={open ? 'M246 118l22 23m-22-16 22 23' : 'M246 118l57-23m-57 30 57-23'} className="subway-arm" />
  </svg>;
}

function TrainDrawing() {
  return <svg className="subway-ink" viewBox="0 0 360 224" aria-hidden="true">
    <path d="M79 37h202" />
    <circle cx="79" cy="37" r="5" className="subway-machine" /><circle cx="180" cy="37" r="5" className="subway-machine" /><circle cx="281" cy="37" r="5" className="subway-machine" />
    <circle cx="79" cy="37" r="3" className="subway-route-dot" />
    <g className="subway-motion-lines subway-fine"><path d="M-120 69H470M-78 77H398M16 103h34m-22 12h14m260-12h32m-23 12h18M-130 204H480M-160 213H480" /></g>
    <g className="subway-train">
      <path d="M63 165v-49c0-14 13-30 27-30h177c17 0 31 16 31 31v49l-14 15H76Z" className="subway-machine" />
      <path d="M66 159h229M67 168h228m-211 13v7h30v-7m132 0v7h30v-7M158 181v-80h47v80m-23-80v80" />
      <path d="M83 103h62v37H83z m79 3h15v30h-15z m25 0h14v30h-14z m28-3h64v37h-64z" className="subway-fine" />
      <path d="M104 138v-9a10 10 0 1 1 20 0v9 m-13-19 9 2m110 14 19-20m5 17 12-13" className="subway-fine" />
    </g>
  </svg>;
}

export function Subway({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [trip, setTrip] = useState<Trip>({ phase: 'entry' });
  const [dragPoint, setDragPoint] = useState<Point | null>(null);
  const [note, setNote] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; start: Point; moving: boolean } | null>(null);
  const finishTrip = useLatest(finish);

  useEffect(() => {
    if (trip.phase !== 'boarding' && trip.phase !== 'ride' && trip.phase !== 'cleared') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = trip.phase === 'ride' ? (reduced ? 480 : 2050) : (reduced ? 130 : 560);
    const timer = window.setTimeout(() => {
      if (trip.phase === 'boarding') {
        setTrip({ phase: trip.entry === 'insert' ? 'pickup' : 'ride', entry: trip.entry });
      } else if (trip.phase === 'ride') {
        setTrip({ phase: 'exit', entry: trip.entry, rejectedTap: false });
      } else if (trip.phase === 'cleared') {
        finishTrip.current({
          flagged: trip.flagged,
          message: trip.flagged ? 'Exit tap attempt recorded.' : 'Journey completed.',
        });
      }
    }, duration);
    return () => window.clearTimeout(timer);
  }, [trip, finishTrip]);

  useEffect(() => {
    if (trip.phase === 'pickup') card.current?.focus({ preventScroll: true });
    if (trip.phase === 'exit') panel.current?.querySelector<HTMLButtonElement>('[data-reader="tap"]')?.focus({ preventScroll: true });
  }, [trip.phase]);

  const ready = !locked && (trip.phase === 'entry' || trip.phase === 'exit');
  const boarding = trip.phase === 'boarding';
  const pickup = trip.phase === 'pickup';
  const ride = trip.phase === 'ride';
  const cleared = trip.phase === 'cleared';
  const gateOpen = boarding || pickup || cleared;
  const cardPoint = dragPoint ?? (pickup ? returned : ready ? inHand :
    (trip.phase === 'boarding' || trip.phase === 'cleared') ? readers[trip.entry] : inHand);

  function useReader(reader: Reader) {
    if (!ready) return;
    if (trip.phase === 'entry') {
      setNote('');
      setTrip({ phase: 'boarding', entry: reader });
    } else if (trip.phase === 'exit') {
      if (reader === trip.entry) {
        setNote('');
        setTrip({ phase: 'cleared', entry: trip.entry, flagged: trip.rejectedTap });
      } else if (trip.entry === 'insert') {
        setTrip({ ...trip, rejectedTap: true });
        setNote('Tap rejected. Insert your ticket to exit.');
      } else {
        setNote('Insert rejected. Tap your ticket to exit.');
      }
    }
  }

  function follow(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId || !panel.current) return;
    const frame = panel.current.getBoundingClientRect();
    const dx = event.clientX - gesture.start.x;
    const dy = event.clientY - gesture.start.y;
    if (Math.hypot(dx, dy) > 4) gesture.moving = true;
    if (gesture.moving) {
      setDragPoint({
        x: Math.max(18, Math.min(viewWidth - 18, inHand.x + dx * viewWidth / frame.width)),
        y: Math.max(12, Math.min(viewHeight - 12, inHand.y + dy * viewHeight / frame.height)),
      });
    }
  }

  function drop(event: PointerEvent<HTMLButtonElement>) {
    if (drag.current?.id !== event.pointerId) return;
    const moved = drag.current.moving;
    const origin = drag.current.start;
    drag.current = null;
    setDragPoint(null);
    if (!moved || !panel.current) return;
    const frame = panel.current.getBoundingClientRect();
    const ticketX = frame.left + inHand.x * frame.width / viewWidth + event.clientX - origin.x;
    const ticketY = frame.top + inHand.y * frame.height / viewHeight + event.clientY - origin.y;
    for (const reader of ['tap', 'insert'] as const) {
      const target = panel.current.querySelector(`[data-reader="${reader}"]`)?.getBoundingClientRect();
      if (target && ticketX >= target.left && ticketX <= target.right && ticketY >= target.top && ticketY <= target.bottom) {
        useReader(reader);
        return;
      }
    }
  }

  const phase = ride ? 'On the train' : trip.phase === 'exit' || cleared ? 'Exit gate' : 'Entry gate';
  const status = note || (pickup ? 'Take your ticket.' :
    ride ? 'Next stop: the exit gate.' : boarding || cleared ? 'Gate open.' : 'Drag the ticket or select a reader.');

  return <div className="subway-game" data-trip-phase={trip.phase}>
    <div className="subway-panel" ref={panel}>
      <span className="subway-label mono">{t(phase)}</span>
      {ride ? <TrainDrawing /> : <GateDrawing open={gateOpen} />}
      {!ride && <>
        <button className="subway-reader" data-reader="tap" style={pin(readers.tap)} type="button" disabled={!ready}
          aria-label={t('Tap ticket')} onClick={() => useReader('tap')}>{t('TAP')}</button>
        <button className="subway-reader" data-reader="insert" style={pin(readers.insert)} type="button" disabled={!ready}
          aria-label={t('Insert ticket')} onClick={() => useReader('insert')}>{t('INSERT')}</button>
        <button className={`subway-ticket ${dragPoint ? 'dragging' : ''} ${pickup ? 'returned' : ''} ${cleared && trip.entry === 'insert' ? 'retained' : ''}`}
          ref={card} style={pin(cardPoint)} type="button" tabIndex={pickup ? 0 : -1} disabled={!ready && !pickup}
          aria-label={t(pickup ? 'Take returned ticket' : 'Single-journey ticket')}
          onClick={() => { if (pickup) { setTrip({ phase: 'ride', entry: trip.entry }); } }}
          onPointerDown={event => {
            if (!ready || event.button !== 0 || drag.current) return;
            drag.current = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, moving: false };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={follow} onPointerUp={drop} onLostPointerCapture={() => { drag.current = null; setDragPoint(null); }}>
          <span aria-hidden="true">M</span><i aria-hidden="true" />
        </button>
      </>}
    </div>
    <p className="hint subway-status" role="status">{t(status)}</p>
  </div>;
}
