// Where Playwright and Chrome are, for every test (v87). Change nothing here on a new machine: set environment
// variables instead.
//   PLAYWRIGHT = path to playwright's index.mjs (default: /opt/npm-tools/node_modules/playwright/index.mjs if it
//                exists, else the "playwright" package installed with `npm i playwright`)
//   CHROME     = path to Chrome (default: /usr/bin/google-chrome if it exists, else Playwright's own Chromium)
import fs from 'fs';
const P = process.env.PLAYWRIGHT || '/opt/npm-tools/node_modules/playwright/index.mjs';
const pw = fs.existsSync(P) ? await import(P) : await import('playwright');
export const { chromium, devices } = pw;
const C = process.env.CHROME || '/usr/bin/google-chrome';
export const CHROME = fs.existsSync(C) ? C : undefined;
