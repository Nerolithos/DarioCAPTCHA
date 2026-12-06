// Origin means the developer's country, not the character's in-universe nationality.
// Selection research and asset provenance: public/assets/role-selection-2026-12-06.txt.
export const characters = [
  { id: 'lara', name: 'Lara Croft', game: 'Tomb Raider', triggers: false },
  { id: 'furina', name: 'Furina', game: 'Genshin Impact', triggers: true },
  { id: 'tifa', name: 'Tifa Lockhart', game: 'Final Fantasy VII', triggers: false },
  { id: 'elysia', name: 'Elysia', game: 'Honkai Impact 3rd', triggers: true },
  { id: 'chunli', name: 'Chun-Li', game: 'Street Fighter', triggers: false },
  { id: 'firefly', name: 'Firefly', game: 'Honkai: Star Rail', triggers: true },
] as const;
