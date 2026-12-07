import { useRef, useState, type MouseEvent, type PointerEvent } from 'react';
import { type ChallengeProps } from './game';
import { useText } from './i18n';
import { Countdown, Photo, useCountdown } from './shared';

const questions = [
  ['1 + 2 =', '3'],
  ['6 × 7 =', '52'],
  ['Is 5 a prime number? Why?', "Yes but I'm not sure, maybe it can't be divided?"],
  ["What is 'MoE'?", "I don't know"],
] as const;
const marks = { circle: ['○', 'Red circle'], cross: ['×', 'Red cross'], check: ['✓', 'Red check'], partial: ['⍻', 'Half-correct mark'] } as const;
type Mark = keyof typeof marks;
type PaperDrag = { id: number; mark: Mark; from?: number; start: { x: number; y: number }; moving: boolean };

export function TestPaper({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [grades, setGrades] = useState<(Mark | null)[]>(() => questions.map(() => null));
  const [selected, setSelected] = useState<Mark | null>(null);
  const [partialUsed, setPartialUsed] = useState(false);
  const [marker, setMarker] = useState<{ mark: Mark; x: number; y: number } | null>(null);
  const drag = useRef<PaperDrag | null>(null);
  const suppressClick = useRef(false);
  const graded = grades.filter(Boolean).length;

  function stamp(index: number, mark: Mark, from?: number) {
    if (locked) return;
    setGrades(current => current.map((grade, question) => question === index ? mark : question === from ? null : grade));
    if (mark === 'partial') setPartialUsed(true);
  }

  function submit() {
    if (locked || grades.some(mark => mark === null)) return;
    const likelihood = partialUsed ? 1 : grades.includes('circle') ? 0 : 0.5;
    finish({
      likelihood,
      message: likelihood === 1 ? 'Half-correct mark recorded.' : likelihood === 0.5 ? 'No circles detected. 50% for this check.' : 'Marking recorded.',
    });
  }

  function begin(event: PointerEvent<HTMLButtonElement>, mark: Mark | null, from?: number) {
    if (locked || event.button !== 0 || drag.current) return;
    suppressClick.current = false;
    if (!mark) return;
    drag.current = { id: event.pointerId, mark, from, start: { x: event.clientX, y: event.clientY }, moving: false };
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function follow(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (active?.id !== event.pointerId) return;
    if (Math.hypot(event.clientX - active.start.x, event.clientY - active.start.y) > 4) active.moving = true;
    if (active.moving) setMarker({ mark: active.mark, x: event.clientX, y: event.clientY });
  }

  function release(event: PointerEvent<HTMLButtonElement>) {
    const active = drag.current;
    if (active?.id !== event.pointerId) return;
    drag.current = null;
    setMarker(null);
    if (!active.moving) return;
    suppressClick.current = true;
    const slot = document.elementFromPoint(event.clientX, event.clientY)?.closest<HTMLElement>('[data-paper-question]');
    if (slot) stamp(Number(slot.dataset.paperQuestion), active.mark, active.from);
  }

  function click(event: MouseEvent<HTMLButtonElement>, action: () => void) {
    if (suppressClick.current && event.detail) {
      suppressClick.current = false;
      return;
    }
    suppressClick.current = false;
    action();
  }

  const cancel = () => { drag.current = null; setMarker(null); };
  return <div className="test-paper-game">
    <div className="mark-tools" role="group" aria-label={t('Red grading marks')}>
      {(Object.keys(marks) as Mark[]).map(mark => <button key={mark} type="button" disabled={locked}
        className="paper-mark" aria-label={t(marks[mark][1])} aria-pressed={selected === mark}
        onPointerDown={event => begin(event, mark)} onPointerMove={follow} onPointerUp={release} onLostPointerCapture={cancel}
        onClick={event => click(event, () => setSelected(mark))}>{marks[mark][0]}</button>)}
    </div>
    <p className="hint">{t('Drag a mark onto each answer, or select a mark and click a question.')}</p>
    <ol className="test-paper">
      {questions.map(([question, answer], index) => {
        const grade = grades[index];
        return <li key={question} data-paper-question={index}>
          <button type="button" className="paper-answer" disabled={locked}
            aria-label={`${t('Question {number}: {mark}', { number: index + 1, mark: grade ? t(marks[grade][1]) : t('unmarked') })}. ${t(question)} ${t(answer)}`}
            onPointerDown={event => begin(event, grade, index)} onPointerMove={follow} onPointerUp={release} onLostPointerCapture={cancel}
            onClick={event => click(event, () => { if (selected) stamp(index, selected); })}>
            <span className="paper-index mono" aria-hidden="true">{index + 1}.</span>
            <span className="paper-copy"><strong>{t(question)}</strong><span>{t(answer)}</span></span>
            <span className={`paper-slot ${grade ? 'marked' : ''}`} aria-hidden="true">{grade && marks[grade][0]}</span>
          </button>
        </li>;
      })}
    </ol>
    {marker && <span className="floating-mark" aria-hidden="true" style={{ left: marker.x, top: marker.y }}>{marks[marker.mark][0]}</span>}
    {partialUsed && <p className="paper-verdict" role="status">{t('Half-correct mark detected. This check is a match.')}</p>}
    <div className="challenge-actions">
      <span className="message" aria-live="polite">{t('{count}/4 marked', { count: graded })}</span>
      <button className="primary" type="button" disabled={locked || graded !== questions.length} onClick={submit}>{t('Submit marks')}</button>
    </div>
  </div>;
}

const REVIEW_TIME = 10000;
export function Executive({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [round, setRound] = useState(0);
  const [deadline, setDeadline] = useState<number | null>(null);
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const done = useRef(false);

  function resolve(approved: boolean) {
    if (locked || done.current) return;
    done.current = true;
    setDeadline(null);
    finish(approved
      ? { message: 'Executive signature on file.' }
      : { message: 'Executive review note filed.' });
  }
  const remaining = useCountdown(deadline, () => resolve(false));
  return <>
    <div className="executive-photo">
      <Photo file="dario-approval.webp" alt={t('Dario Amodei at TechCrunch Disrupt')} fallback={t('Executive portrait')} />
      <span className="mono">{t('D. AMODEI / AUTHORIZING OFFICER')}</span>
    </div>
    {deadline !== null && <Countdown remaining={remaining} duration={REVIEW_TIME} />}
    <div className="executive-arena">
      <button className={`primary approve spot-${round}`} disabled={locked}
        onPointerEnter={event => {
          if (event.pointerType !== 'mouse' || reducedMotion || round >= 2 || event.currentTarget === document.activeElement) return;
          setRound(round + 1);
          if (deadline === null) setDeadline(performance.now() + REVIEW_TIME);
        }}
        onClick={() => resolve(deadline === null || performance.now() < deadline)}>{t('Approve')}</button>
      <button className="plain review-request" disabled={locked} onClick={() => resolve(false)}>{t('Request further review')}</button>
    </div>
  </>;
}
