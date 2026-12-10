// Release checks: no secrets, nothing local committed, and every file the pages refer to exists.
import { readFile, readdir, access } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import assert from 'node:assert/strict';
import { validateBank } from '../public/bank/index.mjs';

const scan = async dir => {
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const path = dir + '/' + entry.name;
    if (entry.isDirectory()) await scan(path);
    else if (/\.(mjs|js|json|md|txt|html|css|yml)$/.test(path)) {
      const text = await readFile(path, 'utf8');
      assert.ok(!/gh[pousr]_[A-Za-z0-9]{30,}|AKIA[A-Z0-9]{16}|-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/.test(text), 'Sensitive material in ' + path);
    }
  }
};
for (const dir of ['src', 'public', 'scripts', 'tests', '.github']) await scan(dir);
assert.equal(execFileSync('git', ['ls-files', 'local', 'dist']).toString(), '', 'local/ and dist/ must never be committed');
for (const page of ['index.html', 'guide.html', 'faq.html', 'about.html', 'privacy.html']) {
  const html = await readFile('dist/' + page, 'utf8');
  for (const [, path] of html.matchAll(/(?:src|href)="((?!https?:|mailto:|#|\.\/)[^"]+)"/g)) await access('dist/' + path);
}
validateBank();
console.log(JSON.stringify({ ok: true, localOnlyKeptOut: true }));
