# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\error-scenarios.spec.ts >> Error Scenarios >> DummyJSON /auth/me with wrong token returns 401
- Location: tests\error-scenarios.spec.ts:90:7

# Error details

```
Error: expect(received).toBe(expected) // Object.is equality

Expected: 401
Received: 500
```

# Test source

```ts
  1   | import { test, expect } from '@playwright/test';
  2   | 
  3   | // ─────────────────────────────────────────────
  4   | //  Helper: get a valid DummyJSON JWT once
  5   | // ─────────────────────────────────────────────
  6   | async function getDJToken(request: any): Promise<string> {
  7   |   const res = await request.post('https://dummyjson.com/auth/login', {
  8   |     data: { username: 'emilys', password: 'emilyspass', expiresInMins: 30 },
  9   |   });
  10  |   const body = await res.json();
  11  |   return body.accessToken as string;
  12  | }
  13  | 
  14  | // ─────────────────────────────────────────────
  15  | //  Error Scenarios
  16  | // ─────────────────────────────────────────────
  17  | test.describe('Error Scenarios', () => {
  18  | 
  19  |   // ── A  HTTPBin status codes ──────────────────
  20  | 
  21  |   test('@smoke GET /status/200 returns 200', async ({ request, page }) => {
  22  |     const res = await request.get('https://httpbin.org/status/200');
  23  |     expect(res.status()).toBe(200);
  24  |     const body = await res.text();
  25  |     expect(body.length).toBeLessThanOrEqual(5);   // body is empty / near-empty
  26  |     await page.goto('about:blank');
  27  |     await page.evaluate((s) => {
  28  |       document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">
  29  | Status: ${s.status}  Body length: ${s.len}  ✅ PASS</pre>`;
  30  |     }, { status: res.status(), len: body.length });
  31  |     await page.screenshot({ path: 'screenshots/A-status-200.png', fullPage: true });
  32  |   });
  33  | 
  34  |   test('@smoke GET /status/400 returns 400', async ({ request, page }) => {
  35  |     const res = await request.get('https://httpbin.org/status/400');
  36  |     expect(res.status()).toBe(400);
  37  |     await page.goto('about:blank');
  38  |     await page.evaluate((s) => {
  39  |       document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
  40  |     }, res.status());
  41  |     await page.screenshot({ path: 'screenshots/A-status-400.png', fullPage: true });
  42  |   });
  43  | 
  44  |   test('@smoke GET /status/404 returns 404', async ({ request, page }) => {
  45  |     const res = await request.get('https://httpbin.org/status/404');
  46  |     expect(res.status()).toBe(404);
  47  |     await page.goto('about:blank');
  48  |     await page.evaluate((s) => {
  49  |       document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
  50  |     }, res.status());
  51  |     await page.screenshot({ path: 'screenshots/A-status-404.png', fullPage: true });
  52  |   });
  53  | 
  54  |   test('@smoke GET /status/500 returns 500', async ({ request, page }) => {
  55  |     const res = await request.get('https://httpbin.org/status/500');
  56  |     expect(res.status()).toBe(500);
  57  |     await page.goto('about:blank');
  58  |     await page.evaluate((s) => {
  59  |       document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
  60  |     }, res.status());
  61  |     await page.screenshot({ path: 'screenshots/A-status-500.png', fullPage: true });
  62  |   });
  63  | 
  64  |   test('@smoke GET /status/422 returns 422', async ({ request, page }) => {
  65  |     const res = await request.get('https://httpbin.org/status/422');
  66  |     expect(res.status()).toBe(422);
  67  |     await page.goto('about:blank');
  68  |     await page.evaluate((s) => {
  69  |       document.body.innerHTML = `<pre style="font:16px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
  70  |     }, res.status());
  71  |     await page.screenshot({ path: 'screenshots/A-status-422.png', fullPage: true });
  72  |   });
  73  | 
  74  |   // ── F–G  DummyJSON 401s ──────────────────────
  75  | 
  76  |   test('DummyJSON /auth/me without token returns 401', async ({ request, page }) => {
  77  |     const res = await request.get('https://dummyjson.com/auth/me');
  78  |     expect(res.status()).toBe(401);
  79  |     const body = await res.json();
  80  |     console.log('No-token 401 body:', JSON.stringify(body));
  81  |     expect(body).toHaveProperty('message');
  82  |     await page.goto('about:blank');
  83  |     await page.evaluate((b) => {
  84  |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
  85  | Status: 401  message: "${b}"  ✅ PASS</pre>`;
  86  |     }, body.message);
  87  |     await page.screenshot({ path: 'screenshots/F-no-token-401.png', fullPage: true });
  88  |   });
  89  | 
  90  |   test('DummyJSON /auth/me with wrong token returns 401', async ({ request, page }) => {
  91  |     const res = await request.get('https://dummyjson.com/auth/me', {
  92  |       headers: { Authorization: 'Bearer FAKEJWT.FAKE.FAKE' },
  93  |     });
> 94  |     expect(res.status()).toBe(401);
      |                          ^ Error: expect(received).toBe(expected) // Object.is equality
  95  |     const body = await res.json();
  96  |     console.log('Wrong-token 401 body:', JSON.stringify(body));
  97  |     expect(body).toHaveProperty('message');
  98  |     await page.goto('about:blank');
  99  |     await page.evaluate((b) => {
  100 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
  101 | Status: 401  message: "${b}"  ✅ PASS</pre>`;
  102 |     }, body.message);
  103 |     await page.screenshot({ path: 'screenshots/G-wrong-token-401.png', fullPage: true });
  104 |   });
  105 | 
  106 |   // ── H–I  DummyJSON 400s ──────────────────────
  107 | 
  108 |   test('DummyJSON login with empty credentials returns 400', async ({ request, page }) => {
  109 |     const res = await request.post('https://dummyjson.com/auth/login', {
  110 |       data: { username: '', password: '' },
  111 |     });
  112 |     expect(res.status()).toBe(400);
  113 |     const body = await res.json();
  114 |     console.log('Empty-creds 400 body:', JSON.stringify(body));
  115 |     await page.goto('about:blank');
  116 |     await page.evaluate((s) => {
  117 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
  118 |     }, res.status());
  119 |     await page.screenshot({ path: 'screenshots/H-empty-creds-400.png', fullPage: true });
  120 |   });
  121 | 
  122 |   test('DummyJSON login with missing password field returns 400', async ({ request, page }) => {
  123 |     const res = await request.post('https://dummyjson.com/auth/login', {
  124 |       data: { username: 'emilys' },   // no password key
  125 |     });
  126 |     expect(res.status()).toBe(400);
  127 |     const body = await res.json();
  128 |     console.log('Missing-password 400 body:', JSON.stringify(body));
  129 |     await page.goto('about:blank');
  130 |     await page.evaluate((s) => {
  131 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
  132 |     }, res.status());
  133 |     await page.screenshot({ path: 'screenshots/I-missing-password-400.png', fullPage: true });
  134 |   });
  135 | 
  136 |   // ── J  JSONPlaceholder /posts/0  (document actual) ──
  137 | 
  138 |   test('JSONPlaceholder GET /posts/0 — document actual response', async ({ request, page }) => {
  139 |     const res = await request.get('https://jsonplaceholder.typicode.com/posts/0');
  140 |     const status = res.status();
  141 |     let bodyText = await res.text();
  142 |     // FINDING: JSONPlaceholder returns 404 for /posts/0 (IDs start at 1)
  143 |     console.log(`FINDING /posts/0: status=${status}  body=${bodyText}`);
  144 |     // Assert the ACTUAL: it can be 200 (empty object {}) or 404
  145 |     expect([200, 404]).toContain(status);
  146 |     await page.goto('about:blank');
  147 |     await page.evaluate(({ s, b }) => {
  148 |       document.body.innerHTML = `
  149 |         <pre style="font:14px monospace;padding:20px;background:#fff8dc">
  150 | FINDING: GET /posts/0
  151 | Status : ${s}
  152 | Body   : ${b}
  153 | 📌 JSONPlaceholder returns ${s} for /posts/0 (IDs start at 1).
  154 | ✅ Documented as finding.</pre>`;
  155 |     }, { s: status, b: bodyText.slice(0, 200) });
  156 |     await page.screenshot({ path: 'screenshots/J-posts-0-finding.png', fullPage: true });
  157 |   });
  158 | 
  159 |   // ── K  /posts/999 ────────────────────────────
  160 | 
  161 |   test('JSONPlaceholder GET /posts/999 — boundary', async ({ request, page }) => {
  162 |     const res = await request.get('https://jsonplaceholder.typicode.com/posts/999');
  163 |     expect(res.status()).toBe(404);
  164 |     await page.goto('about:blank');
  165 |     await page.evaluate((s) => {
  166 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
  167 |     }, res.status());
  168 |     await page.screenshot({ path: 'screenshots/K-posts-999-404.png', fullPage: true });
  169 |   });
  170 | 
  171 |   // ── L  /posts/100 ────────────────────────────
  172 | 
  173 |   test('JSONPlaceholder GET /posts/100 — last valid', async ({ request, page }) => {
  174 |     const res = await request.get('https://jsonplaceholder.typicode.com/posts/100');
  175 |     expect(res.status()).toBe(200);
  176 |     const body = await res.json();
  177 |     expect(body.id).toBe(100);
  178 |     await page.goto('about:blank');
  179 |     await page.evaluate((b) => {
  180 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
  181 | Status: 200  id: ${b.id}  title: "${b.title}"  ✅ PASS</pre>`;
  182 |     }, body);
  183 |     await page.screenshot({ path: 'screenshots/L-posts-100-valid.png', fullPage: true });
  184 |   });
  185 | 
  186 |   // ── M  /posts/101 ────────────────────────────
  187 | 
  188 |   test('JSONPlaceholder GET /posts/101 — beyond last', async ({ request, page }) => {
  189 |     const res = await request.get('https://jsonplaceholder.typicode.com/posts/101');
  190 |     expect(res.status()).toBe(404);
  191 |     await page.goto('about:blank');
  192 |     await page.evaluate((s) => {
  193 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
  194 |     }, res.status());
```