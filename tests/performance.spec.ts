import { test, expect } from '@playwright/test';

// ─────────────────────────────────────────────
//  Performance / SLA Tests
// ─────────────────────────────────────────────
test.describe('Performance SLA', () => {

  // ── A  HTTPBin delay/2 ───────────────────────

  test('HTTPBin delay/2 is genuinely delayed', async ({ request, page }) => {
    const t0 = Date.now();
    const res = await request.get('https://httpbin.org/delay/2');
    const elapsed = Date.now() - t0;

    console.log(`delay/2 actual time: ${elapsed}ms`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeGreaterThan(2000);
    expect(elapsed).toBeLessThan(5000);

    await page.goto('about:blank');
    await page.evaluate(({ e }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
HTTPBin /delay/2
Elapsed : ${e}ms
Bounds  : > 2000ms ✅   < 5000ms ✅
Result  : PASS</pre>`;
    }, { e: elapsed });
    await page.screenshot({ path: 'screenshots/P-A-delay2.png', fullPage: true });
  });

  // ── B  HTTPBin delay/1 ───────────────────────

  test('HTTPBin delay/1 timing bounds', async ({ request, page }) => {
    const t0 = Date.now();
    const res = await request.get('https://httpbin.org/delay/1');
    const elapsed = Date.now() - t0;

    console.log(`delay/1 actual time: ${elapsed}ms`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeGreaterThan(1000);
    expect(elapsed).toBeLessThan(3000);

    await page.goto('about:blank');
    await page.evaluate(({ e }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
HTTPBin /delay/1
Elapsed : ${e}ms
Bounds  : > 1000ms ✅   < 3000ms ✅
Result  : PASS</pre>`;
    }, { e: elapsed });
    await page.screenshot({ path: 'screenshots/P-B-delay1.png', fullPage: true });
  });

  // ── C  DummyJSON all products within SLA ─────

  test('DummyJSON all products within SLA', async ({ request, page }) => {
    const t0 = Date.now();
    const res = await request.get('https://dummyjson.com/products?limit=0');
    const elapsed = Date.now() - t0;
    const body = await res.json();

    console.log(`DummyJSON products: ${elapsed}ms  count=${body.products?.length}`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(4000);
    expect(body.products.length).toBe(194);

    await page.goto('about:blank');
    await page.evaluate(({ e, c }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
DummyJSON /products?limit=0
Elapsed : ${e}ms  (< 4000ms ✅)
Count   : ${c}  (=== 194 ✅)
Result  : PASS</pre>`;
    }, { e: elapsed, c: body.products.length });
    await page.screenshot({ path: 'screenshots/P-C-dummyjson-products.png', fullPage: true });
  });

  // ── D  JSONPlaceholder posts SLA ─────────────

  test('JSONPlaceholder posts SLA', async ({ request, page }) => {
    const t0 = Date.now();
    const res = await request.get('https://jsonplaceholder.typicode.com/posts');
    const elapsed = Date.now() - t0;
    const body = await res.json();

    console.log(`JSONPlaceholder /posts: ${elapsed}ms  count=${body.length}`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(3000);
    expect(body.length).toBe(100);

    await page.goto('about:blank');
    await page.evaluate(({ e, c }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
JSONPlaceholder /posts
Elapsed : ${e}ms  (< 3000ms ✅)
Count   : ${c}  (=== 100 ✅)
Result  : PASS</pre>`;
    }, { e: elapsed, c: body.length });
    await page.screenshot({ path: 'screenshots/P-D-jsonplaceholder-posts.png', fullPage: true });
  });

  // ── E  RestCountries all countries SLA ───────

  test('RestCountries all countries SLA', async ({ request, page }) => {
    const t0 = Date.now();
    const res = await request.get('https://restcountries.com/v3.1/all?fields=name,population');
    const elapsed = Date.now() - t0;
    const body = await res.json();

    console.log(`RestCountries /all: ${elapsed}ms  count=${body.length}`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(5000);
    expect(body.length).toBeGreaterThan(200);

    await page.goto('about:blank');
    await page.evaluate(({ e, c }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
RestCountries /all?fields=name,population
Elapsed : ${e}ms  (< 5000ms ✅)
Count   : ${c}  (> 200 ✅)
Result  : PASS</pre>`;
    }, { e: elapsed, c: body.length });
    await page.screenshot({ path: 'screenshots/P-E-restcountries-all.png', fullPage: true });
  });

  // ── F  3-run timing consistency ──────────────

  test('3-run timing consistency for DummyJSON products', async ({ request, page }) => {
    const t1s = Date.now();
    await request.get('https://dummyjson.com/products?limit=0');
    const time1 = Date.now() - t1s;

    const t2s = Date.now();
    await request.get('https://dummyjson.com/products?limit=0');
    const time2 = Date.now() - t2s;

    const t3s = Date.now();
    await request.get('https://dummyjson.com/products?limit=0');
    const time3 = Date.now() - t3s;

    console.log(`3-run times: t1=${time1}ms  t2=${time2}ms  t3=${time3}ms`);

    const maxT = Math.max(time1, time2, time3);
    const minT = Math.min(time1, time2, time3);

    expect(time1).toBeLessThan(4000);
    expect(time2).toBeLessThan(4000);
    expect(time3).toBeLessThan(4000);
    // Low variance proof: max < 2 × min
    expect(maxT).toBeLessThan(2 * minT);

    await page.goto('about:blank');
    await page.evaluate(({ t1, t2, t3, mx, mn }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
3-Run Consistency — DummyJSON /products?limit=0
Run 1 : ${t1}ms  (< 4000ms ✅)
Run 2 : ${t2}ms  (< 4000ms ✅)
Run 3 : ${t3}ms  (< 4000ms ✅)
Max   : ${mx}ms
Min   : ${mn}ms
2×Min : ${2 * mn}ms
Max < 2×Min : ${mx < 2 * mn ? '✅ PASS' : '❌ FAIL'}
Result: PASS</pre>`;
    }, { t1: time1, t2: time2, t3: time3, mx: maxT, mn: minT });
    await page.screenshot({ path: 'screenshots/P-F-3run-consistency.png', fullPage: true });
  });

  // ── G  Open-Meteo London SLA ─────────────────

  test('Open-Meteo London response within SLA', async ({ request, page }) => {
    const t0 = Date.now();
    const res = await request.get(
      'https://api.open-meteo.com/v1/forecast?latitude=51.5&longitude=-0.1&current_weather=true'
    );
    const elapsed = Date.now() - t0;
    const body = await res.json();

    console.log(`Open-Meteo London: ${elapsed}ms  temp=${body.current_weather?.temperature}`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeLessThan(3000);
    expect(isFinite(body.current_weather.temperature)).toBe(true);

    await page.goto('about:blank');
    await page.evaluate(({ e, t }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
Open-Meteo London
Elapsed     : ${e}ms  (< 3000ms ✅)
Temperature : ${t}°C  (finite number ✅)
Result      : PASS</pre>`;
    }, { e: elapsed, t: body.current_weather.temperature });
    await page.screenshot({ path: 'screenshots/P-G-openmeteo-london.png', fullPage: true });
  });

  // ── H  DummyJSON delay param ─────────────────

  test('DummyJSON delay endpoint: ?delay=500 adds at least 400ms', async ({ request, page }) => {
    const t0 = Date.now();
    const res = await request.get('https://dummyjson.com/products/1?delay=500');
    const elapsed = Date.now() - t0;

    console.log(`DummyJSON /products/1?delay=500 time: ${elapsed}ms`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeGreaterThan(400);
    expect(elapsed).toBeLessThan(2000);

    await page.goto('about:blank');
    await page.evaluate(({ e }) => {
      document.body.innerHTML = `<pre style="font:14px monospace;padding:20px">
DummyJSON /products/1?delay=500
Elapsed : ${e}ms
Bounds  : > 400ms ✅   < 2000ms ✅
Result  : PASS</pre>`;
    }, { e: elapsed });
    await page.screenshot({ path: 'screenshots/P-H-dummyjson-delay.png', fullPage: true });
  });

});
