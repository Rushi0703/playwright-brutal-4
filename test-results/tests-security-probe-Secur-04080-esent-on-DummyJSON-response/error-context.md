# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: tests\security-probe.spec.ts >> Security Probe >> CORS header present on DummyJSON response
- Location: tests\security-probe.spec.ts:127:7

# Error details

```
Error: expect(received).toBeTruthy()

Received: undefined
```

# Test source

```ts
  33  |     const body = await res.json();
  34  | 
  35  |     // httpbin returns headers under body.headers with Title-Case keys
  36  |     const echo = body.headers as Record<string, string>;
  37  |     console.log('Echoed headers:', JSON.stringify(echo, null, 2));
  38  | 
  39  |     // Assert all 5 headers echoed back UNCHANGED
  40  |     expect(echo['X-Attack-Test']).toBe('alert(1)');
  41  |     expect(echo['X-Sql-Test']).toBe("' OR 1=1 --");
  42  |     expect(echo['X-Large-Header']).toBe('A'.repeat(500));
  43  |     expect(echo['Authorization']).toBe('Bearer PROBETOKEN');
  44  |     expect(echo['X-Custom-Id']).toBe(uniqueId);
  45  | 
  46  |     // XSS string is echoed as a LITERAL string (not executed)
  47  |     expect(echo['X-Attack-Test']).not.toContain('<script>');
  48  |     expect(echo['X-Attack-Test']).toBe('alert(1)');  // unchanged literal
  49  | 
  50  |     await page.goto('about:blank');
  51  |     await page.evaluate((h) => {
  52  |       document.body.innerHTML = `<pre style="font:13px monospace;padding:20px;white-space:pre-wrap">
  53  | HTTPBin Header Echo Audit
  54  | X-Attack-Test  : "${h['X-Attack-Test']}"  ✅ (literal, not executed)
  55  | X-Sql-Test     : "${h['X-Sql-Test']}"  ✅
  56  | X-Large-Header : ${h['X-Large-Header']?.length} chars echoed  ✅
  57  | Authorization  : "${h['Authorization']}"  ✅
  58  | X-Custom-Id    : "${h['X-Custom-Id']}"  ✅
  59  | Result: ALL 5 HEADERS ECHOED UNCHANGED ✅</pre>`;
  60  |     }, echo);
  61  |     await page.screenshot({ path: 'screenshots/S-A-header-echo.png', fullPage: true });
  62  |   });
  63  | 
  64  |   // ── B  DummyJSON /auth/me headers audit ──────
  65  | 
  66  |   test('DummyJSON /auth/me headers audit', async ({ request, page }) => {
  67  |     const token = await getDJToken(request);
  68  |     const res = await request.get('https://dummyjson.com/auth/me', {
  69  |       headers: { Authorization: `Bearer ${token}` },
  70  |     });
  71  |     expect(res.status()).toBe(200);
  72  | 
  73  |     const headers = res.headers();
  74  |     console.log('DummyJSON /auth/me response headers:', JSON.stringify(headers, null, 2));
  75  | 
  76  |     // Content-Type must contain application/json
  77  |     expect(headers['content-type']).toContain('application/json');
  78  | 
  79  |     // CORS header must be present
  80  |     const corsHeader = headers['access-control-allow-origin'];
  81  |     expect(corsHeader).toBeTruthy();
  82  |     expect(
  83  |       corsHeader === '*' || corsHeader.length > 0
  84  |     ).toBe(true);
  85  | 
  86  |     await page.goto('about:blank');
  87  |     await page.evaluate(({ ct, cors }) => {
  88  |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
  89  | DummyJSON /auth/me Response Headers Audit
  90  | Content-Type              : "${ct}"  ✅ (contains application/json)
  91  | Access-Control-Allow-Origin: "${cors}"  ✅ (present)
  92  | Result: PASS</pre>`;
  93  |     }, { ct: headers['content-type'], cors: corsHeader });
  94  |     await page.screenshot({ path: 'screenshots/S-B-dummyjson-headers-audit.png', fullPage: true });
  95  |   });
  96  | 
  97  |   // ── C  Content-Type negotiation ──────────────
  98  | 
  99  |   test('Content-Type negotiation — JSON always returned', async ({ request, page }) => {
  100 |     const res = await request.get('https://dummyjson.com/products/1', {
  101 |       headers: { Accept: 'application/xml' },
  102 |     });
  103 |     expect(res.status()).toBe(200);
  104 | 
  105 |     const ct = res.headers()['content-type'];
  106 |     console.log(`Content-Type when Accept:xml sent: ${ct}`);
  107 | 
  108 |     // FINDING: DummyJSON ignores Accept header and always returns JSON
  109 |     expect(ct).toContain('application/json');
  110 | 
  111 |     await page.goto('about:blank');
  112 |     await page.evaluate(({ ct }) => {
  113 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px;background:#fff8dc">
  114 | Content-Type Negotiation Finding
  115 | Request Accept   : application/xml
  116 | Response Content-Type: "${ct}"
  117 | 📌 FINDING: DummyJSON ignores the Accept header.
  118 |    Even when client requests XML, server always returns application/json.
  119 |    This is documented behaviour — not a bug, but worth noting for API consumers.
  120 | ✅ Content-Type contains 'application/json' — PASS</pre>`;
  121 |     }, { ct });
  122 |     await page.screenshot({ path: 'screenshots/S-C-content-type-negotiation.png', fullPage: true });
  123 |   });
  124 | 
  125 |   // ── D  CORS header on DummyJSON ───────────────
  126 | 
  127 |   test('CORS header present on DummyJSON response', async ({ request, page }) => {
  128 |     const res = await request.get('https://dummyjson.com/products/1');
  129 |     expect(res.status()).toBe(200);
  130 | 
  131 |     const cors = res.headers()['access-control-allow-origin'];
  132 |     console.log('CORS header:', cors);
> 133 |     expect(cors).toBeTruthy();
      |                  ^ Error: expect(received).toBeTruthy()
  134 | 
  135 |     await page.goto('about:blank');
  136 |     await page.evaluate(({ c }) => {
  137 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
  138 | CORS Audit — DummyJSON /products/1
  139 | Access-Control-Allow-Origin: "${c}"  ✅ (exists)
  140 | Result: PASS</pre>`;
  141 |     }, { c: cors });
  142 |     await page.screenshot({ path: 'screenshots/S-D-cors-header.png', fullPage: true });
  143 |   });
  144 | 
  145 |   // ── E  HTTPBin /anything echoes full request ──
  146 | 
  147 |   test('HTTPBin anything echoes full request', async ({ request, page }) => {
  148 |     const payload = {
  149 |       sensitiveData: 'SHOULD_BE_ECHOED',
  150 |       nested: { a: 1, b: [1, 2, 3] },
  151 |     };
  152 | 
  153 |     const res = await request.post('https://httpbin.org/anything', { data: payload });
  154 |     expect(res.status()).toBe(200);
  155 |     const body = await res.json();
  156 | 
  157 |     console.log('HTTPBin /anything echo:', JSON.stringify(body, null, 2));
  158 | 
  159 |     expect(body.method).toBe('POST');
  160 |     expect(body.json.sensitiveData).toBe('SHOULD_BE_ECHOED');
  161 |     expect(Array.isArray(body.json.nested.b)).toBe(true);
  162 |     expect(body.json.nested.b.length).toBe(3);
  163 | 
  164 |     await page.goto('about:blank');
  165 |     await page.evaluate(({ m, sd, nb }) => {
  166 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
  167 | HTTPBin /anything — Full Request Echo
  168 | method                 : "${m}"  ✅ (=== POST)
  169 | json.sensitiveData     : "${sd}"  ✅ (=== SHOULD_BE_ECHOED)
  170 | json.nested.b          : ${JSON.stringify(nb)}  ✅ (array length 3)
  171 | Result: PASS</pre>`;
  172 |     }, { m: body.method, sd: body.json.sensitiveData, nb: body.json.nested.b });
  173 |     await page.screenshot({ path: 'screenshots/S-E-httpbin-anything.png', fullPage: true });
  174 |   });
  175 | 
  176 |   // ── F  UUID endpoint returns unique values ────
  177 | 
  178 |   test('UUID endpoint returns unique values', async ({ request, page }) => {
  179 |     const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  180 | 
  181 |     const r1 = await request.get('https://httpbin.org/uuid');
  182 |     const r2 = await request.get('https://httpbin.org/uuid');
  183 |     const r3 = await request.get('https://httpbin.org/uuid');
  184 | 
  185 |     const uuid1 = (await r1.json()).uuid as string;
  186 |     const uuid2 = (await r2.json()).uuid as string;
  187 |     const uuid3 = (await r3.json()).uuid as string;
  188 | 
  189 |     console.log(`UUIDs: ${uuid1} | ${uuid2} | ${uuid3}`);
  190 | 
  191 |     // All non-empty
  192 |     expect(uuid1).toBeTruthy();
  193 |     expect(uuid2).toBeTruthy();
  194 |     expect(uuid3).toBeTruthy();
  195 | 
  196 |     // All different
  197 |     expect(uuid1).not.toBe(uuid2);
  198 |     expect(uuid1).not.toBe(uuid3);
  199 |     expect(uuid2).not.toBe(uuid3);
  200 | 
  201 |     // All match UUID v4 regex
  202 |     expect(uuid1).toMatch(uuidRegex);
  203 |     expect(uuid2).toMatch(uuidRegex);
  204 |     expect(uuid3).toMatch(uuidRegex);
  205 | 
  206 |     await page.goto('about:blank');
  207 |     await page.evaluate(({ u1, u2, u3 }) => {
  208 |       document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
  209 | UUID v4 Uniqueness Test
  210 | UUID 1: ${u1}  ✅
  211 | UUID 2: ${u2}  ✅
  212 | UUID 3: ${u3}  ✅
  213 | All non-empty  : ✅
  214 | All different  : ✅
  215 | All match v4 regex: ✅
  216 | Result: PASS</pre>`;
  217 |     }, { u1: uuid1, u2: uuid2, u3: uuid3 });
  218 |     await page.screenshot({ path: 'screenshots/S-F-uuid-unique.png', fullPage: true });
  219 |   });
  220 | 
  221 |   // ── G  Large payload — 500 comments ──────────
  222 | 
  223 |   test('Large payload response handled correctly', async ({ request, page }) => {
  224 |     const t0 = Date.now();
  225 |     const res = await request.get('https://jsonplaceholder.typicode.com/comments');
  226 |     const elapsed = Date.now() - t0;
  227 |     const body = await res.json();
  228 | 
  229 |     console.log(`500 comments: ${elapsed}ms  count=${body.length}`);
  230 | 
  231 |     expect(res.status()).toBe(200);
  232 |     expect(body.length).toBe(500);
  233 |     expect(elapsed).toBeLessThan(5000);
```