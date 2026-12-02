import {readFileSync} from 'node:fs';

const env = Object.fromEntries(readFileSync(new URL('../firebase.env.example', import.meta.url), 'utf8').split(/\r?\n/).filter(line => line.includes('=')).map(line => {
  const index = line.indexOf('=');
  return [line.slice(0, index), line.slice(index + 1)];
}));

if (!env.FIREBASE_API_KEY || !env.FIREBASE_PROJECT_ID) throw new Error('Firebase public config is incomplete');

const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${encodeURIComponent(env.FIREBASE_API_KEY)}`, {
  method: 'POST',
  headers: {'Content-Type': 'application/json'},
  body: JSON.stringify({email: 'unipilot-probe@example.invalid', password: 'dummy-password-never-valid', returnSecureToken: true}),
});
const result = await response.json();
const message = result.error?.message || 'unexpected response';
console.log(`HTTP ${response.status} ${message}`);
if (response.status !== 400 || !['INVALID_LOGIN_CREDENTIALS', 'EMAIL_NOT_FOUND'].includes(message)) process.exitCode = 1;
