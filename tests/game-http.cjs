const {execFile} = require('node:child_process');
const {promisify} = require('node:util');
const {gameUrl} = require('./v8-support.cjs');
const optionalAssets = new Set(['image', 'font']);

const curl = promisify(execFile);
const assets = new Map();

async function proxyAsset(url) {
  const fetch = () => curl('curl', [
    '--fail', '--silent', '--show-error', '--compressed', '--max-time', '30',
    '--write-out', '\n%{content_type}', url,
  ], {encoding:'buffer', maxBuffer:32 * 1024 * 1024});
  const {stdout} = await fetch().catch(fetch);
  const type = stdout.lastIndexOf(10);
  return {
    status:200, contentType:stdout.subarray(type + 1).toString(),
    body:stdout.subarray(0, type),
  };
}

async function routeGame(context, {useProxy = false} = {}) {
  // The proxy path uses the Cloud system CA. Current static assets still come
  // from the official game over verified HTTPS.
  await context.route('**/*', async route => {
    const {href, origin, pathname} = new URL(route.request().url());
    const resource = route.request().resourceType();
    if (origin !== new URL(gameUrl).origin || resource === 'media' || /\.(?:mp3|ogg|m4a|wav|aac|flac)$/i.test(pathname)) return route.abort();
    if (!useProxy) return route.continue();
    if (route.request().method() !== 'GET' || optionalAssets.has(resource)) return route.abort();
    const cacheable = pathname.startsWith('/assets/');
    const saved = cacheable && assets.get(href);
    const pending = saved || proxyAsset(href);
    if (cacheable && !saved) assets.set(href, pending);
    try { await route.fulfill(await pending); }
    catch (error) {
      assets.delete(href);
      if (pathname === '/' || pathname.startsWith('/assets/')) {
        console.error('Không tải được ' + pathname + ' qua HTTPS: ' + error.message);
      }
      await route.abort().catch(() => {});
    }
  });
}

module.exports = {routeGame};
