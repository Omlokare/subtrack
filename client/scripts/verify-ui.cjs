const { chromium, expect } = require('@playwright/test');
const { spawn } = require('node:child_process');
const { randomUUID } = require('node:crypto');
const fs = require('node:fs/promises');
const path = require('node:path');
const mongoose = require('../../server/node_modules/mongoose');

const root = path.resolve(__dirname, '../..');
const dbName = `subtrack_ui_test_${randomUUID().replaceAll('-', '')}`;
const mongo = process.env.MONGO_TEST_URI || 'mongodb://127.0.0.1:27017';
const uri = new URL(mongo);
uri.pathname = `/${dbName}`;
const children = [];

function launch(args, cwd, env) {
  const child = spawn(process.execPath, args, { cwd, env: { ...process.env, ...env }, stdio: ['ignore', 'pipe', 'pipe'] });
  children.push(child);
  child.stderr.on('data', chunk => process.stderr.write(chunk));
  child.stdout.resume();
  return child;
}

async function waitFor(url, child) {
  const deadline = Date.now() + 30000;
  while (Date.now() < deadline) {
    if (child.exitCode !== null) throw new Error('A test server stopped before it became ready');
    try { if ((await fetch(url)).ok) return; } catch {}
    await new Promise(resolve => setTimeout(resolve, 250));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function main() {
  let browser;
  try {
    const backend = launch(['src/server.js'], path.join(root, 'server'), { PORT: '51241', MONGO_URI: uri.toString() });
    await waitFor('http://127.0.0.1:51241/api/health', backend);
    const frontend = launch(['node_modules/vite/bin/vite.js', '--host', '127.0.0.1', '--port', '51242', '--strictPort'],
      path.join(root, 'client'), { API_TARGET: 'http://127.0.0.1:51241' });
    await waitFor('http://127.0.0.1:51242', frontend);
    browser = await chromium.launch({ channel: 'chrome', headless: true });
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, deviceScaleFactor: 1 });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto('http://127.0.0.1:51242');
    await expect(page.getByRole('heading', { name: 'Subscription overview' })).toBeVisible();
    await page.getByRole('button', { name: 'Load sample data' }).click();
    await expect(page.getByText('Netflix', { exact: true }).first()).toBeVisible();
    await expect(page.getByText('Sample subscriptions added')).toBeVisible();
    if (process.env.CAPTURE_SCREENSHOT === '1') {
      const directory = path.join(root, 'docs', 'screenshots');
      await fs.mkdir(directory, { recursive: true });
      await page.getByRole('status').waitFor({ state: 'hidden' });
      await page.screenshot({ path: path.join(directory, 'overview.png'), fullPage: true });
    }
    await page.getByRole('button', { name: 'Add subscription' }).click();
    const dialog = page.getByRole('dialog');
    await dialog.getByLabel('Subscription name').fill('Browser test');
    await dialog.getByLabel('Amount').fill('299');
    await dialog.getByRole('button', { name: 'Add subscription' }).click();
    await expect(dialog).toHaveCount(0);
    await page.getByRole('button', { name: 'Subscriptions', exact: true }).click();
    await page.getByRole('textbox', { name: 'Search subscriptions' }).fill('Browser test');
    await page.getByRole('button', { name: 'Pause Browser test' }).click();
    await expect(page.getByRole('table').getByText('Paused', { exact: true })).toBeVisible();
    await page.getByRole('button', { name: 'Edit Browser test' }).click();
    await dialog.getByLabel('Amount').fill('399');
    await dialog.getByRole('button', { name: 'Save changes' }).click();
    await expect(dialog).toHaveCount(0);
    await page.getByRole('button', { name: 'Delete Browser test' }).click();
    await dialog.getByRole('button', { name: 'Delete subscription' }).click();
    await expect(page.getByText('No subscriptions to show')).toBeVisible();
    await page.getByRole('button', { name: 'Renewals', exact: true }).click();
    await expect(page.getByRole('heading', { name: 'Renewal schedule' })).toBeVisible();
    if (errors.length) throw new Error(errors.join('\n'));
    console.log('Browser workflows passed');
  } finally {
    if (browser) await browser.close();
    for (const child of children) child.kill();
    if (dbName.startsWith('subtrack_ui_test_')) {
      await mongoose.connect(uri.toString(), { dbName, serverSelectionTimeoutMS: 5000 });
      try { if (mongoose.connection.name === dbName) await mongoose.connection.dropDatabase(); }
      finally { await mongoose.disconnect(); }
    }
  }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
