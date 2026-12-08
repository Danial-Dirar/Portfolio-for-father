#!/usr/bin/env node
/**
 * Sets the admin password: writes ADMIN_PASSWORD_HASH (and ADMIN_SESSION_SECRET
 * if missing) into apps/api/.env. Restart the API afterwards.
 *
 *   pnpm --filter api admin:password            asks for the password
 *   ADMIN_PASSWORD=... pnpm --filter api admin:password   (for scripts)
 *
 * The hash format must match src/admin/password.ts.
 */
import { randomBytes, scrypt } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createInterface } from 'node:readline';

const envFile = resolve(import.meta.dirname, '../.env');

function ask(question) {
  return new Promise((done) => {
    const rl = createInterface({ input: process.stdin, output: process.stdout, terminal: true });
    // Hide what is typed.
    rl._writeToOutput = (s) => rl.output.write(s.startsWith(question) ? s : '');
    rl.question(question, (answer) => {
      rl.close();
      process.stdout.write('\n');
      done(answer);
    });
  });
}

let password = process.env.ADMIN_PASSWORD;
if (!password) {
  if (!process.stdin.isTTY) {
    console.error('Run this in a terminal, or pass the password in ADMIN_PASSWORD.');
    process.exit(1);
  }
  password = await ask('New admin password: ');
  const again = await ask('Type it again: ');
  if (password !== again) {
    console.error('The two passwords are different. Nothing changed.');
    process.exit(1);
  }
}
if (password.length < 10) {
  console.error('Use at least 10 characters. Nothing changed.');
  process.exit(1);
}

const N = 2 ** 15, r = 8, p = 1;
const salt = randomBytes(16);
const key = await new Promise((done, fail) =>
  scrypt(password.normalize('NFKC'), salt, 32, { N, r, p, maxmem: 256 * N * r }, (err, k) => (err ? fail(err) : done(k))),
);
const hash = ['scrypt', N, r, p, salt.toString('base64url'), key.toString('base64url')].join(':');

let env = existsSync(envFile) ? readFileSync(envFile, 'utf8') : '';
const set = (name, value) => {
  const line = `${name}=${value}`;
  const re = new RegExp(`^${name}=.*$`, 'm');
  env = re.test(env) ? env.replace(re, line) : `${env}${env && !env.endsWith('\n') ? '\n' : ''}${line}\n`;
};
set('ADMIN_PASSWORD_HASH', hash);
if (!/^ADMIN_SESSION_SECRET=.{32,}$/m.test(env)) set('ADMIN_SESSION_SECRET', randomBytes(32).toString('base64url'));
writeFileSync(envFile, env, { mode: 0o600 });
console.log(`Saved to ${envFile}. Restart the API so it takes effect; anyone signed in is signed out.`);
