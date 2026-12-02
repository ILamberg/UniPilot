import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import {DatabaseSync} from 'node:sqlite';
import worker from '../dist/server/index.js';

const sqlite = new DatabaseSync(':memory:');
sqlite.exec('PRAGMA foreign_keys=ON');
for (const name of (await fs.readdir('drizzle')).filter(name => name.endsWith('.sql')).sort()) {
  sqlite.exec(await fs.readFile(`drizzle/${name}`, 'utf8'));
}
function stmt(sql, args = []) {
  return {
    bind(...values) { return stmt(sql, values); },
    async first() { return sqlite.prepare(sql).get(...args) || null; },
    async all() { return {results: sqlite.prepare(sql).all(...args)}; },
    async run() { return {success: true, meta: sqlite.prepare(sql).run(...args)}; },
  };
}
const DB = {
  prepare: sql => stmt(sql),
  async batch(statements) {
    sqlite.exec('BEGIN');
    try {
      const results = [];
      for (const statement of statements) results.push(await statement.run());
      sqlite.exec('COMMIT');
      return results;
    } catch (error) {
      sqlite.exec('ROLLBACK');
      throw error;
    }
  },
};
const env = {DB, APP_MODE: 'development', BUCKET: {put: async () => {}}};
let cookie = '';
async function call(action, body, status = 200) {
  const response = await worker.fetch(new Request(`http://localhost/api/${action}`, {
    method: body === undefined ? 'GET' : 'POST',
    headers: {cookie, 'Content-Type': 'application/json'},
    ...(body === undefined ? {} : {body: JSON.stringify(body)}),
  }), env);
  const result = await response.json();
  assert.equal(response.status, status, `${action}: ${JSON.stringify(result)}`);
  if (response.headers.get('set-cookie')) cookie = response.headers.get('set-cookie').split(';')[0];
  return result;
}

const student = {name: 'Preview Student', email: 'preview-student@example.invalid', password: 'LongPassword123!', role: 'student'};
const signup = await call('signup', student, 201);
const verificationPrompt = await call('login', student);
assert.equal(verificationPrompt.verificationRequired, true);
assert(verificationPrompt.developmentEmail.token);
await call('verify', {token: signup.developmentEmail.token}, 400);
await call('verify', {token: verificationPrompt.developmentEmail.token});
await call('login', student);
assert.equal((await call('account-status')).active, true);
assert.equal((await call('state')).user.email, student.email);

const graduate = {name: 'Preview Graduate', email: 'preview-graduate@example.invalid', password: 'LongPassword123!', role: 'graduate'};
const graduateSignup = await call('signup', graduate, 201);
await call('verify', {token: graduateSignup.developmentEmail.token});
sqlite.prepare("UPDATE users SET accountStatus='registered' WHERE email=?").run(graduate.email);
await call('login', graduate);
assert.equal((await call('account-status')).active, true);
sqlite.prepare("UPDATE users SET accountStatus='identity_pending' WHERE email=?").run(graduate.email);
assert.equal((await call('account-status')).active, true);
assert.equal((await call('state')).user.role, 'graduate');

const employer = {name: 'Preview Employer', email: 'preview-employer@example.invalid', password: 'LongPassword123!', role: 'employer', companyName: 'Preview Co', verificationDetails: 'Review pending'};
const employerSignup = await call('signup', employer, 201);
await call('verify', {token: employerSignup.developmentEmail.token});
await call('login', employer);
assert.equal((await call('account-status')).accountStatus, 'identity_pending');
await call('state', undefined, 403);

console.log('PASS: development individual signup opens workspace after token; legacy/pending accounts recover; organization stays pending');
sqlite.close();
