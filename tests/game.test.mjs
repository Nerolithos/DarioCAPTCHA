import { test } from 'node:test';
import assert from 'node:assert/strict';
import { build } from 'esbuild';
import { existsSync } from 'node:fs';

async function moduleFrom(file) {
  const result = await build({ entryPoints: [file], bundle: true, write: false, platform: 'node', format: 'esm', define: { 'import.meta.env.BASE_URL': '"/"' } });
  return import(`data:text/javascript;base64,${Buffer.from(result.outputFiles[0].text).toString('base64')}`);
}
const { gameReducer: reduce, stages } = await moduleFrom('src/game.ts');
const images = await moduleFrom('src/preload.ts');
test('nine scored checks retain the original verdict and reset', () => {
  for (const hits of [0, 2, 3, 9]) {
    let state = { phase: 'idle' };
    for (const type of ['START', 'OPEN']) state = reduce(state, { type });
    let left = hits;
    for (const stage of stages) {
      const outcome = { flagged: stage[3] ? left-- > 0 : false, message: 'recorded' };
      state = reduce(state, { type: 'RECORD', outcome });
      assert.strictEqual(reduce(state, { type: 'RECORD', outcome }), state);
      state = reduce(state, { type: 'ADVANCE' });
    }
    assert.deepEqual(state.tally, { hits, total: 9 });
    assert.equal(state.phase, hits / 9 > .3 ? 'denied' : 'allowed');
    assert.deepEqual(reduce(state, { type: 'RESET' }), { phase: 'idle' });
  }
});

test('all preload assets exist; early images include replacement and every buyer', () => {
  assert.equal(images.priorityImages.length, 16);
  assert.ok(images.priorityImages.includes('gpu3.webp'));
  assert.equal(images.priorityImages.filter(file => file.startsWith('buyer-')).length, 6);
  for (const file of [...images.priorityImages, ...images.laterImages]) assert.ok(existsSync(`public/assets/${file}`), file);
});

test('preloader decodes, deduplicates, limits concurrency and retries failures', async () => {
  let active = 0, maxActive = 0, decodes = 0;
  const calls = new Map();
  globalThis.Image = class {
    set src(value) {
      this.value = value;
      calls.set(value, (calls.get(value) ?? 0) + 1);
      maxActive = Math.max(maxActive, ++active);
      setTimeout(() => {
        active--;
        if (value.includes('broken') && calls.get(value) === 1) this.onerror?.();
        else this.onload?.();
      }, 2);
    }
    async decode() { decodes++; }
  };
  const files = ['a', 'b', 'c', 'd', 'broken'];
  const progress = [];
  const [first, duplicate] = await Promise.all([
    images.preloadImages(files, 'high', (loaded, failed) => progress.push({ loaded, failed })),
    images.preloadImages(files, 'high'),
  ]);
  assert.deepEqual(first, { loaded: 4, failed: 1 });
  assert.deepEqual(duplicate, first);
  assert.equal(maxActive, 3);
  assert.equal(decodes, 4);
  assert.equal(calls.get('/assets/a'), 1);
  assert.deepEqual(progress.at(-1), first);
  assert.deepEqual(await images.preloadImages(files, 'high'), { loaded: 5, failed: 0 });
  assert.equal(calls.get('/assets/a'), 1);
  assert.equal(calls.get('/assets/broken'), 2);
});

test('role question has three characters per developer origin and preloads exactly the displayed roster', async () => {
  const { characters } = await moduleFrom('src/characters.ts');
  assert.equal(characters.length, 6);
  assert.equal(new Set(characters.map(character => character.id)).size, 6);
  assert.deepEqual(characters.filter(character => character.triggers).map(character => character.id).sort(), ['elysia', 'firefly', 'furina']);
  assert.deepEqual(characters.filter(character => !character.triggers).map(character => character.id).sort(), ['chunli', 'lara', 'tifa']);
  assert.deepEqual(images.laterImages.filter(file => file.startsWith('role-')), characters.map(character => `role-${character.id}.webp`));
});
