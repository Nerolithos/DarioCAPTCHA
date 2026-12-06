import { useText } from './i18n';

export const viewWidth = 480;
export const viewHeight = 300;

export function GateScene({ open, exit }: { open: boolean; exit: boolean }) {
  const t = useText();
  return <svg className="metro-scene" viewBox="0 0 480 300" aria-hidden="true">
    <defs>
      <linearGradient id="metro-floor" x2="0" y2="1">
        <stop stopColor="#969e95" /><stop offset="1" stopColor="#626d66" />
      </linearGradient>
      <linearGradient id="metro-steel" x2=".9" y2=".6">
        <stop stopColor="#c9d0c5" /><stop offset=".52" stopColor="#a5b2a7" /><stop offset="1" stopColor="#66796e" />
      </linearGradient>
      <linearGradient id="metro-wall" x2="1" y2="1">
        <stop stopColor="#c0cabe" /><stop offset="1" stopColor="#839389" />
      </linearGradient>
      <pattern id="metro-nubs" width="12" height="7" patternUnits="userSpaceOnUse">
        <rect width="12" height="7" fill="#cfa65b" /><circle cx="3" cy="2.5" r="1.25" fill="#99753d" />
      </pattern>
    </defs>
    <path fill="#d4d9ca" d="M0 0h480v300H0z" />
    <path fill="url(#metro-floor)" d="M0 300V152l158-36h165l157 36v148z" />
    <path fill="url(#metro-wall)" d="M0 27l158 48v42L0 174zm480 0L323 75v42l157 57z" />
    <path fill="#8e9d91" d="M158 74h165v46H158z" />
    <path fill="#546e62" d="M193 66h92v67h-92z" />
    <path fill="#384e46" d="M202 73h74v62h-74z" />
    <path fill="#b7c5a9" d="M224 78h29v4h-29z" />
    <path fill="#758d78" d="M202 122h74v18h-74z" />
    <path fill="#abba9f" opacity=".6" d="M202 136h74l19 20H183z" />
    <path fill="none" stroke="#73867a" strokeWidth="1.3" d="M0 64l158 20M0 99l158-6M0 135l158-33m322-38-157 20m157 15-157-6m157 42-157-33" />
    <path fill="none" stroke="#4c5b53" opacity=".56" d="M18 300 191 126M127 300l88-174m138 174-88-174m197 174L289 126M0 220h480M0 252h480" />
    <path fill="#eef0d9" d="m109 0 58 57 41 2-30-59zm193 0-30 59 41-2L371 0z" />
    <path fill="#fbfbe7" d="m136 0 43 49 16 1-28-50zm179 0-29 50 16-1 43-49z" />
    <path fill="#313e38" d="M181 19h118v36H181z" />
    <circle cx="197" cy="37" r="8" fill={exit ? '#dcb662' : '#7cc7ad'} />
    <text x="197" y="40" textAnchor="middle" fill="#20332d" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="8">M</text>
    <text x="242" y="41" textAnchor="middle" fill="#f7f5dc" fontFamily="Arial,sans-serif" fontWeight="700" fontSize="11">{t(exit ? 'Exit' : 'Platform')}</text>
    <path stroke="#f7f5dc" strokeWidth="1.5" fill="none" d="M280 42V32m-4 4 4-4 4 4" />
    <path fill="url(#metro-nubs)" stroke="#8c784d" d="M188 215h106l22 23H167z" />
    <path fill="#3d4d46" opacity=".43" d="M31 229l136-16 54 30-121 30zm449 0-145-16-48 30 120 28z" />
    <path fill="#61756b" stroke="#42554d" d="M44 137l56-33 79 7 7 92-77 31-65-16z" />
    <path fill="url(#metro-steel)" stroke="#53675c" strokeWidth="1.3" d="M44 137l56-33 79 7-6 36-63 23z" />
    <path fill="#8f9d92" stroke="#52665b" d="M44 137l66 33-1 64-65-16z" />
    <path fill="#b6c3b6" stroke="#53675c" d="m110 170 63-23 13 56-77 31z" />
    <path fill="none" stroke="#708275" d="m51 206 52 17m16-5 54-18m-54 14 37-12" />
    <path fill="#e0e5d5" opacity=".7" d="m101 107 74 6-2 4-69-7-52 28-4-2z" />
    <path fill="#61756b" stroke="#42554d" d="m436 137-56-33-79 7-7 92 77 31 65-16z" />
    <path fill="url(#metro-steel)" stroke="#52665b" d="m436 137-56-33-79 7 6 36 63 23z" />
    <path fill="#86978b" stroke="#52665b" d="m436 137-66 33 1 64 65-16z" />
    <path fill="#9eaea0" stroke="#52665b" d="m370 170-63-23-13 56 77 31z" />
    <path fill="none" stroke="#667c6f" d="m427 207-50 16m-16-5-54-18m54 14-37-12" />
    <path fill="#203a32" d="m155 113 9 1-3 9-9 2z m170 0-9 1 3 9 9 2z" />
    <path className={open ? 'metro-lamp open' : 'metro-lamp'} d="m155 115 6 1-2 5-6 1z m170 0-6 1 2 5 6 1z" />
    <g className={open ? 'metro-doors open' : 'metro-doors'}>
      <path className="metro-door left" d="M178 144l63 7v37l-59 8z" />
      <path className="metro-door right" d="M302 144l-63 7v37l59 8z" />
    </g>
  </svg>;
}

