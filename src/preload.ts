import { asset } from './game';

// Includes the replacement GPU tile; the second challenge is drawn inline as SVG.
export const priorityImages = [
  'gpu', 'potato', 'server', 'calculator', 'toaster', 'mouse', 'mug', 'gpu2', 'duck', 'gpu3',
  'buyer-taylor', 'buyer-fan', 'buyer-rihanna', 'buyer-zhang', 'buyer-beyonce', 'buyer-emma',
].map(name => `${name}.webp`);
export const laterImages = [
  'how-are-you', 'liang-muscle', 'liang', 'role-jeanne', 'role-ningguang', 'role-camilla',
  'role-katalina', 'role-titania', 'role-himeko', 'dario-approval',
].map(name => `${name}.webp`);

// Retain decoded images and share in-flight work across StrictMode mounts and retries.
const cache = new Map<string, Promise<boolean>>();
const decoded = new Map<string, HTMLImageElement>();
export function loadImage(file: string, priority: 'high' | 'low'): Promise<boolean> {
  const existing = cache.get(file);
  if (existing) return existing;
  const request = new Promise<boolean>(resolve => {
    const image = new Image();
    let settled = false;
    const finish = (ok: boolean) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      image.onload = image.onerror = null;
      if (ok) decoded.set(file, image);
      resolve(ok);
    };
    const timer = setTimeout(() => finish(false), 15000);
    image.fetchPriority = priority;
    image.onload = () => {
      void image.decode().then(() => finish(true), () => finish(false));
    };
    image.onerror = () => finish(false);
    image.src = asset(file);
  });
  cache.set(file, request);
  void request.then(ok => { if (!ok && cache.get(file) === request) cache.delete(file); });
  return request;
}

export async function preloadImages(
  files: readonly string[], priority: 'high' | 'low',
  progress: (loaded: number, failed: number) => void = () => {},
) {
  let next = 0;
  let loaded = 0;
  let failed = 0;
  // Bound concurrency so background downloads leave room for interactive requests.
  await Promise.all(Array.from({ length: Math.min(3, files.length) }, async () => {
    while (next < files.length) {
      const file = files[next++];
      if (await loadImage(file, priority)) loaded += 1;
      else failed += 1;
      progress(loaded, failed);
    }
  }));
  return { loaded, failed };
}

let background: Promise<unknown> | undefined;
export function preloadLaterImages() {
  background ??= preloadImages(laterImages, 'low');
  return background;
}
