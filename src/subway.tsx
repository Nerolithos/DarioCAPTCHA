import { useEffect, useRef, useState, type PointerEvent } from 'react';
import type { ChallengeProps } from './game';
import { useText } from './i18n';
import { useLatest } from './shared';
import { GateScene, TicketHand, TrainScene, viewHeight, viewWidth } from './subway-scene';

type Reader = 'insert' | 'tap';
type Trip =
  | { phase: 'entry' }
  | { phase: 'boarding' | 'pickup' | 'ride'; entry: Reader }
  | { phase: 'exit'; entry: Reader }
  | { phase: 'cleared'; reader: Reader; flagged: boolean };

const inHand = { x: 336, y: 232 };
const returned = { x: 176, y: 135 };
const readers = { tap: { x: 117, y: 134 }, insert: { x: 141, y: 185 } };
type Point = typeof inHand;
const pin = ({ x, y }: Point) => ({ left: `${x / viewWidth * 100}%`, top: `${y / viewHeight * 100}%` });

export function Subway({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [trip, setTrip] = useState<Trip>({ phase: 'entry' });
  const [placement, setPlacement] = useState<{ point: Point; target?: Reader } | null>(null);
  const [note, setNote] = useState('');
  const panel = useRef<HTMLDivElement>(null);
  const card = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; start: Point; moving: boolean } | null>(null);
  const finishTrip = useLatest(finish);

  useEffect(() => {
    if (trip.phase !== 'boarding' && trip.phase !== 'ride' && trip.phase !== 'cleared') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const duration = trip.phase === 'ride' ? (reduced ? 480 : 2200) : (reduced ? 130 : 560);
    const timer = window.setTimeout(() => {
      if (trip.phase === 'boarding') {
        setTrip({ phase: trip.entry === 'insert' ? 'pickup' : 'ride', entry: trip.entry });
      } else if (trip.phase === 'ride') {
        setTrip({ phase: 'exit', entry: trip.entry });
      } else if (trip.phase === 'cleared') {
        finishTrip.current({
          flagged: trip.flagged,
          message: trip.flagged ? 'Exit insertion recorded.' : 'Journey completed.',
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
  const usedReader = trip.phase === 'cleared' ? trip.reader : trip.phase === 'boarding' ? trip.entry : null;
  const cardPoint = placement?.point ?? (pickup ? returned : usedReader ? readers[usedReader] : inHand);

  function useReader(reader: Reader) {
    if (!ready) return;
    if (trip.phase === 'entry') {
      setNote('');
      setTrip({ phase: 'boarding', entry: reader });
    } else if (trip.phase === 'exit') {
      if (trip.entry === 'insert' && reader === 'tap') {
        setNote('Tap rejected. Insert your ticket to exit.');
        return;
      }
      setNote('');
      setTrip({ phase: 'cleared', reader, flagged: trip.entry === 'tap' && reader === 'insert' });
    }
  }

  function locate(event: PointerEvent<HTMLButtonElement>, origin: Point) {
    const scene = panel.current!;
    const frame = scene.getBoundingClientRect();
    const dx = event.clientX - origin.x;
    const dy = event.clientY - origin.y;
    const point = {
      x: Math.max(25, Math.min(viewWidth - 25, inHand.x + dx * viewWidth / scene.clientWidth)),
      y: Math.max(15, Math.min(viewHeight - 15, inHand.y + dy * viewHeight / scene.clientHeight)),
    };
    const x = frame.left + scene.clientLeft + point.x / viewWidth * scene.clientWidth;
    const y = frame.top + scene.clientTop + point.y / viewHeight * scene.clientHeight;
    const target = (['tap', 'insert'] as const).find(reader => {
      const rect = scene.querySelector(`[data-reader="${reader}"]`)?.getBoundingClientRect();
      return rect && x >= rect.left && x <= rect.right && y >= rect.top && y <= rect.bottom;
    });
    return { point, target };
  }

  function follow(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId || !panel.current) return;
    if (Math.hypot(event.clientX - gesture.start.x, event.clientY - gesture.start.y) > 4) gesture.moving = true;
    if (gesture.moving) setPlacement(locate(event, gesture.start));
  }

  function drop(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId) return;
    drag.current = null;
    setPlacement(null);
    if (!gesture.moving || !panel.current) return;
    const { target } = locate(event, gesture.start);
    if (target) useReader(target);
  }

  const phase = ride ? 'On the train' : trip.phase === 'exit' || cleared ? 'Exit gate' : 'Entry gate';
  const status = note || (pickup ? 'Take your ticket.' :
    ride ? 'Next stop: the exit gate.' : boarding || cleared ? 'Gate open.' : 'Drag the ticket or select a reader.');

  return <div className="subway-game" data-trip-phase={trip.phase}>
    <div className="subway-panel" ref={panel}>
      <span className="subway-label mono"><i aria-hidden="true" />{t(phase)}</span>
      {ride ? <TrainScene /> : <GateScene open={gateOpen} exit={trip.phase === 'exit' || cleared} />}
      {!ride && <>
        <button className={`subway-reader ${placement?.target === 'tap' ? 'targeted' : ''}`} data-reader="tap" style={pin(readers.tap)} type="button" disabled={!ready}
          aria-label={t('Tap ticket')} onClick={() => useReader('tap')}>
          <svg width="16" height="15" viewBox="0 0 16 15" fill="none" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" aria-hidden="true"><path d="M4 5.5a3.8 3.8 0 0 1 0 4m3-6a7.2 7.2 0 0 1 0 8m3-10a10.6 10.6 0 0 1 0 12" /></svg>
          <span>{t('TAP')}</span>
        </button>
        <button className={`subway-reader ${placement?.target === 'insert' ? 'targeted' : ''}`} data-reader="insert" style={pin(readers.insert)} type="button" disabled={!ready}
          aria-label={t('Insert ticket')} onClick={() => useReader('insert')}>
          <i className="metro-slot" aria-hidden="true" /><span>{t('INSERT')}</span>
        </button>
        <button className={`subway-ticket ${placement ? 'dragging' : ''} ${pickup ? 'returned' : ''} ${usedReader === 'insert' ? 'retained' : ''}`}
          ref={card} style={pin(cardPoint)} type="button" tabIndex={pickup ? 0 : -1} disabled={!ready && !pickup}
          aria-label={t(pickup ? 'Take returned ticket' : 'Single-journey ticket')}
          onClick={() => { if (pickup) { setTrip({ phase: 'ride', entry: trip.entry }); } }}
          onPointerDown={event => {
            if (!ready || event.button !== 0 || drag.current) return;
            drag.current = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, moving: false };
            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={follow} onPointerUp={drop} onLostPointerCapture={() => { drag.current = null; setPlacement(null); }}>
          {ready && <TicketHand />}
          <span className="metro-fare-card" aria-hidden="true"><b>M</b><span>{t('Single ride')}</span><i /></span>
        </button>
      </>}
    </div>
    <div className={`subway-status ${note ? 'rejected' : gateOpen ? 'open' : ''}`} role="status"><i aria-hidden="true" />{t(status)}</div>
  </div>;
}
