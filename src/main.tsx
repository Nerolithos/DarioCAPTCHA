import { StrictMode, useEffect, useReducer, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { asset, gameReducer, outcomeWeight, percentage, settings, stages, type ChallengeProps, type GameState, type Outcome, type Tally } from './game';
import { Photo, Seal } from './shared';
import { Assets, Code, Conversation, ImageChoices, Portrait, TimedQuestion } from './verification';
import { Customs, Eggs } from './physical';
import { ChopstickTable } from './table';
import { Rice } from './rice';
import { Subway } from './subway';
import { Executive, TestPaper } from './review';
import { LocaleContext, useText, type Locale } from './i18n';
import { Desktop } from './desktop';
import './style.css';

type StageProps = ChallengeProps & { revealPrompt: () => void };

const challenges: ComponentType<StageProps>[] = [
  Assets,
  Code,
  (props: ChallengeProps) => <ImageChoices {...props} kind="buyer" />,
  (props: StageProps) => <TimedQuestion {...props} kind="bro" onStart={props.revealPrompt} />,
  Conversation,
  (props: ChallengeProps) => <TimedQuestion {...props} kind="math" />,
  Customs,
  Eggs,
  ChopstickTable,
  Rice,
  Subway,
  Portrait,
  (props: ChallengeProps) => <ImageChoices {...props} kind="role" />,
  TestPaper,
  Executive,
];

const notices = {
  Privacy: 'Game inputs stay in this tab.',
  Terms: 'DarioCAPTCHA is an unofficial parody and is unaffiliated with Anthropic. Its probability is a fictional score. It cannot determine nationality.',
  'Export Controls': 'Office hours: pending approval. Estimated processing time: 3–5 business years.',
};
type Notice = keyof typeof notices;

const memes = [
  { file: 'dario-approval.webp', caption: 'WHEN YOU REQUEST ACCESS TO REQUEST ACCESS', alt: 'Dario Amodei speaking onstage', display: 'close' },
  { file: 'dario-review.webp', caption: 'YOUR APPLICATION IS WITH THE RELEVANT TEAM', alt: 'Dario Amodei in a TechCrunch interview', display: 'wide' },
  { file: 'dario-escalation.webp', caption: 'HE SOLVED 8 × 7 IN THREE SECONDS.', alt: 'Dario Amodei holding a microphone', display: 'reaction' },
  { file: 'dario-curtain.webp', alt: 'Four-panel Dario and Anthropic curtain comic', display: 'complete' },
  { file: 'dario-user-1.webp', alt: 'A lineup of flexing AI mascots', display: 'complete' },
  { file: 'dario-user-2.webp', alt: 'Dario caricature reclining in an orange Claude costume', display: 'complete' },
  { file: 'dario-user-3.webp', alt: 'Dario caricature inside an orange Claude ball', display: 'complete' },
  { file: 'dario-user-4.webp', alt: 'Yellow Dario caricature in glasses', display: 'complete' },
];
const locales = [['ja', '日本語'], ['es', 'Español']] as const;

function Languages({ locale, select, shortcut }: { locale: Locale; select: (locale: Locale) => void; shortcut: () => void }) {
  const t = useText();
  return <nav className="languages" aria-label={t('Language')}>
    <button type="button" lang="zh-Hant" onClick={shortcut}>繁中</button>
    {locales.map(([id, label]) => <button key={id} type="button" lang={locale === id ? 'en' : id} onClick={() => select(locale === id ? 'en' : id)}>
      {locale === id ? 'English' : label}
    </button>)}
  </nav>;
}

function GitHubLink() {
  return <a className="mast-icon" aria-label="GitHub" title="GitHub" href="https://github.com/Nerolithos/DarioCAPTCHA" target="_blank" rel="noopener noreferrer">
    <svg width="18" height="18" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
      <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27s1.36.09 2 .27c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8Z"/>
    </svg>
  </a>;
}

function SoundIcon({ muted }: { muted: boolean }) {
  return <svg width="17" height="17" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.35" aria-hidden="true">
    <path d="M2.5 8h3l4-3v10l-4-3h-3z" strokeLinejoin="round" />
    {muted ? <path d="m12.5 8 4 4m0-4-4 4" /> : <path d="M12.7 7.5a3.6 3.6 0 0 1 0 5m2-7a6.3 6.3 0 0 1 0 9" />}
  </svg>;
}

function ScoreLabel({ tally }: { tally: Tally }) {
  const t = useText();
  return <div className="score">
    <span>{t('“Chinese probability”')} <small> / {t('fictional')}</small></span>
    <strong className="mono">{Math.round(percentage(tally))}% <small>({t('{hits}/{total} checks', tally)})</small></strong>
  </div>;
}

function Gallery({ tally, usedLanguageShortcut, retry }: { tally: Tally | null; usedLanguageShortcut: boolean; retry: () => void }) {
  const t = useText();
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <main className="gallery" aria-labelledby="gallery-title">
    <header className="gallery-header">
      <div>
        <div className="eyebrow mono">DARIO_403</div>
        <h1 id="gallery-title" tabIndex={-1} ref={heading}>{t('Access denied.')}</h1>
      </div>
      {usedLanguageShortcut && <p className="shortcut-verdict" lang="zh-Hant">系統判定：中國人 <small>／遊戲判定</small></p>}
      {tally && <div className="gallery-verdict"><p className="shortcut-verdict">{t('Verdict: Chinese')}</p><ScoreLabel tally={tally} /></div>}
      <div className="gallery-actions"><button className="secondary" onClick={retry}>{t('Retry verification')}</button><GitHubLink /></div>
    </header>
    <div className="meme-wall">
      {memes.map(meme => <figure className={`meme ${meme.display}`} key={meme.file}>
        <Photo file={meme.file} alt={t(meme.alt)} fallback={<span>DARIO_403</span>} />
        {meme.caption && <figcaption>{t(meme.caption)}</figcaption>}
      </figure>)}
    </div>
  </main>;
}

function App() {
  const [locale, setLocale] = useState<Locale>('en');
  useEffect(() => { document.documentElement.lang = locale; }, [locale]);
  const [booted, setBooted] = useState(() => window.location.hash === '#dario-403');
  return <LocaleContext.Provider value={locale}>{booted
    ? <Game locale={locale} setLocale={setLocale} />
    : <Desktop enter={() => setBooted(true)} />}</LocaleContext.Provider>;
}

function Game({ locale, setLocale }: { locale: Locale; setLocale: (locale: Locale) => void }) {
  const t = useText();
  const title = t('DarioCAPTCHA – Access verification');
  useEffect(() => { document.title = title; }, [title]);
  const [state, dispatch] = useReducer(gameReducer, undefined, (): GameState =>
    window.location.hash === '#dario-403' ? { phase: 'denied', tally: null, usedLanguageShortcut: false } : { phase: 'idle' });
  const [broRevealed, setBroRevealed] = useState(false);
  const [muted, setMuted] = useState(true);
  const [notice, setNotice] = useState<Notice>('Privacy');
  const dialog = useRef<HTMLDialogElement>(null);
  const audio = useRef<AudioContext | null>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const stage = state.phase === 'challenge' ? state.stage : -1;

  function ping(frequency: number, enabled = !muted) {
    if (!enabled || !window.AudioContext) return;
    audio.current ??= new AudioContext();
    const context = audio.current;
    void context.resume().catch(() => {});
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = 'triangle';
    tone.frequency.value = frequency;
    gain.gain.setValueAtTime(.04, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001, context.currentTime + .1);
    tone.connect(gain).connect(context.destination);
    tone.start();
    tone.stop(context.currentTime + .11);
  }

  useEffect(() => {
    const syncHash = () => dispatch({ type: window.location.hash === '#dario-403' ? 'GALLERY' : 'RESET' });
    window.addEventListener('hashchange', syncHash);
    return () => window.removeEventListener('hashchange', syncHash);
  }, []);

  useEffect(() => {
    if (stage >= 0 || state.phase === 'allowed' || state.phase === 'idle') heading.current?.focus();
  }, [stage, state.phase]);

  useEffect(() => {
    if (state.phase === 'checking') {
      const timeout = window.setTimeout(() => dispatch({ type: 'OPEN' }), 650);
      return () => window.clearTimeout(timeout);
    }
    if (state.phase === 'challenge' && state.receipt) {
      const timeout = window.setTimeout(() => dispatch({ type: 'ADVANCE' }), 920);
      return () => window.clearTimeout(timeout);
    }
    if (state.phase === 'allowed') {
      const timeout = window.setTimeout(() => window.location.assign(settings.destination), settings.redirectDelay);
      return () => window.clearTimeout(timeout);
    }
    if (state.phase === 'denied' && window.location.hash !== '#dario-403') window.location.hash = 'dario-403';
  }, [state]);

  function finish(outcome: Outcome) {
    ping(outcomeWeight(outcome) > 0 ? 300 : 560);
    dispatch({ type: 'RECORD', outcome });
  }

  if (state.phase === 'denied') {
    return <Gallery tally={state.tally} usedLanguageShortcut={state.usedLanguageShortcut} retry={() => {
      window.history.replaceState(null, '', window.location.pathname + window.location.search);
      dispatch({ type: 'RESET' });
    }} />;
  }

  const languages = <Languages locale={locale} select={setLocale} shortcut={() => dispatch({ type: 'LANGUAGE_SHORTCUT' })} />;
  let content: ReactNode;
  if (state.phase === 'challenge') {
    const [label, prompt, emphasis] = stages[state.stage];
    const Challenge = challenges[state.stage];
    const showPrompt = (text: string) => label === 'Language screening' && !broRevealed ? t(text).replaceAll('bro', '•••') : t(text);
    content = <section className="challenge" aria-labelledby="challenge-title">
      <header className="challenge-head">
        <div className="head-line mono"><span>{t(label)}</span><span>{String(state.stage + 1).padStart(2, '0')} / {String(stages.length).padStart(2, '0')}</span></div>
        <h1 id="challenge-title" tabIndex={-1} ref={heading}>{showPrompt(prompt)}<strong>{showPrompt(emphasis)}</strong></h1>
      </header>
      <div className="challenge-body">
        <Challenge key={state.stage} finish={finish} locked={Boolean(state.receipt)} revealPrompt={() => setBroRevealed(true)} />
        <div className="receipt" role="status">{state.receipt?.message && <><span aria-hidden="true">▸</span> {t(state.receipt.message)}</>}</div>
      </div>
      {languages}
    </section>;
  } else if (state.phase === 'allowed') {
    content = <section className="result allowed">
      <div className="result-heading"><span className="result-icon" aria-hidden="true">✓</span>
        <div><div className="eyebrow mono">{t('STATUS / ACCESS GRANTED')}</div><h1 ref={heading} tabIndex={-1}>{t('Verification complete.')}</h1></div>
      </div>
      <ScoreLabel tally={state.tally} />
      <p>{t('Redirecting to anthropic.com…')}</p>
      <a className="primary" href={settings.destination}>{t('Continue')}</a>
    </section>;
  } else {
    const checking = state.phase === 'checking';
    content = <section className="entry" aria-labelledby="entry-title">
      <div className="entry-heading">
        <span className="eyebrow mono">{t('ACCESS GATEWAY')}</span>
        <h1 id="entry-title" ref={heading} tabIndex={-1}>{t('Verify your access')}</h1>
      </div>
      <div className="widget">
        <div className="widget-row">
          <button className="verify-box" type="button" role="checkbox" aria-checked="false" aria-busy={checking} disabled={checking} onClick={() => {
            setBroRevealed(false);
            ping(420);
            dispatch({ type: 'START' });
          }}><span className={`box ${checking ? 'spinner' : ''}`} aria-hidden="true" /> <span>{t(checking ? 'Verifying…' : 'I’m not a restricted entity')}</span></button>
          <div className="widget-brand"><Seal /><span>DarioCAPTCHA</span></div>
        </div>
        {languages}
      </div>
      <div className="entry-meta mono"><span>{t(checking ? 'SESSION: CHECKING' : 'SESSION: PENDING')}</span><span>v1.0.4</span></div>
    </section>;
  }

  return <div className="site">
    <header className="mast">
      <a className="brand" href="./" aria-label={t('DarioCAPTCHA home')}><Seal /><span>Dario<span>CAPTCHA</span></span></a>
      <div className="mast-right">
        <span className="availability mono"><i /> {t('Verification online')}</span>
        <button className="mast-icon" aria-label={t(muted ? 'Enable sound' : 'Mute sound')} title={t(muted ? 'Enable sound' : 'Mute sound')} onClick={() => { setMuted(!muted); ping(480, muted); }}><SoundIcon muted={muted} /></button>
        <GitHubLink />
      </div>
    </header>
    <main>{content}</main>
    <footer className="footer">
      <span>{t('Unofficial parody · Unaffiliated with Anthropic')}</span>
      <nav aria-label={t('Site information')}>
        {(Object.keys(notices) as Notice[]).map(item => <button key={item} className="plain" onClick={() => { setNotice(item); dialog.current?.showModal(); }}>{t(item)}</button>)}
        <a href={asset('credits.txt')}>{t('Credits')}</a>
      </nav>
    </footer>
    <dialog ref={dialog} aria-labelledby="notice-title">
      <h2 id="notice-title">{t(notice)}</h2><p>{t(notices[notice])}</p><form method="dialog"><button className="secondary">{t('Close')}</button></form>
    </dialog>
  </div>;
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);
