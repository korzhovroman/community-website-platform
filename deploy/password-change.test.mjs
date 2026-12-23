import test from 'node:test';
import assert from 'node:assert/strict';
import { loadServer } from './load-server.mjs';
const loadRoute = () => loadServer(new URL('../app/api/auth/password/route.ts', import.meta.url), { './smtp/server': { getSmtp: async () => ({ enabled: false }) } });
const values = { currentPassword: 'old-password-123', newPassword: 'new-password-456', confirmPassword: 'new-password-456' };
function fixture(t, options = {}) {
  const originalFetch = globalThis.fetch;
  const oldEnv = Object.fromEntries(['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'].map(key => [key, process.env[key]]));
  Object.assign(process.env, { SUPABASE_URL: 'https://auth.test', SUPABASE_ANON_KEY: 'public-anon-key', SUPABASE_SERVICE_ROLE_KEY: 'private-service-key' });
  t.after(() => { globalThis.fetch = originalFetch; for (const [key, value] of Object.entries(oldEnv)) { if (value === undefined) delete process.env[key]; else process.env[key] = value; } });
  const role = options.role ?? 'author';
  const user = { id: '11111111-1111-4111-8111-111111111111', email: 'editor@church-test.example.invalid', app_metadata: { church_role: role, church_disabled: options.disabled ?? false } };
  const calls = [];
  globalThis.fetch = async (url, init = {}) => {
    const path = new URL(url).pathname + new URL(url).search;
    calls.push({ path, ...init });
    assert.ok(!JSON.stringify(init).includes('private-service-key'), 'password flow never sends service role');
    if (path === '/auth/v1/user' && (!init.method || init.method === 'GET')) return options.expired ? Response.json({}, { status: 401 }) : Response.json(user);
    if (path === '/auth/v1/token?grant_type=password') {
      if (options.signIn) return options.signIn();
      if (options.wrongPassword) return Response.json({ error_code: 'invalid_credentials', message: 'SECRET-UPSTREAM' }, { status: 400 });
      return Response.json({ access_token: 'fresh-user-token', refresh_token: 'fresh-refresh-token', user: { ...user, id: options.otherUser ? '22222222-2222-4222-8222-222222222222' : user.id } });
    }
    if (path === '/auth/v1/user' && init.method === 'PUT') {
      assert.equal(init.headers.authorization, 'Bearer fresh-user-token');
      const body = JSON.parse(init.body);
      assert.deepEqual(body, { password: values.newPassword, current_password: values.currentPassword });
      if (options.update) return options.update();
      return Response.json(user);
    }
    if (path.startsWith('/auth/v1/logout')) return new Response(null, { status: options.logoutFail ? 503 : 204 });
    throw new Error('Unexpected Auth call ' + path);
  };
  const route = loadRoute();
  const request = (body = values, headers = {}) => new Request('https://church.test/api/auth/password', { method: 'POST', headers: { 'content-type': 'application/json', authorization: 'Bearer existing-token', origin: 'https://church.test', host: 'church.test', ...headers }, body: typeof body === 'string' ? body : JSON.stringify(body) });
  return { calls, route, request };
}

