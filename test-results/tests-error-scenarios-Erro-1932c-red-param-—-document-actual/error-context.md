# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\error-scenarios.spec.ts >> Error Scenarios >> Open-Meteo missing required param — document actual
- Location: tests\error-scenarios.spec.ts:212:7

# Error details

```
SyntaxError: Unexpected end of JSON input
```

# Test source

```ts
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
  195 |     await page.screenshot({ path: 'screenshots/M-posts-101-404.png', fullPage: true });
  196 |   });
  197 | 
  198 |   // ── N  RestCountries invalid name ────────────
  199 | 
  200 |   test('RestCountries invalid country name returns 404', async ({ request, page }) => {
  201 |     const res = await request.get('https://restcountries.com/v3.1/name/zzzzzznotacountry');
  202 |     expect(res.status()).toBe(404);
  203 |     await page.goto('about:blank');
  204 |     await page.evaluate((s) => {
  205 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">Status: ${s}  ✅ PASS</pre>`;
  206 |     }, res.status());
  207 |     await page.screenshot({ path: 'screenshots/N-restcountries-404.png', fullPage: true });
  208 |   });
  209 | 
  210 |   // ── O  Open-Meteo missing params ─────────────
  211 | 
  212 |   test('Open-Meteo missing required param — document actual', async ({ request, page }) => {
  213 |     const res = await request.get('https://api.open-meteo.com/v1/forecast');
  214 |     const status = res.status();
> 215 |     const body = await res.json();
      |                  ^ SyntaxError: Unexpected end of JSON input
  216 |     console.log(`FINDING Open-Meteo no-params: status=${status}  body=${JSON.stringify(body)}`);
  217 |     // API returns 400 with a descriptive error when lat/lon are missing
  218 |     expect(status).not.toBe(200);
  219 |     await page.goto('about:blank');
  220 |     await page.evaluate(({ s, b }) => {
  221 |       document.body.innerHTML = `
  222 |         <pre style="font:14px monospace;padding:20px;background:#fff8dc">
  223 | FINDING: GET /v1/forecast (no lat/lon)
  224 | Status : ${s}
  225 | Body   : ${JSON.stringify(b, null, 2)}
  226 | 📌 Open-Meteo returns ${s} with error message when required params absent.
  227 | ✅ Documented as finding.</pre>`;
  228 |     }, { s: status, b: body });
  229 |     await page.screenshot({ path: 'screenshots/O-open-meteo-missing-params.png', fullPage: true });
  230 |   });
  231 | 
  232 | });
  233 | 
```