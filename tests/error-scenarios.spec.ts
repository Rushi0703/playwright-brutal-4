import { test, expect } from '@playwright/test';

// ─────────────────────────────────────────────
//  Helper: get a valid DummyJSON JWT once
// ─────────────────────────────────────────────
async function getDJToken(request: any): Promise<string> {
  const res = await request.post('https://dummyjson.com/auth/login', {
    data: { username: 'emilys', password: 'emilyspass', expiresInMins: 30 },
  });
  const body = await res.json();
  return body.accessToken as string;
}

// ─────────────────────────────────────────────
//  Error Scenarios
// ─────────────────────────────────────────────
test.describe('Error Scenarios', () => {

  // ── A  HTTPBin status codes ──────────────────

  test('@smoke GET /status/200 returns 200', async ({ request, page }) => {
    const res = await request.get('https://httpbin.org/status/200');
    expect(res.status()).toBe(200);
    const body = await res.text();
    expect(body.length).toBeLessThanOrEqual(5);   // body is empty / near-empty
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">
Status: ${s.status}  Body length: ${s.len}  ✅ PASS</pre>`;
    }, { status: res.status(), len: body.length });
    await page.screenshot({ path: 'screenshots/A-status-200.png', fullPage: true });
  });

  test('@smoke GET /status/400 returns 400', async ({ request, page }) => {
    const res = await request.get('https://httpbin.org/status/400');
    expect(res.status()).toBe(400);
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
    }, res.status());
    await page.screenshot({ path: 'screenshots/A-status-400.png', fullPage: true });
  });

  test('@smoke GET /status/404 returns 404', async ({ request, page }) => {
    const res = await request.get('https://httpbin.org/status/404');
    expect(res.status()).toBe(404);
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
    }, res.status());
    await page.screenshot({ path: 'screenshots/A-status-404.png', fullPage: true });
  });

  test('@smoke GET /status/500 returns 500', async ({ request, page }) => {
    const res = await request.get('https://httpbin.org/status/500');
    expect(res.status()).toBe(500);
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
    }, res.status());
    await page.screenshot({ path: 'screenshots/A-status-500.png', fullPage: true });
  });

  test('@smoke GET /status/422 returns 422', async ({ request, page }) => {
    const res = await request.get('https://httpbin.org/status/422');
    expect(res.status()).toBe(422);
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
    }, res.status());
    await page.screenshot({ path: 'screenshots/A-status-422.png', fullPage: true });
  });

  // ── F–G  DummyJSON 401s ──────────────────────

  test('DummyJSON /auth/me without token returns 401', async ({ request, page }) => {
    const res = await request.get('https://dummyjson.com/auth/me');
    expect(res.status()).toBe(401);
    const body = await res.json();
    console.log('No-token 401 body:', JSON.stringify(body));
    expect(body).toHaveProperty('message');
    await page.goto('about:blank');
    await page.evaluate((b) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
Status: 401  message: "${b}"  ✅ PASS</pre>`;
    }, body.message);
    await page.screenshot({ path: 'screenshots/F-no-token-401.png', fullPage: true });
  });

  test('DummyJSON /auth/me with wrong token returns 401', async ({ request, page }) => {
    const res = await request.get('https://dummyjson.com/auth/me', {
      headers: { Authorization: 'Bearer FAKEJWT.FAKE.FAKE' },
    });
    expect(res.status()).toBe(401);
    const body = await res.json();
    console.log('Wrong-token 401 body:', JSON.stringify(body));
    expect(body).toHaveProperty('message');
    await page.goto('about:blank');
    await page.evaluate((b) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
Status: 401  message: "${b}"  ✅ PASS</pre>`;
    }, body.message);
    await page.screenshot({ path: 'screenshots/G-wrong-token-401.png', fullPage: true });
  });

  // ── H–I  DummyJSON 400s ──────────────────────

  test('DummyJSON login with empty credentials returns 400', async ({ request, page }) => {
    const res = await request.post('https://dummyjson.com/auth/login', {
      data: { username: '', password: '' },
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    console.log('Empty-creds 400 body:', JSON.stringify(body));
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
    }, res.status());
    await page.screenshot({ path: 'screenshots/H-empty-creds-400.png', fullPage: true });
  });

  test('DummyJSON login with missing password field returns 400', async ({ request, page }) => {
    const res = await request.post('https://dummyjson.com/auth/login', {
      data: { username: 'emilys' },   // no password key
    });
    expect(res.status()).toBe(400);
    const body = await res.json();
    console.log('Missing-password 400 body:', JSON.stringify(body));
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
    }, res.status());
    await page.screenshot({ path: 'screenshots/I-missing-password-400.png', fullPage: true });
  });

  // ── J  JSONPlaceholder /posts/0  (document actual) ──

  test('JSONPlaceholder GET /posts/0 — document actual response', async ({ request, page }) => {
    const res = await request.get('https://jsonplaceholder.typicode.com/posts/0');
    const status = res.status();
    let bodyText = await res.text();
    // FINDING: JSONPlaceholder returns 404 for /posts/0 (IDs start at 1)
    console.log(`FINDING /posts/0: status=${status}  body=${bodyText}`);
    // Assert the ACTUAL: it can be 200 (empty object {}) or 404
    expect([200, 404]).toContain(status);
    await page.goto('about:blank');
    await page.evaluate(({ s, b }) => {
      document.body.innerHTML = `
        <pre style="font:14px monospace;padding:20px;background:#fff8dc">
FINDING: GET /posts/0
Status : ${s}
Body   : ${b}
📌 JSONPlaceholder returns ${s} for /posts/0 (IDs start at 1).
✅ Documented as finding.</pre>`;
    }, { s: status, b: bodyText.slice(0, 200) });
    await page.screenshot({ path: 'screenshots/J-posts-0-finding.png', fullPage: true });
  });

  // ── K  /posts/999 ────────────────────────────

  test('JSONPlaceholder GET /posts/999 — boundary', async ({ request, page }) => {
    const res = await request.get('https://jsonplaceholder.typicode.com/posts/999');
    expect(res.status()).toBe(404);
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
    }, res.status());
    await page.screenshot({ path: 'screenshots/K-posts-999-404.png', fullPage: true });
  });

  // ── L  /posts/100 ────────────────────────────

  test('JSONPlaceholder GET /posts/100 — last valid', async ({ request, page }) => {
    const res = await request.get('https://jsonplaceholder.typicode.com/posts/100');
    expect(res.status()).toBe(200);
    const body = await res.json();
    expect(body.id).toBe(100);
    await page.goto('about:blank');
    await page.evaluate((b) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
Status: 200  id: ${b.id}  title: "${b.title}"  ✅ PASS</pre>`;
    }, body);
    await page.screenshot({ path: 'screenshots/L-posts-100-valid.png', fullPage: true });
  });

  // ── M  /posts/101 ────────────────────────────

  test('JSONPlaceholder GET /posts/101 — beyond last', async ({ request, page }) => {
    const res = await request.get('https://jsonplaceholder.typicode.com/posts/101');
    expect(res.status()).toBe(404);
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
    }, res.status());
    await page.screenshot({ path: 'screenshots/M-posts-101-404.png', fullPage: true });
  });

  // ── N  RestCountries invalid name ────────────

  test('RestCountries invalid country name returns 404', async ({ request, page }) => {
    const res = await request.get('https://restcountries.com/v3.1/name/zzzzzznotacountry');
    expect(res.status()).toBe(404);
    await page.goto('about:blank');
    await page.evaluate((s) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
    }, res.status());
    await page.screenshot({ path: 'screenshots/N-restcountries-404.png', fullPage: true });
  });

  // ── O  Open-Meteo missing params ─────────────

  test('Open-Meteo missing required param — document actual', async ({ request, page }) => {
    const res = await request.get('https://api.open-meteo.com/v1/forecast');
    const status = res.status();
    const body = await res.json();
    console.log(`FINDING Open-Meteo no-params: status=${status}  body=${JSON.stringify(body)}`);
    // API returns 400 with a descriptive error when lat/lon are missing
    expect(status).not.toBe(200);
    await page.goto('about:blank');
    await page.evaluate(({ s, b }) => {
      document.body.innerHTML = `
        <pre style="font:14px monospace;padding:20px;background:#fff8dc">
FINDING: GET /v1/forecast (no lat/lon)
Status : ${s}
Body   : ${JSON.stringify(b, null, 2)}
📌 Open-Meteo returns ${s} with error message when required params absent.
✅ Documented as finding.</pre>`;
    }, { s: status, b: body });
    await page.screenshot({ path: 'screenshots/O-open-meteo-missing-params.png', fullPage: true });
  });

});