export function TrainScene() {
  return <svg className="metro-scene" viewBox="0 0 480 300" aria-hidden="true">
    <defs>
      <clipPath id="metro-window"><rect x="58" y="57" width="364" height="151" rx="14" /></clipPath>
      <linearGradient id="metro-glass" x2=".55" y2="1">
        <stop stopColor="#152d30" /><stop offset="1" stopColor="#32494a" />
      </linearGradient>
    </defs>
    <path fill="#a9b9a9" d="M0 0h480v300H0z" />
    <path fill="#879c90" d="M0 0h480v36H0zm0 223h480v77H0z" />
    <path fill="#587366" d="M0 221h480v15H0z" />
    <path fill="#eee9cc" d="M0 26h480v4H0zM0 238h480v2H0z" />
    <path fill="#657a70" d="M45 55a17 17 0 0 1 17-17h356a17 17 0 0 1 17 17v150a17 17 0 0 1-17 17H62a17 17 0 0 1-17-17z" />
    <rect x="51" y="45" width="378" height="170" rx="17" fill="#2c423d" stroke="#c6cbb8" strokeWidth="3" />
    <rect x="58" y="57" width="364" height="151" rx="14" fill="url(#metro-glass)" />
    <g clipPath="url(#metro-window)">
      <path stroke="#668478" strokeWidth="2" opacity=".6" d="M58 173h364m-364 8h364" />
      <g className="metro-tunnel">
        {[-90, 20, 132, 244, 356, 468, 580, 692, 804].map(x => <g key={x}>
          <path stroke="#516d65" strokeWidth="3" d={`M${x} 63v118l-14 20`} />
          <rect x={x + 8} y="82" width="27" height="4" rx="2" fill="#d8cea0" />
        </g>)}
      </g>
      <path d="M49 67h373v7H49zm80 141 65-151h18l-66 151zm71 0 65-151h6l-66 151z" fill="#f7f5dc" opacity=".1" />
    </g>
    <path fill="none" stroke="#3f5950" strokeWidth="7" d="M16 0v300m448-300v300" />
    <path fill="none" stroke="#d4daca" strokeWidth="3" d="M14 0v300m448-300v300" />
    <path fill="#2c4f46" stroke="#5b7669" d="M0 268q65-25 130 0l-13 32H0zm480 0q-65-25-130 0l13 32h117z" />
    <path fill="none" stroke="#a7bca6" strokeWidth="1" d="M0 271q64-25 125 0m355 0q-64-25-125 0" />
  </svg>;
}

export function TicketHand() {
  return <svg className="metro-hand" viewBox="0 0 146 161" aria-hidden="true">
    <path fill="#537269" stroke="#2e5047" strokeWidth="1.4" d="m142 108-20 53H67l-13-38 44-25z" />
    <path fill="#e1c18f" stroke="#8f624c" strokeWidth="1.4" d="M63 124c-16-8-26-23-32-35L12 60 3 42C-3 28 8 22 16 34l12 17 15 13-11-26c-5-11 1-18 8-14l12 19 11 15-5-22c-2-10 8-14 12-6l18 32c9 0 18 8 22 22l16 27-48 28z" />
    <path d="M77 129l45-20 8 7-48 26z" fill="#9cb2a4" stroke="#4d675b" />
    <path d="m51 65 11 12-1 10m16-16 9 11m-39 0 4 10m48 34 13 35m-7-39 15 39" fill="none" stroke="#a57559" strokeWidth="1.2" />
    <path d="M99 133l12 28" fill="none" stroke="#416158" />
  </svg>;
}
