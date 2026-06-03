import { test, expect } from '../utils/fixtures';
import data from '../testData/TD_TC_001.json';
import { startTest, endTest, addRuntimeData, fetchRuntimeData, getTestDataFromDB, getTestDataFromFaker, getTestDataFromJsonFile } from '../utils/utilities';
import dotenv from 'dotenv';
dotenv.config();

test.describe('Performance SLA', () => {

    // Use following code to run testcase for multiple data sets
    // testData.runs.forEach((data, index) => {
    // test(`TC_001_runId_${index + 1}`, async ({ page }) => {

    // Use following code to Fetch test data from different sources
    // const data = getTestDataFromDB('select * from users', 'TC_001_runId_1');
    // const data = getTestDataFromFaker('person.firstName');
    // const data = getTestDataFromJsonFile('./testData/TD_TC_001.json');

    test(`HTTPBin delay/2 is genuinely delayed`, async ({ page, request }, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_001_runId_1");

        let errorMessage: string | undefined;

        try {

            const t0 = Date.now();
            const res = await request.get(process.env.HTTPBIN_URL + '/delay/2');
            const elapsed = Date.now() - t0;
            console.log(`delay/2 actual time: ${elapsed}ms`);
            expect(res.status()).toBe(200);
            expect(elapsed).toBeGreaterThan(2000);
            expect(elapsed).toBeLessThan(5000);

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
    // ── B  HTTPBin delay/1 ───────────────────────

    test(`HTTPBin delay/1 timing bounds`, async ({ page, request }, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_002_runId_2");

        let errorMessage: string | undefined;

        try {

            const t0 = Date.now();
            const res = await request.get(process.env.HTTPBIN_URL + '/delay/1');
            const elapsed = Date.now() - t0;
            console.log(`delay/1 actual time: ${elapsed}ms`);
            expect(res.status()).toBe(200);
            expect(elapsed).toBeGreaterThan(1000);
            expect(elapsed).toBeLessThan(3000);
            await page.goto('about:blank');


        }
        catch (error: any) {
            status = 'failed';
            errorMessage = error.message;
            throw error;
        }
        finally {

            // End the test
            await endTest("TC_002_runId_2", logs, startTime, status, testInfo, errorMessage,);

        }

    });

    // ── C  DummyJSON all products within SLA ─────

    test(`DummyJSON all products within SLA`, async ({ page, request }, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_003_runId_3");

        let errorMessage: string | undefined;

        try {

            const t0 = Date.now();
            const res = await request.get(process.env.DUMMY_JSON + '/products?limit=0');
            const elapsed = Date.now() - t0;
            const body = await res.json();
            console.log(`DummyJSON products: ${elapsed}ms  count=${body.products?.length}`);
            expect(res.status()).toBe(200);
            expect(elapsed).toBeLessThan(4000);
            expect(body.products.length).toBe(194);
            await page.goto('about:blank');

        }
        catch (error: any) {
            status = 'failed';
            errorMessage = error.message;
            throw error;
        }
        finally {

            // End the test
            await endTest("TC_003_runId_3", logs, startTime, status, testInfo, errorMessage,);

        }

    });

    // ── D  JSONPlaceholder posts SLA ─────────────

    test(`JSONPlaceholder posts SLA`, async ({ page, request }, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_004_runId_4");

        let errorMessage: string | undefined;

        try {
            const t0 = Date.now();
            const res = await request.get(process.env.JSON_PLACEHOLDER + '/posts');
            const elapsed = Date.now() - t0;
            const body = await res.json();
            console.log(`JSONPlaceholder /posts: ${elapsed}ms  count=${body.length}`);
            expect(res.status()).toBe(200);
            expect(elapsed).toBeLessThan(3000);
            expect(body.length).toBe(100);
            await page.goto('about:blank');

        }
        catch (error: any) {
            status = 'failed';
            errorMessage = error.message;
            throw error;
        }
        finally {

            // End the test
            await endTest("TC_004_runId_4", logs, startTime, status, testInfo, errorMessage,);

        }

    });
    // ── E  RestCountries all countries SLA ───────
    test(`RestCountries all countries SLA`, async ({ page, request }, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_005_runId_5");

        let errorMessage: string | undefined;

        try {
            const t0 = Date.now();
            const res = await request.get(process.env.COUNTRY_URL + '/v3.1/all?fields=name,population');
            const elapsed = Date.now() - t0;
            const body = await res.json();

            console.log(`RestCountries /all: ${elapsed}ms  count=${body.length}`);
            expect(res.status()).toBe(200);
            expect(elapsed).toBeLessThan(5000);
            expect(body.length).toBeGreaterThan(200);

            await page.goto('about:blank');

        }
        catch (error: any) {
            status = 'failed';
            errorMessage = error.message;
            throw error;
        }
        finally {

            // End the test
            await endTest("TC_005_runId_5", logs, startTime, status, testInfo, errorMessage,);

        }

    });
    // ── F  3-run timing consistency ──────────────

    test(`3-run timing consistency for DummyJSON products`, async ({ page, request }, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_006_runId_6");

        let errorMessage: string | undefined;

        try {
            const t1s = Date.now();
            await request.get(process.env.DUMMY_JSON + '/products?limit=0');
            const time1 = Date.now() - t1s;

            const t2s = Date.now();
            await request.get(process.env.DUMMY_JSON + '/products?limit=0');
            const time2 = Date.now() - t2s;

            const t3s = Date.now();
            await request.get(process.env.DUMMY_JSON + '/products?limit=0');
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

        }
        catch (error: any) {
            status = 'failed';
            errorMessage = error.message;
            throw error;
        }
        finally {

            // End the test
            await endTest("TC_006_runId_6", logs, startTime, status, testInfo, errorMessage,);

        }

    });

    // ── G  Open-Meteo London SLA ─────────────────

    test(`Open-Meteo London response within SLA`, async ({ page, request }, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_007_runId_7");

        let errorMessage: string | undefined;

        try {
            const t0 = Date.now();
            const res = await request.get(
                process.env.OPEN_METRO + '/v1/forecast?latitude=51.5&longitude=-0.1&current_weather=true'
            );
            const elapsed = Date.now() - t0;
            const body = await res.json();

            console.log(`Open-Meteo London: ${elapsed}ms  temp=${body.current_weather?.temperature}`);
            expect(res.status()).toBe(200);
            expect(elapsed).toBeLessThan(3000);
            expect(isFinite(body.current_weather.temperature)).toBe(true);

            await page.goto('about:blank');

        }
        catch (error: any) {
            status = 'failed';
            errorMessage = error.message;
            throw error;
        }
        finally {

            // End the test
            await endTest("TC_007_runId_7", logs, startTime, status, testInfo, errorMessage,);

        }

    });
  // ── H  DummyJSON delay param ─────────────────   
 test(`DummyJSON delay endpoint: ?delay=500 adds at least 400ms`, async ({ page, request }, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_008_runId_8");

        let errorMessage: string | undefined;

        try {
           const t0 = Date.now();
    const res = await request.get(process.env.DUMMY_JSON + '/products/1?delay=500');
    const elapsed = Date.now() - t0;

    console.log(`DummyJSON /products/1?delay=500 time: ${elapsed}ms`);
    expect(res.status()).toBe(200);
    expect(elapsed).toBeGreaterThan(400);
    expect(elapsed).toBeLessThan(2000);

    await page.goto('about:blank');

        }
        catch (error: any) {
            status = 'failed';
            errorMessage = error.message;
            throw error;
        }
        finally {

            // End the test
            await endTest("TC_008_runId_8", logs, startTime, status, testInfo, errorMessage,);

        }

    });


});