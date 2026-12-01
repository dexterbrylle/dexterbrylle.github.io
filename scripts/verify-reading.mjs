import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {chromium} from 'playwright';
import {createMarkdownProcessor} from '@astrojs/markdown-remark';
import config from '../astro.config.mjs';

const base = process.env.VERIFY_URL || 'http://127.0.0.1:4321';
const output = process.env.VERIFY_OUTPUT || new URL('../artifacts/reading', import.meta.url).pathname;
await mkdir(output, {recursive: true});
const processor = await createMarkdownProcessor(config.markdown);
const fixture = await processor.render([
  '```ts',
  '// A real highlighted Markdown code block.',
  'const greeting: string = "Hello, Dexter";',
  'export function greet(name: string) {',
  '  return `${greeting}, ${name}`;',
  '}',
  '```',
].join('\n'));
const browser = await chromium.launch(process.env.MERMAID_BROWSER_CHANNEL ? {channel: process.env.MERMAID_BROWSER_CHANNEL} : {});
const report = [];
const errors = [];
try {
  const page = await browser.newPage({colorScheme: 'light', reducedMotion: 'reduce'});
  page.on('pageerror', error => errors.push(error.message));
  page.on('requestfailed', request => errors.push(`${request.url()} ${request.failure()?.errorText}`));
  for (const width of [1440, 390, 1920, 320, 768]) {
    await page.setViewportSize({width, height: 1000});
    for (const route of ['/', '/notes/debloating-a-xiaomi-tv/']) {
      const response = await page.goto(`${base}${route}`, {waitUntil: 'networkidle'});
      assert.equal(response.status(), 200);
      await page.evaluate(() => document.fonts.ready);
      const fonts = await page.evaluate(() => ({
        family: getComputedStyle(document.body).fontFamily,
        loaded: [...document.fonts].some(font => font.family === 'Geist' && font.status === 'loaded'),
        overflow: document.documentElement.scrollWidth > innerWidth,
      }));
      assert.match(fonts.family, /^"?Geist"?,/);
      assert.equal(fonts.loaded, true, 'self-hosted Sans font actually loaded');
      assert.equal(fonts.overflow, false, `page overflow ${width} ${route}`);
      if (route === '/') {
        if (width === 1440 || width === 390) await page.screenshot({path: `${output}/home-${width}.png`, fullPage: true});
        continue;
      }
      if (width <= 760) {
        assert.equal(await page.locator('.contents details').getAttribute('open'), null, 'contents starts closed on small screens');
        await page.locator('.contents summary').click();
        await page.locator('.contents a').first().click();
        assert.equal(await page.locator('.contents details').getAttribute('open'), null, 'contents closes after selection');
      } else {
        assert.notEqual(await page.locator('.contents details').getAttribute('open'), null, 'contents rail is open beside the article');
      }
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.locator('.prose').evaluate((element, html) => element.insertAdjacentHTML('beforeend', html), fixture.code);
      await page.evaluate(() => document.fonts.ready);
      const code = page.locator('.astro-code').last();
      assert.equal(await code.getAttribute('data-language'), 'ts');
      const colors = [];
      for (const theme of ['light', 'dark']) {
        await page.evaluate(theme => document.documentElement.dataset.theme = theme, theme);
        const facts = await code.evaluate(element => ({
          font: getComputedStyle(element.querySelector('code')).fontFamily,
          fontLoaded: [...document.fonts].some(font => font.family === 'Geist Mono' && font.status === 'loaded'),
          filter: getComputedStyle(element).filter,
          colors: [...new Set([...element.querySelectorAll('span[style]')].map(span => getComputedStyle(span).color))],
          background: getComputedStyle(element).backgroundColor,
        }));
        assert.match(facts.font, /^"?Geist Mono"?,/);
        assert.equal(facts.fontLoaded, true, 'self-hosted Mono font actually loaded');
        assert.equal(facts.filter, 'none');
        assert.ok(facts.colors.length >= 3, `real ${theme} syntax colors`);
        assert.equal(facts.background, theme === 'dark' ? 'rgb(42, 42, 55)' : 'rgb(236, 232, 222)');
        const luminance = color => color.match(/\d+/g).slice(0, 3).map(Number).map(value => {
          const channel = value / 255;
          return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
        }).reduce((sum, value, index) => sum + value * [0.2126, 0.7152, 0.0722][index], 0);
        const background = luminance(facts.background);
        for (const color of facts.colors) {
          const foreground = luminance(color);
          assert.ok((Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05) >= 4.5, `readable ${theme} code color ${color}`);
        }
        colors.push(facts.colors);
        if (width === 1440) await code.screenshot({path: `${output}/code-${theme}.png`});
      }
      assert.notDeepEqual(colors[0], colors[1], 'syntax colors switch with the theme');
      report.push({width});
    }
  }
  assert.deepEqual(errors, []);
  await writeFile(`${output}/report.json`, JSON.stringify({report, errors}, null, 2));
  console.log('PASS: Geist fonts loaded; real code highlighting in both themes; no page overflow.');
} finally {
  await browser.close();
}
