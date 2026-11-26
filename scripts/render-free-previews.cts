// Capture the installable Free modules at their authored frame rate.
const fs = require('node:fs');
const path = require('node:path');
const {once} = require('node:events');
const {spawn} = require('node:child_process');
const {chromium} = require(process.env.PLAYWRIGHT_PATH || 'playwright-core');
const {components} = require('../public/registry/index.json');

const assets = path.resolve(__dirname, '../public');
const output = path.resolve(__dirname, '../.private/preview-renders/component-previews');
const origin = 'http://localhost';
const width = 1280, height = 720;
const selected = new Set(process.argv.slice(2));
const jobs = components.filter(item => item.tier === 'free' && (!selected.size || selected.has(item.id)))
  .flatMap(item => (item.presets || [null]).map((preset, index) => ({
    item, preset, stem: item.id + (index ? '--' + preset.id : ''),
  })));

async function capture(page, session, {item, preset, stem}) {
  const props = {...item.defaults, ...(preset && {preset:preset.id})};
  if (item.format === 'canvas') {
    await page.goto(origin + '/registry/capture-canvas.html');
    await page.evaluate(async ({url, props}) => {
      const scene = await import(url);
      await scene.prepare?.();
      const canvas = document.querySelector('canvas');
      const ctx = canvas?.getContext('2d');
      if (!ctx) throw new Error('Canvas rendering is unavailable');
      window.seekComponent = frame => {
        ctx.save();
        ctx.scale(ctx.canvas.width / 640, ctx.canvas.height / 360);
        ctx.clearRect(0, 0, 640, 360);
        scene.draw(ctx, frame / scene.component.fps, props);
        ctx.restore();
      };
    }, {url:item.module, props});
  } else {
    await page.goto(origin + '/registry/studies/player.html#id=' + item.id + (preset ? '&presets=1' : ''));
    await page.waitForFunction(() => window.seekComponent || document.querySelector('#error')?.textContent);
    const error = await page.locator('#error').textContent();
    if (error) throw Error(error);
  }
  await page.evaluate(async props => {
    window.seekComponent(0, props);
    await new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    await document.fonts.ready;
    await Promise.all([...document.images].map(img => img.decode()));
  }, props);
  await page.waitForLoadState('networkidle');
  const target = path.join(output, stem + '.mp4');
  const partial = target + '.' + process.pid + '.partial.mp4';
  const encoder = spawn('ffmpeg', ['-nostdin','-loglevel','error','-y','-f','image2pipe','-framerate',String(item.fps),
    '-c:v','mjpeg','-i','pipe:0','-an','-c:v','libx264','-preset','veryfast','-threads','1','-crf','17',
    '-pix_fmt','yuv420p','-movflags','+faststart',partial], {stdio:['pipe','ignore','inherit']});
  const done = once(encoder, 'close');
  try {
    for (let frame = 0; frame < (preset?.frames ?? item.frames); frame++) {
      await page.evaluate(async ([frame, props]) => {
        window.seekComponent(frame, props);
        await new Promise(resolve => requestAnimationFrame(() => setTimeout(resolve, 0)));
      }, [frame, props]);
      const {data} = await session.send('Page.captureScreenshot', {format:'jpeg', quality:92, optimizeForSpeed:true});
      if (!encoder.stdin.write(Buffer.from(data, 'base64'))) await once(encoder.stdin, 'drain');
    }
    encoder.stdin.end();
    if ((await done)[0] !== 0) throw Error('ffmpeg failed');
    fs.renameSync(partial, target);
    console.log(stem);
  } finally {
    if (encoder.exitCode === null) encoder.kill();
    fs.rmSync(partial, {force:true});
  }
}

(async () => {
  fs.mkdirSync(output, {recursive:true});
  const browser = await chromium.launch({executablePath:process.env.CHROME_PATH,
    args:['--enable-unsafe-webgpu','--enable-unsafe-swiftshader','--disable-renderer-backgrounding','--disable-background-timer-throttling']});
  try {
    const context = await browser.newContext({viewport:{width,height}});
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) return route.abort();
      if (url.pathname === '/registry/capture-canvas.html') {
        return route.fulfill({contentType:'text/html', body:'<!doctype html><style>*{margin:0}canvas{display:block;background:#f5f5f5}</style><canvas width="1280" height="720"></canvas>'});
      }
      const file = path.resolve(assets, '.' + decodeURIComponent(url.pathname));
      if (!file.startsWith(assets + path.sep) || !fs.statSync(file, {throwIfNoEntry:false})?.isFile()) return route.fulfill({status:404,body:''});
      await route.fulfill({path:file, ...(file.endsWith('.mjs') && {contentType:'text/javascript'})});
    });
    await Promise.all(Array.from({length:Math.min(5, jobs.length)}, async () => {
      while (jobs.length) {
        const job = jobs.shift();
        const page = await context.newPage();
        try { await capture(page, await context.newCDPSession(page), job); }
        catch (error) { console.error(job.stem, error); process.exitCode = 1; }
        finally { await page.close(); }
      }
    }));
  } finally { await browser.close(); }
})().catch(error => { console.error(error); process.exitCode = 1; });
