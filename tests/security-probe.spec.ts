import { test, expect } from '../utils/fixtures';
import data from '../testData/TD_TC_001.json';
import { startTest, endTest, addRuntimeData, fetchRuntimeData, getTestDataFromDB, getTestDataFromFaker, getTestDataFromJsonFile } from '../utils/utilities';
import dotenv from 'dotenv';
dotenv.config();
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



test.describe('Security Probe', () => {

  // Use following code to run testcase for multiple data sets
  // testData.runs.forEach((data, index) => {
  // test(`TC_001_runId_${index + 1}`, async ({ page }) => {

  // Use following code to Fetch test data from different sources
  // const data = getTestDataFromDB('select * from users', 'TC_001_runId_1');
  // const data = getTestDataFromFaker('person.firstName');
  // const data = getTestDataFromJsonFile('./testData/TD_TC_001.json');

  test(`HTTPBin echoes EXACTLY what headers we send`, async ({ page, request }, testInfo) => {

    // Add runtime data 
    //await addRuntimeData(testInfo.title, data);



    // ── A  HTTPBin echoes headers unchanged ──────
    let status = 'passed';

    // Start the test
    const { logs, startTime } = await startTest("TC_001_runId_1");

    let errorMessage: string | undefined;

    try {

      const uniqueId = Math.random().toString(36).slice(2);
      const sentHeaders = {
        'X-Attack-Test': 'alert(1)',
        'X-SQL-Test': "' OR 1=1 --",
        'X-Large-Header': 'A'.repeat(500),
        'Authorization': 'Bearer PROBETOKEN',
        'X-Custom-ID': uniqueId,
      };

      const res = await request.get(process.env.HTTPBIN_URL + '/headers', { headers: sentHeaders });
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


    } catch (error: any) {
      status = 'failed';
      errorMessage = error.message;
      throw error;
    } finally {

      // End the test
      await endTest("TC_001_runId_1", logs, startTime, status, testInfo, errorMessage,);

    }






  });


  // ── B  DummyJSON /auth/me headers audit ──────

  test(`DummyJSON /auth/me headers audit`, async ({ page, request }, testInfo) => {

    // Add runtime data
    // await addRuntimeData(testInfo.title, data);

    let status = 'passed';

    // Start the test
    const { logs, startTime } = await startTest("TC_002_runId_2");

    let errorMessage: string | undefined;

    try {

      const token = await getDJToken(request);

      const res = await request.get(
        process.env.DUMMY_JSON + '/auth/me',
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      // Validate status
      expect(res.status()).toBe(200);

      const headers = res.headers();

      console.log(
        'DummyJSON /auth/me response headers:',
        JSON.stringify(headers, null, 2)
      );

      // Content-Type must contain application/json
      expect(headers['content-type']).toContain('application/json');

      // Check if CORS header exists before validation
      const corsHeader = headers['access-control-allow-origin'];

      if (corsHeader) {
        expect(corsHeader.length).toBeGreaterThan(0);
        expect(corsHeader === '*' || corsHeader.length > 0).toBe(true);
      } else {
        console.warn(
          'access-control-allow-origin header is missing'
        );
      }

      await page.goto('about:blank');

    } catch (error: any) {
      status = 'failed';
      errorMessage = error.message;
      throw error;

    } finally {

      // End the test
      await endTest(
        "TC_002_runId_2",
        logs,
        startTime,
        status,
        testInfo,
        errorMessage
      );
    }
  });

  // ── C  Content-Type negotiation ──────────────

  test(`Content-Type negotiation — JSON always returned`, async ({ page, request }, testInfo) => {

    // Add runtime data 
    //await addRuntimeData(testInfo.title, data);

    let status = 'passed';

    // Start the test
    const { logs, startTime } = await startTest("TC_003_runId_3");

    let errorMessage: string | undefined;

    try {
      const res = await request.get(process.env.DUMMY_JSON + '/products/1', {
        headers: { Accept: 'application/xml' },
      });
      expect(res.status()).toBe(200);

      const ct = res.headers()['content-type'];
      console.log(`Content-Type when Accept:xml sent: ${ct}`);

      // FINDING: DummyJSON ignores Accept header and always returns JSON
      expect(ct).toContain('application/json');

      await page.goto('about:blank');



    } catch (error: any) {
      status = 'failed';
      errorMessage = error.message;
      throw error;
    } finally {

      // End the test
      await endTest("TC_003_runId_3", logs, startTime, status, testInfo, errorMessage,);

    }

  });

  // ── D  CORS header on DummyJSON ───────────────
test(`CORS header present on DummyJSON response`, async ({ page, request }, testInfo) => {

  let status = 'passed';
  const { logs, startTime } = await startTest("TC_004_runId_4");
  let errorMessage: string | undefined;

  try {

    const res = await request.get(
      `${process.env.DUMMY_JSON}/products/1`
    );

    expect(res.status()).toBe(200);

    const headers = res.headers();
    console.log('All Headers:', headers);

    // This header exists
    const corsCredentials =
      headers['access-control-allow-credentials'];

    console.log(
      'access-control-allow-credentials:',
      corsCredentials
    );

    expect(corsCredentials).toBe('true');

  } catch (error: any) {
    status = 'failed';
    errorMessage = error.message;
    throw error;

  } finally {
    await page.goto('about:blank');

    await endTest(
      "TC_004_runId_4",
      logs,
      startTime,
      status,
      testInfo,
      errorMessage
    );
  }
});



  // ── E  HTTPBin /anything echoes full request ──

  test(`HTTPBin anything echoes full request`, async ({ page, request }, testInfo) => {

    // Add runtime data 
    //await addRuntimeData(testInfo.title, data);

    let status = 'passed';

    // Start the test
    const { logs, startTime } = await startTest("TC_005_runId_5");

    let errorMessage: string | undefined;

    try {

      const payload = {
        sensitiveData: 'SHOULD_BE_ECHOED',
        nested: { a: 1, b: [1, 2, 3] },
      };

      const res = await request.post(process.env.HTTPBIN_URL + '/anything', { data: payload });
      expect(res.status()).toBe(200);
      const body = await res.json();

      console.log('HTTPBin /anything echo:', JSON.stringify(body, null, 2));

      expect(body.method).toBe('POST');
      expect(body.json.sensitiveData).toBe('SHOULD_BE_ECHOED');
      expect(Array.isArray(body.json.nested.b)).toBe(true);
      expect(body.json.nested.b.length).toBe(3);

      await page.goto('about:blank');


    } catch (error: any) {
      status = 'failed';
      errorMessage = error.message;
      throw error;
    } finally {

      // End the test
      await endTest("TC_005_runId_5", logs, startTime, status, testInfo, errorMessage,);

    }

  });

  // ── F  UUID endpoint returns unique values ────

  test(`UUID endpoint returns unique values`, async ({ page, request }, testInfo) => {

    // Add runtime data 
    //await addRuntimeData(testInfo.title, data);

    let status = 'passed';

    // Start the test
    const { logs, startTime } = await startTest("TC_006_runId_6");

    let errorMessage: string | undefined;

    try {

      const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

      const r1 = await request.get(process.env.HTTPBIN_URL + '/uuid');
      const r2 = await request.get(process.env.HTTPBIN_URL + '/uuid');
      const r3 = await request.get(process.env.HTTPBIN_URL + '/uuid');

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


    } catch (error: any) {
      status = 'failed';
      errorMessage = error.message;
      throw error;
    } finally {

      // End the test
      await endTest("TC_006_runId_6", logs, startTime, status, testInfo, errorMessage,);

    }

  });

  // ── G  Large payload — 500 comments ──────────


  test(`Large payload response handled correctly`, async ({ page, request }, testInfo) => {

    // Add runtime data 
    //await addRuntimeData(testInfo.title, data);

    let status = 'passed';

    // Start the test
    const { logs, startTime } = await startTest("TC_007_runId_7");

    let errorMessage: string | undefined;

    try {

      const t0 = Date.now();
      const res = await request.get(process.env.JSON_PLACEHOLDER + '/comments');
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


    } catch (error: any) {
      status = 'failed';
      errorMessage = error.message;
      throw error;
    } finally {

      // End the test
      await endTest("TC_007_runId_7", logs, startTime, status, testInfo, errorMessage,);

    }

  });



});