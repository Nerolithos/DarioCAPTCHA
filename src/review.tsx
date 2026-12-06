import { useEffect, useRef, useState } from 'react';
import { type ChallengeProps } from './game';
import { useText } from './i18n';
import { Countdown, Photo, useCountdown } from './shared';

const files = [
  'export_license_final.pdf',
  'export_license_final_v2.pdf',
  'permission_to_request_permission.pdf',
  'export_license_final_ACTUAL.pdf',
];
const unsigned = 2;

export function Regulatory({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [progress, setProgress] = useState(0);
  const [active, setActive] = useState(3);
  const [positions, setPositions] = useState(() => files.map((_, index) => ({ x: 12 + index * 12, y: 12 + index * 29 })));
  const [note, setNote] = useState('');
  const drag = useRef<{ index: number; id: number; x: number; y: number; left: number; top: number } | null>(null);
  const desktop = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const begin = performance.now();
    const ticker = window.setInterval(() => {
      const percent = Math.min(99, Math.round((performance.now() - begin) / 14));
      setProgress(percent);
      if (percent === 99) window.clearInterval(ticker);
    }, 45);
    return () => window.clearInterval(ticker);
  }, []);
  function stamp() {
    if (active !== unsigned) {
      setNote('This application already has an approval.');
      return;
    }
    setProgress(100);
    finish({ message: 'Permission to request permission granted.' });
  }
  return <>
    <div className="review-progress">
      <div className="meter" role="progressbar" aria-label={t('Application review')} aria-valuenow={progress}><i style={{ width: `${progress}%` }} /></div>
      <span className="mono">{progress}%</span>
    </div>
    <p className="hint">{t(progress >= 99 ? 'Awaiting approval of approval.' : 'Retrieving documents…')}</p>
    <div className="paper-desktop" ref={desktop}>
      {files.map((file, index) => <section className="window" key={file} style={{ left: positions[index].x, top: positions[index].y, zIndex: active === index ? 5 : index + 1 }}>
        <button className="window-bar mono" aria-pressed={active === index} disabled={locked} onFocus={() => setActive(index)}
          onClick={() => setActive(index)} onPointerDown={event => {
            if (event.button !== 0 || drag.current) return;
            setActive(index);
            drag.current = { index, id: event.pointerId, x: event.clientX, y: event.clientY, left: positions[index].x, top: positions[index].y };
            event.currentTarget.setPointerCapture(event.pointerId);
          }} onPointerMove={event => {
            const origin = drag.current;
            if (!origin || origin.id !== event.pointerId || !desktop.current) return;
            const width = event.currentTarget.offsetWidth;
            setPositions(current => current.map((point, i) => i === origin.index ? {
              x: Math.max(0, Math.min(desktop.current!.clientWidth - width - 2, origin.left + event.clientX - origin.x)),
              y: Math.max(0, Math.min(128, origin.top + event.clientY - origin.y)),
            } : point));
          }} onLostPointerCapture={() => { drag.current = null; }}>
          <span aria-hidden="true">▤</span>{file}
        </button>
        <div className="page">
          <i /><i /><i />
          <span className={`stamp ${index === unsigned && !locked ? 'pending' : 'good'}`}>{t(index === unsigned && !locked ? 'UNSIGNED' : 'APPROVED')}</span>
        </div>
      </section>)}
    </div>
    <div className="file-tabs" aria-label={t('Select document')}>
      {files.map((file, index) => <button key={file} type="button" title={file} aria-label={t('Document {number}: {file}', { number: index + 1, file })} aria-pressed={active === index} disabled={locked} onClick={() => { setActive(index); setNote(''); }}>{String(index + 1).padStart(2, '0')}</button>)}
    </div>
    <div className="challenge-actions">
      <div className="message" role="status">{note && t(note)}</div>
      <button className="primary" disabled={locked || progress < 99} onClick={stamp}>{t('Apply stamp')}</button>
    </div>
  </>;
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
