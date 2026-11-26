// Genera las imágenes para el portfolio a partir de la app real.
// Uso: con la app servida en http://localhost:4173 (npm run preview) y los bocetos
// en http://localhost:4180, ejecutar: node scripts/capturas.mjs
import puppeteer from 'puppeteer-core';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import path from 'node:path';

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const APP = 'http://localhost:4173/';
const BOCETOS = 'http://localhost:4180/';
const OUT = path.resolve('portfolio');
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await puppeteer.launch({ executablePath: CHROME, headless: true });

async function appShots(scheme, label) {
  const dir = path.join(OUT, 'pantallas');
  await mkdir(dir, { recursive: true });
  const ctx = await browser.createBrowserContext(); // datos vacíos en cada pasada
  const page = await ctx.newPage();
  await page.setViewport({ width: 390, height: 844, deviceScaleFactor: 3, isMobile: true, hasTouch: true });
  await page.emulateMediaFeatures([{ name: 'prefers-color-scheme', value: scheme }]);
  const shot = async (n, name) => {
    await page.evaluate(() => document.fonts.ready);
    await wait(250);
    await page.screenshot({ path: path.join(dir, `${label} ${n} ${name}.png`) });
  };
  const click = async (sel) => {
    await page.waitForSelector(sel);
    await page.click(sel);
    await wait(350);
  };
  const clickText = async (text) => {
    await page.evaluate((t) => [...document.querySelectorAll('button,a')].find((b) => b.textContent.trim() === t).click(), text);
    await wait(350);
  };

  await page.goto(APP + '#/', { waitUntil: 'networkidle0' });
  await shot('01', 'primer alumno');

  await page.goto(APP + '#/ajustes', { waitUntil: 'networkidle0' });
  await click('.switch');
  await shot('06', 'ajustes');

  await page.goto(APP + '#/', { waitUntil: 'networkidle0' });
  await wait(300);
  // Pide una guía para Colibrí y acepta la primera propuesta, para que la lista muestre su aviso.
  await click('.row');
  await clickText('Ver un ejemplo de guía');
  await wait(900);
  await page.evaluate(() => [...document.querySelectorAll('.prop')[0].querySelectorAll('button')].find((b) => b.textContent.trim() === 'Aceptar').click());
  await wait(300);
  await page.goto(APP + '#/', { waitUntil: 'networkidle0' });
  await wait(300);
  await shot('02', 'lista de alumnos');

  await click('.row');
  await shot('03', 'ficha con la guia');
  await click('#tab-historial');
  await shot('04', 'ficha con el historial');

  await click('.fab');
  await page.type('textarea', 'Canción de cinco notas con las dos manos.');
  await shot('05', 'registrar clase');

  await ctx.close();
}

async function pageShot(url, file, width = 1100) {
  const page = await browser.newPage();
  await page.setViewport({ width, height: 900, deviceScaleFactor: 2 });
  await page.goto(url, { waitUntil: 'networkidle0' });
  await page.evaluate(() => document.fonts.ready);
  await wait(300);
  await page.screenshot({ path: file, fullPage: true });
  await page.close();
}

await appShots('light', 'Claro');
await appShots('dark', 'Oscuro');

const expl = path.join(OUT, 'exploracion visual');
await mkdir(expl, { recursive: true });
await pageShot(BOCETOS + 'direcciones.html', path.join(expl, '1 Tres direcciones iniciales.png'));
await pageShot(BOCETOS + 'estandar.html', path.join(expl, '2 Estilos estandar iPhone y Android.png'));
await pageShot(BOCETOS + 'opciones.html', path.join(expl, '3 Cuatro opciones con base en ui-ux-pro-max.png'));

await pageShot(pathToFileURL(path.join(OUT, 'fuentes', 'mapa de navegacion.html')).href, path.join(OUT, 'Mapa de navegacion.png'), 1200);

await browser.close();
console.log('Listo:', OUT);
