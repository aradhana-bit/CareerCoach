const { test } = require('node:test');
const assert = require('node:assert/strict');
const app = require('../server');

async function withServer(t, run) {
  const server = app.listen(0);
  t.after(() => new Promise((resolve, reject) => {
    server.close(error => error ? reject(error) : resolve());
  }));
  await new Promise(resolve => server.once('listening', resolve));
  return run(`http://127.0.0.1:${server.address().port}`);
}

test('returns 400 for malformed JSON request bodies', async t => {
  await withServer(t, async baseUrl => {
    const response = await fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: '{"email":'
    });
    assert.equal(response.status, 400);
    assert.deepEqual(await response.json(), { error: 'Invalid JSON payload.' });
  });
});

test('returns 413 when a JSON request body exceeds the configured limit', async t => {
  await withServer(t, async baseUrl => {
    const response = await fetch(baseUrl + '/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ data: 'x'.repeat(1024 * 1024 + 1) })
    });
    assert.equal(response.status, 413);
    assert.deepEqual(await response.json(), { error: 'Request body is too large.' });
  });
});
