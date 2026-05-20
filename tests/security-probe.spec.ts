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
//  Security Probe Tests
// ─────────────────────────────────────────────
test.describe('Security Probe', () => {

  // ── A  HTTPBin echoes headers unchanged ──────

  test('HTTPBin echoes EXACTLY what headers we send', async ({ request, page }) => {
    const uniqueId = Math.random().toString(36).slice(2);
    const sentHeaders = {
      'X-Attack-Test': 'alert(1)',
      'X-SQL-Test': "' OR 1=1 --",
      'X-Large-Header': 'A'.repeat(500),
      'Authorization': 'Bearer PROBETOKEN',
      'X-Custom-ID': uniqueId,
    };

    const res = await request.get('https://httpbin.org/headers', { headers: sentHeaders });
    expect(res.status()).toBe(200);
    const body = await res.json();

    // httpbin returns headers under body.headers with Title-Case keys
    const echo = body.headers as Record<string, string>;
    console.log('Echoed headers:', JSON.stringify(echo, null, 2));

    // Assert all 5 headers echoed back UNCHANGED
    expect(echo['X-Attack-Test']).toBe('alert(1)');
    expect(echo['X-Sql-Test']).toBe("' OR 1=1 --");
    expect(echo['X-Large-Header']).toBe('A'.repeat(500));
    expect(echo['Authorization']).toBe('Bearer PROBETOKEN');
    expect(echo['X-Custom-Id']).toBe(uniqueId);

    // XSS string is echoed as a LITERAL string (not executed)
    expect(echo['X-Attack-Test']).not.toContain('<script>');
    expect(echo['X-Attack-Test']).toBe('alert(1)');  // unchanged literal

    await page.goto('about:blank');
    await page.evaluate((h) => {
      document.body.innerHTML = `<pre style="font:13px monospace;padding:20px;white-space:pre-wrap">
HTTPBin Header Echo Audit
X-Attack-Test  : "${h['X-Attack-Test']}"  ✅ (literal, not executed)
X-Sql-Test     : "${h['X-Sql-Test']}"  ✅
X-Large-Header : ${h['X-Large-Header']?.length} chars echoed  ✅
Authorization  : "${h['Authorization']}"  ✅
X-Custom-Id    : "${h['X-Custom-Id']}"  ✅
Result: ALL 5 HEADERS ECHOED UNCHANGED ✅</pre>`;
    }, echo);
    await page.screenshot({ path: 'screenshots/S-A-header-echo.png', fullPage: true });
  });

  // ── B  DummyJSON /auth/me headers audit ──────

  test('DummyJSON /auth/me headers audit', async ({ request, page }) => {
    const token = await getDJToken(request);
    const res = await request.get('https://dummyjson.com/auth/me', {
      headers: { Authorization: `Bearer ${token}` },
    });
    expect(res.status()).toBe(200);

    const headers = res.headers();
    console.log('DummyJSON /auth/me response headers:', JSON.stringify(headers, null, 2));

    // Content-Type must contain application/json
    expect(headers['content-type']).toContain('application/json');

    // CORS header must be present
    const corsHeader = headers['access-control-allow-origin'];
    expect(corsHeader).toBeTruthy();
    expect(
      corsHeader === '*' || corsHeader.length > 0
    ).toBe(true);

    await page.goto('about:blank');
    await page.evaluate(({ ct, cors }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
DummyJSON /auth/me Response Headers Audit
Content-Type              : "${ct}"  ✅ (contains application/json)
Access-Control-Allow-Origin: "${cors}"  ✅ (present)
Result: PASS</pre>`;
    }, { ct: headers['content-type'], cors: corsHeader });
    await page.screenshot({ path: 'screenshots/S-B-dummyjson-headers-audit.png', fullPage: true });
  });

  // ── C  Content-Type negotiation ──────────────

  test('Content-Type negotiation — JSON always returned', async ({ request, page }) => {
    const res = await request.get('https://dummyjson.com/products/1', {
      headers: { Accept: 'application/xml' },
    });
    expect(res.status()).toBe(200);

    const ct = res.headers()['content-type'];
    console.log(`Content-Type when Accept:xml sent: ${ct}`);

    // FINDING: DummyJSON ignores Accept header and always returns JSON
    expect(ct).toContain('application/json');

    await page.goto('about:blank');
    await page.evaluate(({ ct }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px;background:#fff8dc">
Content-Type Negotiation Finding
Request Accept   : application/xml
Response Content-Type: "${ct}"
📌 FINDING: DummyJSON ignores the Accept header.
   Even when client requests XML, server always returns application/json.
   This is documented behaviour — not a bug, but worth noting for API consumers.
✅ Content-Type contains 'application/json' — PASS</pre>`;
    }, { ct });
    await page.screenshot({ path: 'screenshots/S-C-content-type-negotiation.png', fullPage: true });
  });

  // ── D  CORS header on DummyJSON ───────────────

  test('CORS header present on DummyJSON response', async ({ request, page }) => {
    const res = await request.get('https://dummyjson.com/products/1');
    expect(res.status()).toBe(200);

    const cors = res.headers()['access-control-allow-origin'];
    console.log('CORS header:', cors);
    expect(cors).toBeTruthy();

    await page.goto('about:blank');
    await page.evaluate(({ c }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
CORS Audit — DummyJSON /products/1
Access-Control-Allow-Origin: "${c}"  ✅ (exists)
Result: PASS</pre>`;
    }, { c: cors });
    await page.screenshot({ path: 'screenshots/S-D-cors-header.png', fullPage: true });
  });

  // ── E  HTTPBin /anything echoes full request ──

  test('HTTPBin anything echoes full request', async ({ request, page }) => {
    const payload = {
      sensitiveData: 'SHOULD_BE_ECHOED',
      nested: { a: 1, b: [1, 2, 3] },
    };

    const res = await request.post('https://httpbin.org/anything', { data: payload });
    expect(res.status()).toBe(200);
    const body = await res.json();

    console.log('HTTPBin /anything echo:', JSON.stringify(body, null, 2));

    expect(body.method).toBe('POST');
    expect(body.json.sensitiveData).toBe('SHOULD_BE_ECHOED');
    expect(Array.isArray(body.json.nested.b)).toBe(true);
    expect(body.json.nested.b.length).toBe(3);

    await page.goto('about:blank');
    await page.evaluate(({ m, sd, nb }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
HTTPBin /anything — Full Request Echo
method                 : "${m}"  ✅ (=== POST)
json.sensitiveData     : "${sd}"  ✅ (=== SHOULD_BE_ECHOED)
json.nested.b          : ${JSON.stringify(nb)}  ✅ (array length 3)
Result: PASS</pre>`;
    }, { m: body.method, sd: body.json.sensitiveData, nb: body.json.nested.b });
    await page.screenshot({ path: 'screenshots/S-E-httpbin-anything.png', fullPage: true });
  });

  // ── F  UUID endpoint returns unique values ────

  test('UUID endpoint returns unique values', async ({ request, page }) => {
    const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

    const r1 = await request.get('https://httpbin.org/uuid');
    const r2 = await request.get('https://httpbin.org/uuid');
    const r3 = await request.get('https://httpbin.org/uuid');

    const uuid1 = (await r1.json()).uuid as string;
    const uuid2 = (await r2.json()).uuid as string;
    const uuid3 = (await r3.json()).uuid as string;

    console.log(`UUIDs: ${uuid1} | ${uuid2} | ${uuid3}`);

    // All non-empty
    expect(uuid1).toBeTruthy();
    expect(uuid2).toBeTruthy();
    expect(uuid3).toBeTruthy();

    // All different
    expect(uuid1).not.toBe(uuid2);
    expect(uuid1).not.toBe(uuid3);
    expect(uuid2).not.toBe(uuid3);

    // All match UUID v4 regex
    expect(uuid1).toMatch(uuidRegex);
    expect(uuid2).toMatch(uuidRegex);
    expect(uuid3).toMatch(uuidRegex);

    await page.goto('about:blank');
    await page.evaluate(({ u1, u2, u3 }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
UUID v4 Uniqueness Test
UUID 1: ${u1}  ✅
UUID 2: ${u2}  ✅
UUID 3: ${u3}  ✅
All non-empty  : ✅
All different  : ✅
All match v4 regex: ✅
Result: PASS</pre>`;
    }, { u1: uuid1, u2: uuid2, u3: uuid3 });
    await page.screenshot({ path: 'screenshots/S-F-uuid-unique.png', fullPage: true });
  });

  // ── G  Large payload — 500 comments ──────────

  test('Large payload response handled correctly', async ({ request, page }) => {
    const t0 = Date.now();
    const res = await request.get('https://jsonplaceholder.typicode.com/comments');
    const elapsed = Date.now() - t0;
    const body = await res.json();

    console.log(`500 comments: ${elapsed}ms  count=${body.length}`);

    expect(res.status()).toBe(200);
    expect(body.length).toBe(500);
    expect(elapsed).toBeLessThan(5000);

    // No comment should have an empty body string
    const emptyBodies = body.filter((c: any) => c.body === '');
    expect(emptyBodies.length).toBe(0);

    await page.goto('about:blank');
    await page.evaluate(({ c, e, eb }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
Large Payload — JSONPlaceholder /comments
Status   : 200  ✅
Count    : ${c}  (=== 500 ✅)
Elapsed  : ${e}ms  (< 5000ms ✅)
Empty bodies: ${eb}  (=== 0 ✅)
Result: PASS</pre>`;
    }, { c: body.length, e: elapsed, eb: emptyBodies.length });
    await page.screenshot({ path: 'screenshots/S-G-large-payload.png', fullPage: true });
  });

});