test('author and administrator change their own password and receive no tokens or secrets', async t => {
  for (const role of ['author', 'administrator']) await t.test(role, async t => {
    const f = fixture(t, { role });
    const response = await f.route.POST(f.request());
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), { changed: true, sessionsRevoked: true });
    assert.equal(response.headers.get('cache-control'), 'private, no-store');
    for (const name of ['news_author_session', 'church_session']) assert.ok(response.headers.getSetCookie().some(cookie => cookie.startsWith(name + '=;') && cookie.includes('Max-Age=0') && cookie.includes('Secure')));
    const signIn = f.calls.find(call => call.path.includes('grant_type=password'));
    assert.deepEqual(JSON.parse(signIn.body), { email: 'editor@church-test.example.invalid', password: values.currentPassword });
    assert.ok(f.calls.some(call => call.path === '/auth/v1/logout?scope=global'));
  });
});
test('anonymous and cookie-only requests never reach Supabase', async t => {
  const f = fixture(t);
  for (const headers of [{ authorization: '' }, { authorization: '', cookie: 'news_author_session=stolen' }]) assert.equal((await f.route.POST(f.request(values, headers))).status, 401);
  assert.equal(f.calls.length, 0);
});
test('cross-origin and cross-site requests are rejected before checking credentials', async t => {
  const f = fixture(t);
  for (const headers of [{ origin: 'https://evil.test' }, { origin: 'null' }, { 'sec-fetch-site': 'cross-site' }]) assert.equal((await f.route.POST(f.request(values, headers))).status, 403);
  assert.equal(f.calls.length, 0);
});
test('disabled, expired and ordinary user accounts cannot change a password through the editorial endpoint', async t => {
  for (const options of [{ disabled: true }, { expired: true }, { role: 'user' }]) await t.test(JSON.stringify(options), async t => {
    const f = fixture(t, options);
    assert.equal((await f.route.POST(f.request())).status, 401);
    assert.equal(f.calls.filter(call => call.method === 'PUT' || call.path.includes('grant_type')).length, 0);
  });
});
test('mismatch, reused/short/long passwords and injected account selectors are rejected without writes', async t => {
  const f = fixture(t);
  for (const body of [null, [], { ...values, confirmPassword: 'different' }, { ...values, newPassword: 'short', confirmPassword: 'short' }, { ...values, currentPassword: '' }, { ...values, newPassword: 'x'.repeat(129), confirmPassword: 'x'.repeat(129) }, { ...values, newPassword: values.currentPassword, confirmPassword: values.currentPassword }, { ...values, userId: 'other' }, { ...values, email: 'other@church-test.example.invalid' }, { ...values, app_metadata: { church_role: 'administrator' } }]) assert.equal((await f.route.POST(f.request(body))).status, 400);
  assert.equal(f.calls.filter(call => call.method === 'PUT' || call.path.includes('grant_type')).length, 0);
});
test('malformed JSON, wrong content type and oversized bodies are rejected', async t => {
  const f = fixture(t);
  assert.equal((await f.route.POST(f.request('{'))).status, 400);
  assert.equal((await f.route.POST(f.request(values, { 'content-type': 'text/plain' }))).status, 415);
  assert.equal((await f.route.POST(f.request('x'.repeat(4097)))).status, 413);
  assert.equal((await f.route.POST(f.request(values, { 'content-length': '5000' }))).status, 413);
});
test('incorrect current password cannot update the account and upstream details stay private', async t => {
  const f = fixture(t, { wrongPassword: true });
  const response = await f.route.POST(f.request());
  assert.equal(response.status, 400);
  const text = await response.text();
  assert.ok(!text.includes('SECRET-UPSTREAM'));
  assert.ok(!f.calls.some(call => call.method === 'PUT'));
});
test('a different account returned by reauthentication is rejected before any password write', async t => {
  const f = fixture(t, { otherUser: true });
  assert.equal((await f.route.POST(f.request())).status, 401);
  assert.ok(!f.calls.some(call => call.method === 'PUT'));
});
test('Auth rate limits and password policy failures remain distinguishable', async t => {
  const f = fixture(t, { update: () => Response.json({ code: 'weak_password', message: 'SECRET-UPSTREAM' }, { status: 422 }) });
  const response = await f.route.POST(f.request());
  assert.equal(response.status, 400); assert.ok(!(await response.text()).includes('SECRET-UPSTREAM'));
  assert.ok(f.calls.some(call => call.path === '/auth/v1/logout?scope=local'), 'temporary reauthentication session is closed after a rejected update');
});
test('a transport failure during the write warns that the result is unconfirmed', async t => {
  const f = fixture(t, { update: () => { throw new Error('SECRET-UPSTREAM'); } });
  const response = await f.route.POST(f.request());
  assert.equal(response.status, 503);
  const body = await response.json(); assert.equal(body.unconfirmed, true); assert.ok(!JSON.stringify(body).includes('SECRET-UPSTREAM'));
});
test('password success remains success if global logout fails', async t => {
  const f = fixture(t, { logoutFail: true });
  const response = await f.route.POST(f.request());
  assert.equal(response.status, 200);assert.deepEqual(await response.json(), { changed: true, sessionsRevoked: false });
});
test('only five attempts per account are permitted per window', async t => {
  const f = fixture(t, { wrongPassword: true });
  for (let i = 0; i < 5; i++) assert.equal((await f.route.POST(f.request())).status, 400);
  const response = await f.route.POST(f.request());
  assert.equal(response.status, 429); assert.ok(Number(response.headers.get('retry-after')) > 0);
  assert.equal(f.calls.filter(call => call.path.includes('grant_type')).length, 5);
});
test('concurrent password changes for the same account are refused before a second credential check', async t => {
  let release, started;
  const ready = new Promise(resolve => { started = resolve; });
  const f = fixture(t, { signIn: () => new Promise(resolve => { release = () => resolve(Response.json({}, { status: 400 })); started(); }) });
  const first = f.route.POST(f.request());
  await Promise.race([ready, first.then(() => { throw new Error('Request ended before credential check'); })]);
  try { assert.equal((await f.route.POST(f.request())).status, 409); }
  finally { release(); await first; }
});

test('upstream throttling is returned as 429 with Retry-After', async t => {
  const f = fixture(t, { signIn: () => Response.json({}, { status: 429 }) });
  const response = await f.route.POST(f.request());
  assert.equal(response.status, 429); assert.ok(Number(response.headers.get('retry-after')) > 0);
  assert.ok(!f.calls.some(call => call.method === 'PUT'));
});
test('an Auth 5xx during password update is an unconfirmed result', async t => {
  const f = fixture(t, { update: () => Response.json({}, { status: 503 }) });
  const response = await f.route.POST(f.request());
  assert.equal(response.status, 503);assert.equal((await response.json()).unconfirmed, true);
});
test('password spaces are preserved; the authenticated email is taken from Auth', async t => {
  const f = fixture(t, { signIn: () => Response.json({}, { status: 400 }) });
  await f.route.POST(f.request({ ...values, currentPassword: ' old-password-123 ' }));
  const signIn = f.calls.find(call => call.path.includes('grant_type'));
  assert.deepEqual(JSON.parse(signIn.body), { email: 'editor@church-test.example.invalid', password: ' old-password-123 ' });
});
