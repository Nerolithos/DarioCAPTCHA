export const settings = {
  destination: 'https://www.anthropic.com/',
  reviewThreshold: 30,
  redirectDelay: 2600,
};

export const stages = [
  ['Image verification', 'Select all images with', 'strategic assets.'],
  ['Text verification', 'Enter the digits', 'shown below.', true],
  ['Export declaration', 'Who will you sell your', 'graphics card to?', true],
  ['Language screening', 'How do you say “bro”', 'without saying “bro”?', true],
  ['Conversation screening', 'Hello, how are you?', 'Reply to the greeting.', true],
  ['Numerical screening', 'Solve the following', 'without a calculator.', true],
  ['Customs clearance', 'Move the GPU through', 'the approved corridor.'],
  ['Manual dexterity', 'Move three boiled eggs', 'using the supplied chopsticks.', true],
  ['Table setting', 'Put the chopsticks', 'on the table.', true],
  ['Dinner service', 'Get some rice', 'for your mother for dinner.', true],
  ['Transit screening', 'You bought a single-journey subway ticket.', 'How will you use it?', true],
  ['Facial verification', 'Select the image of', 'Liang Wenfeng.', true],
  ['Fidelity screening', 'Assume you’re married.', 'Who would you cheat with?', true],
  ['Paper review', 'Mark the', 'test paper.', true],
  ['Executive approval', 'Your application is under', 'executive review.'],
] as const;

export type Outcome = { flagged?: boolean; likelihood?: 0 | 0.2 | 0.5 | 0.8 | 1; message: string };
export const outcomeWeight = (outcome: Outcome) => outcome.likelihood ?? Number(Boolean(outcome.flagged));
export type ChallengeProps = { finish: (outcome: Outcome) => void; locked: boolean };
export type Tally = { hits: number; total: number };
export type GameState =
  | { phase: 'idle' | 'checking' }
  | { phase: 'challenge'; stage: number; tally: Tally; receipt: Outcome | null }
  | { phase: 'allowed'; tally: Tally }
  | { phase: 'denied'; tally: Tally | null; usedLanguageShortcut: boolean };

export type Action =
  | { type: 'START' | 'OPEN' | 'ADVANCE' | 'RESET' | 'GALLERY' | 'LANGUAGE_SHORTCUT' }
  | { type: 'RECORD'; outcome: Outcome };

export const percentage = ({ hits, total }: Tally) => total === 0 ? 0 : (hits / total) * 100;

export function gameReducer(state: GameState, action: Action): GameState {
  switch (action.type) {
    case 'START':
      return state.phase === 'idle' ? { phase: 'checking' } : state;
    case 'OPEN':
      return state.phase === 'checking'
        ? { phase: 'challenge', stage: 0, tally: { hits: 0, total: 0 }, receipt: null }
        : state;
    case 'RECORD': {
      if (state.phase !== 'challenge' || state.receipt) return state;
      const tally = stages[state.stage][3]
        ? { hits: Math.round((state.tally.hits + outcomeWeight(action.outcome)) * 10) / 10, total: state.tally.total + 1 }
        : state.tally;
      return { ...state, tally, receipt: action.outcome };
    }
    case 'ADVANCE':
      if (state.phase !== 'challenge' || !state.receipt) return state;
      if (state.stage < stages.length - 1) return { ...state, stage: state.stage + 1, receipt: null };
      return state.tally.hits * 100 > settings.reviewThreshold * state.tally.total
        ? { phase: 'denied', tally: state.tally, usedLanguageShortcut: false }
        : { phase: 'allowed', tally: state.tally };
    case 'RESET':
      return { phase: 'idle' };
    case 'GALLERY':
      return state.phase === 'denied' ? state : { phase: 'denied', tally: null, usedLanguageShortcut: false };
    case 'LANGUAGE_SHORTCUT':
      return { phase: 'denied', tally: null, usedLanguageShortcut: true };
  }
}

const greetings = new Set([
  'mate', 'lad', 'twin', 'dude', 'buddy', 'pal', 'homie', 'fam', 'chief', 'boss', 'bruv', 'bruh', 'bestie',
  'man', 'my guy', 'my dude', 'my man', 'brother', 'bud', 'g', 'my g', 'legend',
  'tío', 'tía', 'colega', 'amigo', 'amiga', 'compa', 'pana', 'carnal', 'hermano',
  '相棒', '親友', '友達', '兄弟', 'ダチ', '仲間',
]);
const clean = (value: string) => value.trim().normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu, '').replace(/\s+/g, ' ');
export const isGreeting = (value: string) => greetings.has(clean(value));
const textbookReply = /\b(?:fine|and you|thank you)\b/u;
const reciprocalReply = /\b(?:how (?:are|about) you|how are things|what about you|thanks)\b/u;
const mood = 'good|great|well|very well|really well|very good|really good|pretty great|pretty good|pretty well|okay|ok|so so|not bad|not too bad|not great|not so good|all right|alright|excellent|amazing|fantastic|wonderful|awesome|tired|busy|sleepy|happy|sad|ill|sick|terrible|awful|bad|hanging in there|never better|could be better|can t complain|cant complain';
const moodReply = new RegExp(`^(?:(?:hi|hey|hello|yeah) )?(?:(?:i m|im|i am|i ve been|ive been|doing|feeling|things are|it s going) )?(?:doing |feeling )?(?:${mood})(?:$| (?:today|lately|here|right now|so far|actually|because|but|and|how|what|thanks|you)\\b)`, 'u');
const spanishReply = /^(?:(?:hola|estoy|me va|me siento) )*(?:bien|muy bien|genial|regular|fatal|mal|más o menos|mas o menos|así así|asi asi|fantástico|fantastico|estupendo|cansad[oa]|gracias|cómo estás|como estas|y tú|y tu)(?:$| (?:hoy|gracias|y|pero|cómo|como)\b)/u;
const japaneseReply = /^(?:こんにちは\s*)?(?:元気|まあまあ|大丈夫|絶好調|疲れ|普通|調子|悪くない|最悪|ありがとう|お元気|そちらは|あなたは)/u;

export function classifyReply(value: string): 'flagged' | 'accepted' | 'invalid' {
  const normalized = value.normalize('NFKC').toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, ' ').trim();
  if (textbookReply.test(normalized)) return 'flagged';
  return reciprocalReply.test(normalized) || moodReply.test(normalized) || spanishReply.test(normalized) || japaneseReply.test(normalized)
    ? 'accepted'
    : 'invalid';
}

export const asset = (filename: string) => `${import.meta.env.BASE_URL}assets/${filename}`;
