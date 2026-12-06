import { useEffect, useRef, useState, type ImgHTMLAttributes, type ReactNode } from 'react';
import { asset } from './game';
import { useText } from './i18n';

export function Seal({ className }: { className?: string }) {
  return <img className={className} src={asset('seal.webp')} width="34" height="34" alt="" />;
}

export function Photo({ file, fallback, ...props }: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> & { file?: string; fallback: ReactNode }) {
  const [failedFile, setFailedFile] = useState<string>();
  return file && failedFile !== file
    ? <img {...props} src={asset(file)} onError={() => setFailedFile(file)} />
    : <div className={`photo-fallback ${props.className ?? ''}`} role="img" aria-label={props.alt}>{fallback}</div>;
}

export function useLatest<T>(value: T) {
  const ref = useRef(value);
  ref.current = value;
  return ref;
}

export function useCountdown(deadline: number | null, onExpire: () => void) {
  const [remaining, setRemaining] = useState(0);
  const expire = useLatest(onExpire);
  useEffect(() => {
    if (deadline === null) return;
    const update = () => setRemaining(Math.max(0, deadline - performance.now()));
    update();
    const ticker = window.setInterval(update, 47);
    const timeout = window.setTimeout(() => {
      setRemaining(0);
      expire.current();
    }, Math.max(0, deadline - performance.now()));
    return () => {
      window.clearInterval(ticker);
      window.clearTimeout(timeout);
    };
  }, [deadline, expire]);
  return remaining;
}

export function Countdown({ remaining, duration }: { remaining: number; duration: number }) {
  const t = useText();
  return <div className={`countdown ${remaining <= 1000 ? 'urgent' : ''}`}>
    <div className="meter" aria-hidden="true"><i style={{ width: `${100 * remaining / duration}%` }} /></div>
    <span className="mono" aria-label={t('{seconds} seconds remaining', { seconds: Math.ceil(remaining / 1000) })}>{(remaining / 1000).toFixed(1)}s</span>
  </div>;
}
