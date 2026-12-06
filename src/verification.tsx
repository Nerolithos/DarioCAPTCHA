import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';
import { classifyReply, isGreeting, type ChallengeProps } from './game';
import { useText } from './i18n';
import { Countdown, Photo, useCountdown } from './shared';

const tileNames = [
  ['gpu', 'Graphics card', 'GPU'],
  ['potato', 'Potatoes', 'POTATO'],
  ['server', 'Server rack', 'SERVER'],
  ['calculator', 'Calculator', 'CALC'],
  ['toaster', 'Toaster', 'TOASTER'],
  ['mouse', 'Computer mouse', 'MOUSE'],
  ['mug', 'Coffee mug', 'MUG'],
  ['gpu2', 'Second graphics card', 'GPU'],
  ['duck', 'Rubber duck', 'DUCK'],
] as const;
const strategic = [0, 2, 7];

export function Assets({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [selected, setSelected] = useState<number[]>([]);
  const [replaced, setReplaced] = useState<number | null>(null);
  const [errors, setErrors] = useState(0);
  const [note, setNote] = useState('');
  function select(index: number) {
    if (replaced === null && (index === 0 || index === 7)) {
      setReplaced(index);
      setNote('Export license required. Tile replaced.');
      return;
    }
    setSelected(current => current.includes(index) ? current.filter(i => i !== index) : [...current, index]);
    setNote('');
  }
  function verify() {
    if (strategic.every(index => selected.includes(index)) && selected.length === strategic.length) {
      finish({ message: 'Strategic assets accounted for.' });
      return;
    }
    setErrors(errors + 1);
    setNote('Selection incomplete. Look for graphics cards and server racks.');
  }
  return <>
    <div className="image-grid" aria-label={t('Strategic assets')}>
      {tileNames.map(([file, name, fallback], index) =>
        <button key={file} type="button" className="tile" aria-label={t(name)} aria-pressed={selected.includes(index)} disabled={locked} onClick={() => select(index)}>
          <Photo file={`${replaced === index ? 'gpu3' : file}.jpg`} alt="" fallback={fallback} draggable={false} />
          {selected.includes(index) && <span className="tile-check" aria-hidden="true">✓</span>}
        </button>
      )}
    </div>
    <div className="challenge-actions">
      <div className="message" role="status">{note && t(note)}</div>
      <button className="primary" disabled={locked || !selected.length} onClick={verify}>{t('Verify')}</button>
      {errors >= 2 && <button className="plain" disabled={locked} onClick={() => finish({ message: 'Selection recorded.' })}>{t('Continue')}</button>}
    </div>
  </>;
}

function CaptchaArt({ word }: { word: string }) {
  const t = useText();
  const angles = [-10, 10, -8, 6, -9, 11, -12, 6, -6, 9];
  return <svg className="captcha-art" viewBox="0 0 342 96" role="img" aria-label={t('Verification digits: {digits}', { digits: word.split('').join(' ') })}>
    <defs><pattern id="noise" width="13" height="11" patternUnits="userSpaceOnUse"><path d="M2 9h1m5-6h1m2 5h1" stroke="#809690" opacity=".6" /></pattern></defs>
    <rect width="342" height="96" fill="#e7e9dd" />
    <rect width="342" height="96" fill="url(#noise)" />
    <path d="M0 18 Q89 70 166 32 T342 38 M0 69Q61 25 167 61T342 55" fill="none" stroke="#8b9f96" />
    {[...word].map((letter, index) => {
      const x = (342 - word.length * 29) / 2 + 14 + index * 29;
      const y = 64 + angles[index] / 2;
      return <text key={index} x={x} y={y} transform={`rotate(${angles[index]} ${x} ${y})`} textAnchor="middle">{letter}</text>;
    })}
    <path d="M6 56Q68 73 142 46T334 45" fill="none" stroke="#364d45" strokeWidth="1.5" />
  </svg>;
}

export function Code({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [answer, setAnswer] = useState('');
  const [note, setNote] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const word = '1989';
  function submit(event: FormEvent) {
    event.preventDefault();
    if (locked) return;
    if (answer.trim().normalize('NFKC') !== word) {
      setNote('Characters do not match.');
      input.current?.select();
      return;
    }
    finish({ message: 'Correct. Additional verification required.' });
  }
  return <form onSubmit={submit}>
    <CaptchaArt word={word} />
    <label className="field-label" htmlFor="captcha-code">{t('Verification code')}</label>
    <div className="inline-form">
      <input id="captcha-code" ref={input} value={answer} onChange={event => setAnswer(event.target.value)} disabled={locked} spellCheck={false} autoComplete="off" inputMode="numeric" maxLength={24} />
      <button className="primary" disabled={locked || !answer.trim()}>{t('Verify')}</button>
    </div>
    <div className="message" role="status">{note && t(note)}</div>
  </form>;
}

export function TimedQuestion({ kind, finish, locked, onStart }: ChallengeProps & { kind: 'bro' | 'math'; onStart?: () => void }) {
  const t = useText();
  const math = kind === 'math';
  const duration = math ? 3000 : 5000;
  const [deadline, setDeadline] = useState<number | null>(null);
  const [answer, setAnswer] = useState('');
  const field = useRef<HTMLInputElement>(null);
  const done = useRef(false);

  function record(expired: boolean, value: string) {
    if (done.current || locked) return;
    done.current = true;
    setDeadline(null);
    const correct = !expired && (math ? value.trim().normalize('NFKC') === '56' : isGreeting(value));
    const result = math
      ? correct ? { flagged: true, message: 'Correct. Suspiciously efficient.' }
        : { message: 'Numerical ability remains inconclusive.' }
      : correct ? { message: 'Informal greeting accepted.' }
        : { flagged: true, message: 'Local slang proficiency: unverified.' };
    finish(result);
  }

  const remaining = useCountdown(deadline, () => record(true, ''));
  const active = deadline !== null;
  function start() {
    flushSync(() => {
      onStart?.();
      setDeadline(performance.now() + duration);
    });
    field.current?.focus();
  }
  return <>
    <div className={`question-prompt mono ${math ? 'equation' : ''}`} aria-live="polite">
      {math ? (active || locked ? '8 × 7 = ?' : '– × – = ?') : (active || locked ? '“ ______ ”' : '“ •••••• ”')}
    </div>
    {active && <Countdown remaining={remaining} duration={duration} />}
    <form onSubmit={event => {
      event.preventDefault();
      if (deadline !== null && answer.trim()) record(performance.now() >= deadline, answer);
    }}>
      <label className="field-label" htmlFor={`answer-${kind}`}>{t(math ? 'Result' : 'One word or phrase')}</label>
      <div className="inline-form">
        <input id={`answer-${kind}`} ref={field} value={answer} readOnly={!active || locked} tabIndex={active ? 0 : -1} inputMode={math ? 'numeric' : 'text'} autoComplete="off" spellCheck={false} maxLength={36}
          onChange={event => {
            const value = event.target.value;
            setAnswer(value);
            if (deadline !== null && (math ? value.trim().normalize('NFKC') === '56' : isGreeting(value))) {
              record(performance.now() >= deadline, value);
            }
          }} />
        {active || locked ? <button className="primary" disabled={locked || !answer.trim()}>{t('Submit')}</button>
          : <button className="primary" type="button" onClick={start}>{t('Start {seconds}s check', { seconds: duration / 1000 })}</button>}
      </div>
    </form>
  </>;
}

export function Conversation({ finish, locked }: ChallengeProps) {
  const t = useText();
  const [answer, setAnswer] = useState('');
  const [invalid, setInvalid] = useState(false);
  function submit(event: FormEvent) {
    event.preventDefault();
    if (locked) return;
    const result = classifyReply(answer);
    if (result === 'invalid') {
      setInvalid(true);
      return;
    }
    finish({
      flagged: result === 'flagged',
      message: result === 'flagged' ? 'Textbook reply detected.' : 'Greeting acknowledged.',
    });
  }
  return <form onSubmit={submit}>
    <Photo className="conversation-image" file="how-are-you.png" alt={t('A stick figure says: Hello, how are you?')} fallback={t('Hello, how are you?')} />
    <label className="field-label" htmlFor="greeting-reply">{t('Your reply')}</label>
    <div className="inline-form">
      <input id="greeting-reply" autoComplete="off" maxLength={180} value={answer} disabled={locked}
        aria-invalid={invalid} aria-describedby={invalid ? 'reply-error' : undefined}
        onChange={event => { setAnswer(event.target.value); setInvalid(false); }} />
      <button className="primary" disabled={locked || !answer.trim()}>{t('Submit')}</button>
    </div>
    {invalid && <p className="message" id="reply-error" role="status">{t('Reply to the greeting to continue.')}</p>}
  </form>;
}

export function Portrait({ finish, locked }: ChallengeProps) {
  const t = useText();
  const choices = [
    { file: 'liang-muscle.jpg', label: 'Portrait A', description: 'Muscular Liang at a lectern', message: 'Unofficial portrait recognized.' },
    { file: 'liang.jpg', label: 'Portrait B', description: 'Liang speaking at a lectern', message: 'Press photograph recognized.' },
  ];
  return <>
    <div className="portrait-grid">
      {choices.map(({ file, label, description, message }) => <button className="portrait" key={file} disabled={locked} aria-label={`${t(label)}: ${t(description)}`} onClick={() => finish({ flagged: true, message })}>
        <Photo file={file} alt="" fallback={t(label)} />
        <span className="mono">{t(label)}</span>
      </button>)}
    </div>
    <div className="challenge-actions">
      <button className="secondary" disabled={locked} onClick={() => finish({ message: 'Subject recognition inconclusive.' })}>{t('I don’t know')}</button>
    </div>
  </>;
}

const buyers = [
  { id: 'taylor', name: 'Taylor Swift' },
  { id: 'fan', name: 'Fan Bingbing', triggers: true },
  { id: 'rihanna', name: 'Rihanna' },
  { id: 'zhang', name: 'Zhang Ziyi', triggers: true },
  { id: 'beyonce', name: 'Beyoncé' },
  { id: 'emma', name: 'Emma Watson' },
];

const characters = [
  { id: 'jeanne', name: 'Jeanne d’Arc' },
  { id: 'ningguang', name: 'Ningguang', triggers: true },
  { id: 'camilla', name: 'Camilla' },
  { id: 'katalina', name: 'Katalina' },
  { id: 'titania', name: 'Titania' },
  { id: 'himeko', name: 'Himeko', triggers: true },
];

export function ImageChoices({ finish, locked, kind }: ChallengeProps & { kind: 'buyer' | 'role' }) {
  const t = useText();
  const [selected, setSelected] = useState<string[]>([]);
  const isBuyer = kind === 'buyer';
  const options = isBuyer ? buyers : characters;
  function submit() {
    const flagged = options.some(option => option.triggers && selected.includes(option.id));
    const message = isBuyer
      ? (flagged ? 'Buyer flagged by export controls.' : 'Buyer list recorded.')
      : (flagged ? 'Gacha history flagged.' : 'Fidelity declaration recorded.');
    finish({ flagged, message });
  }
  return <>
    <p className="choice-hint">{t('Select all that apply.')}</p>
    <div className={`image-grid choice-grid ${isBuyer ? 'buyers' : 'characters'}`} role="group" aria-label={t(isBuyer ? 'Potential buyers' : 'Game characters')}>
      {options.map(({ id, name }) => <button key={id} type="button" className="tile" aria-label={t(name)} aria-pressed={selected.includes(id)} disabled={locked}
        onClick={() => setSelected(current => current.includes(id) ? current.filter(choice => choice !== id) : [...current, id])}>
        <Photo file={`${kind}-${id}.${isBuyer ? 'jpg' : 'webp'}`} alt="" fallback={t(name)} draggable={false} />
        {selected.includes(id) && <span className="tile-check" aria-hidden="true">✓</span>}
      </button>)}
    </div>
    <div className="challenge-actions">
      <button className="secondary" disabled={locked} onClick={() => finish({ message: isBuyer ? 'No buyer declared.' : 'No affair declared.' })}>{t(isBuyer ? 'No one' : 'Stay faithful')}</button>
      <button className="primary" disabled={locked || !selected.length} onClick={submit}>{t('Verify')}</button>
    </div>
  </>;
}
