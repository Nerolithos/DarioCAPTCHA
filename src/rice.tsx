import { useRef, useState, type PointerEvent } from 'react';
import type { ChallengeProps } from './game';
import { useText } from './i18n';
import { KitchenScene, Spoon, kitchenHeight, kitchenWidth } from './rice-scene';

type Vessel = 'cooker' | 'bowl';
type Point = { x: number; y: number };
type Meal = { portion: number; scoop: Vessel | null };
const weights = [0, 1, 0.8, 0.2, 0] as const;
const spoonRest = { x: 199, y: 207 };

function vesselAt({ x, y }: Point): Vessel | null {
  if (x >= 46 && x <= 184 && y >= 102 && y <= 166) return 'cooker';
  if (x >= 236 && x <= 355 && y >= 119 && y <= 197) return 'bowl';
  return null;
}

export function Rice({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [meal, setMeal] = useState<Meal>({ portion: 0, scoop: null });
  const [spoon, setSpoon] = useState(spoonRest);
  const [hover, setHover] = useState<Vessel | null>(null);
  const [note, setNote] = useState('');
  const current = useRef(meal);
  const board = useRef<HTMLDivElement>(null);
  const drag = useRef<{ id: number; start: Point; origin: Point; moving: boolean; collected: Vessel | null } | null>(null);

  function update(next: Meal) {
    current.current = next;
    setMeal(next);
  }

  function useVessel(vessel: Vessel) {
    if (locked) return false;
    const { portion, scoop } = current.current;
    if (scoop === null) {
      if (vessel === 'bowl' && portion === 0) {
        setNote('The bowl is empty.');
        return false;
      }
      update({ portion: portion - Number(vessel === 'bowl'), scoop: vessel });
      setNote('One scoop on the paddle.');
      return true;
    }
    if (vessel === 'bowl' && portion === 4) {
      setNote('The bowl is full.');
      return false;
    }
    update({ portion: portion + Number(vessel === 'bowl'), scoop: null });
    setNote(vessel === 'bowl' ? 'Rice added to the bowl.' : 'Rice returned to the cooker.');
    return true;
  }

  function position(event: PointerEvent<HTMLButtonElement>, start: Point, origin: Point): Point {
    const box = board.current!.getBoundingClientRect();
    return {
      x: Math.max(35, Math.min(365, origin.x + (event.clientX - start.x) * kitchenWidth / box.width)),
      y: Math.max(16, Math.min(227, origin.y + (event.clientY - start.y) * kitchenHeight / box.height)),
    };
  }

  function follow(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId || !board.current) return;
    if (Math.hypot(event.clientX - gesture.start.x, event.clientY - gesture.start.y) > 4) gesture.moving = true;
    if (!gesture.moving) return;
    const next = position(event, gesture.start, gesture.origin);
    const vessel = vesselAt(next);
    setSpoon(next);
    setHover(vessel);
    if (vessel && !current.current.scoop && (vessel === 'cooker' || current.current.portion > 0) && useVessel(vessel)) {
      gesture.collected = vessel;
    }
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const gesture = drag.current;
    if (gesture?.id !== event.pointerId || !board.current) return;
    drag.current = null;
    setHover(null);
    if (!gesture.moving) return;
    const vessel = vesselAt(position(event, gesture.start, gesture.origin));
    if (vessel && vessel !== gesture.collected) useVessel(vessel);
    setSpoon(spoonRest);
  }

  function submit() {
    const { portion } = current.current;
    if (locked || !portion) return;
    const likelihood = weights[portion];
    finish({ likelihood, message: t('Serving recorded. {percent}% for this check.', { percent: likelihood * 100 }) });
  }

  return <div className="rice-game">
    <div className="rice-board" ref={board} data-portion={meal.portion}>
      <KitchenScene portion={meal.portion} />
      <button type="button" className={`rice-vessel rice-cooker ${hover === 'cooker' ? 'targeted' : ''}`}
        aria-label={t('Rice cooker')} disabled={locked} onClick={() => useVessel('cooker')} />
      <button type="button" className={`rice-vessel rice-bowl ${hover === 'bowl' ? 'targeted' : ''}`}
        aria-label={t('Rice bowl')} disabled={locked} onClick={() => useVessel('bowl')} />
      <button type="button" className="rice-spoon" disabled={locked} tabIndex={-1}
        style={{ left: `${spoon.x / kitchenWidth * 100}%`, top: `${spoon.y / kitchenHeight * 100}%` }}
        aria-label={t(meal.scoop === null ? 'Empty rice paddle' : 'Loaded rice paddle')}
        onPointerDown={event => {
          if (event.button !== 0 || drag.current) return;
          drag.current = { id: event.pointerId, start: { x: event.clientX, y: event.clientY }, origin: spoon, moving: false, collected: null };
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerMove={follow} onPointerUp={release}
        onLostPointerCapture={() => { drag.current = null; setHover(null); setSpoon(spoonRest); }}>
        <Spoon loaded={meal.scoop !== null} />
      </button>
    </div>
    <p className="hint">{t('Use the paddle, or select the cooker and bowl in turn.')}</p>
    <div className="challenge-actions">
      <span className="rice-amount mono" aria-live="polite">{t('{count}/4 scoops', { count: meal.portion })}</span>
      <button type="button" className="primary" disabled={locked || meal.portion === 0} onClick={submit}>{t('Serve dinner')}</button>
    </div>
    <p className="rice-note" role="status">{note && t(note)}</p>
  </div>;
}
