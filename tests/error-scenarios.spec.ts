import { test, expect } from '../utils/fixtures';
import data from '../testData/TD_TC_001.json';
import { startTest, endTest, addRuntimeData, fetchRuntimeData, getTestDataFromDB, getTestDataFromFaker, getTestDataFromJsonFile } from '../utils/utilities';
import dotenv from 'dotenv';
dotenv.config();

test.describe('Error Scenarios', () => {

    // Use following code to run testcase for multiple data sets
    // testData.runs.forEach((data, index) => {
    // test(`TC_001_runId_${index + 1}`, async ({ page }) => {

    // Use following code to Fetch test data from different sources
    // const data = getTestDataFromDB('select * from users', 'TC_001_runId_1');
    // const data = getTestDataFromFaker('person.firstName');
    // const data = getTestDataFromJsonFile('./testData/TD_TC_001.json');

    test(`@smoke GET /status/200 returns 200`, async ({ page , request}, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_001_runId_1");

        let errorMessage: string | undefined;

        try {

            const res = await request.get(process.env.HTTPBIN_URL + '/status/200');
            expect(res.status()).toBe(200);
            const body = await res.text();
            expect(body.length).toBeLessThanOrEqual(5);   // body is empty / near-empty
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

    // });
    test(`@smoke GET /status/400 returns 400`, async ({ page , request}, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_002_runId_2");

        let errorMessage: string | undefined;

        try {

          const res = await request.get(process.env.HTTPBIN_URL +'/status/400');
          expect(res.status()).toBe(400);
          await page.goto('about:blank');
         

        } catch (error: any) {
            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_002_runId_2", logs, startTime, status, testInfo, errorMessage,);

        }

    });

    test(`@smoke GET /status/400 Blank page returns 400`, async ({ page , request}, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_003_runId_3");

        let errorMessage: string | undefined;

        try {

         const res = await request.get(process.env.HTTPBIN_URL + '/status/404');
         expect(res.status()).toBe(404);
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
    
     test(`@smoke GET /status/500 returns 500`, async ({ page , request}, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_004_runId_4");

        let errorMessage: string | undefined;

        try {

        const res = await request.get(process.env.HTTPBIN_URL +'/status/500');
        expect(res.status()).toBe(500);
        await page.goto('about:blank');
     
        } catch (error: any) {
            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_004_runId_4", logs, startTime, status, testInfo, errorMessage,);

        }

    });
    
      test(`@smoke GET /status/422 returns 422`, async ({ page , request}, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_005_runId_5");

        let errorMessage: string | undefined;

        try {

     const res = await request.get(process.env.HTTPBIN_URL +'/status/422');
    expect(res.status()).toBe(422);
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

  // ── F–G  DummyJSON 401s ──────────────────────


      test(`DummyJSON /auth/me without token returns 401`, async ({ page , request}, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_006_runId_6");

        let errorMessage: string | undefined;

        try {

            const res = await request.get(process.env.DUMMY_JSON +'/auth/me');
             expect(res.status()).toBe(401);
            const body = await res.json();
             console.log('No-token 401 body:', JSON.stringify(body));
             expect(body).toHaveProperty('message');
             await page.goto('about:blank');
         } 
         catch (error: any) {

            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_006_runId_6", logs, startTime, status, testInfo, errorMessage,);

        }

    });

     test(`DummyJSON /auth/me with wrong token returns 401`, async ({ page , request}, testInfo) => {

        // Add runtime data 
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_007_runId_7");

        let errorMessage: string | undefined;

        try {

           const res = await request.get(process.env.DUMMY_JSON +'/auth/me', {
           headers: { Authorization: 'Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpZCI6MSwidXNlcm5hbWUiOiJlbWlseXMiLCJlbWFpbCI6ImVtaWx5LmpvaG5zb25AeC5kdW1teWpzb24uY29tIiwiZmlyc3ROYW1lIjoiRW1pbHkiLCJsYXN0TmFtZSI6IkpvaG5zb24iLCJnZW5kZXIiOiJmZW1hbGUiLCJpbWFnZSI6Imh0dHBzOi8vZHVtbXlqc29uLmNvbS9pY29uL2VtaWx5cy8xMjgiLCJpYXQiOjE3NzkxNzk2ODUsImV4cCI6MTc3OTE3OTc0NX0.of7gactsnOEsLn5m1J4mpfdukNir991PRIYwBYGLwRY' },
          });
             expect(res.status()).toBe(401);
             const body = await res.json();
             console.log('Wrong-token 401 body:', JSON.stringify(body));
             expect(body).toHaveProperty('message');
             await page.goto('about:blank');
   
          } 
         catch (error: any) {

            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_007_runId_7", logs, startTime, status, testInfo, errorMessage,);

        }

    });


  // ── H–I  DummyJSON 400s ──────────────────────

     test(`DummyJSON login with empty credentials returns 400`, async ({ page , request}, testInfo) => {

        // Add runtime data 
    
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_008_runId_8");

        let errorMessage: string | undefined;

        try {

           const res = await request.post(process.env.DUMMY_JSON + '/auth/login', {
                     data: { username: '', password: '' },
          });
            expect(res.status()).toBe(400);
            const body = await res.json();
            console.log('Empty-creds 400 body:', JSON.stringify(body));
            await page.goto('about:blank');
       
          } 
         catch (error: any) {

            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_008_runId_8", logs, startTime, status, testInfo, errorMessage,);

        }

    });

    test(`DummyJSON login with missing password field returns 400`, async ({ page , request}, testInfo) => {

        // Add runtime data 
    
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_09_runId_9");

        let errorMessage: string | undefined;

        try {

        const res = await request.post(process.env.DUMMY_JSON +'/auth/login', {
        data: { username: 'emilys' },   // no password key
        });
          expect(res.status()).toBe(400);
          const body = await res.json();
          console.log('Missing-password 400 body:', JSON.stringify(body));
          await page.goto('about:blank');
       
          } 
         catch (error: any) {

            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_09_runId_9", logs, startTime, status, testInfo, errorMessage,);

        }

    });

 // ── J  JSONPlaceholder /posts/0  (document actual) ──

 test(`JSONPlaceholder GET /posts/0 — document actual response`, async ({ page , request}, testInfo) => {

        // Add runtime data 
    
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_010_runId_10");

        let errorMessage: string | undefined;

        try {

      const res = await request.get(process.env.JSON_PLACEHOLDER +'/posts/0');
      const status = res.status();
      let bodyText = await res.text();
    // FINDING: JSONPlaceholder returns 404 for /posts/0 (IDs start at 1)
       console.log(`FINDING /posts/0: status=${status}  body=${bodyText}`);
    // Assert the ACTUAL: it can be 200 (empty object {}) or 404
        expect([200, 404]).toContain(status);
        await page.goto('about:blank');
       
          } 
         catch (error: any) {

            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_010_runId_10", logs, startTime, status, testInfo, errorMessage,);

        }

    });

      // ── K  /posts/999 ────────────────────────────
 test(`JSONPlaceholder GET /posts/999 — boundary`, async ({ page , request}, testInfo) => {

        // Add runtime data 
    
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_011_runId_11");

        let errorMessage: string | undefined;

        try {

       const res = await request.get(process.env.JSON_PLACEHOLDER + '/posts/999');
       expect(res.status()).toBe(404);
       await page.goto('about:blank');
       
          } 
         catch (error: any) {

            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_011_runId_11", logs, startTime, status, testInfo, errorMessage,);

        }

    });

      // ── L  /posts/100 ────────────────────────────

 test(`JSONPlaceholder GET /posts/100 — last valid`, async ({ page , request}, testInfo) => {

        // Add runtime data 
    
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_012_runId_12");

        let errorMessage: string | undefined;

        try {
           const res = await request.get(process.env.JSON_PLACEHOLDER +'/posts/100');
           expect(res.status()).toBe(200);
           const body = await res.json();
           expect(body.id).toBe(100);
           await page.goto('about:blank');
 
       
          } 
         catch (error: any) {

            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_012_runId_12", logs, startTime, status, testInfo, errorMessage,);

        }

    });


  // ── M  /posts/101 ────────────────────────────
 test(`JSONPlaceholder GET /posts/101 — beyond last`, async ({ page , request}, testInfo) => {

        // Add runtime data 
    
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_013_runId_13");

        let errorMessage: string | undefined;

        try {
        const res = await request.get(process.env.JSON_PLACEHOLDER +  '/posts/101');
        expect(res.status()).toBe(404);
        await page.goto('about:blank');
 
       
          } 
         catch (error: any) {

            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_013_runId_13", logs, startTime, status, testInfo, errorMessage,);

        }

    });

  // ── N  RestCountries invalid name ────────────
  test(`RestCountries invalid country name returns 404`, async ({ page , request}, testInfo) => {

        // Add runtime data 
    
        //await addRuntimeData(testInfo.title, data);

        let status = 'passed';

        // Start the test
        const { logs, startTime } = await startTest("TC_014_runId_14");

        let errorMessage: string | undefined;

        try {
         const res = await request.get(process.env.COUNTRY_URL +'/v3.1/name/zzzzzznotacountry');
         expect(res.status()).toBe(404);
         await page.goto('about:blank');
 
          } 
         catch (error: any) {

            status = 'failed';
            errorMessage = error.message;
            throw error;
        } finally {

            // End the test
            await endTest("TC_014_runId_14", logs, startTime, status, testInfo, errorMessage,);

        }

    });

 // ── O  Open-Meteo missing params ─────────────

test.only(`Open-Meteo missing required param — document actual`, async ({ page, request }, testInfo) => {

    let status = 'passed';

    const { logs, startTime } = await startTest("TC_015_runId_15");

    let errorMessage: string | undefined;

    try {

        // Validate env variable exists
        expect(process.env.OPEN_METEO).toBeDefined();

        const res = await request.get(
            `${process.env.OPEN_METEO}/v1/forecast`
        );

        const responseStatus = res.status();
        const responseText = await res.text();

        console.log('Response Status:', responseStatus);
        console.log('Response Text:', responseText);

        // Document actual behavior
        expect(responseStatus).toBe(200);

        await page.goto('about:blank');

    } catch (error: any) {

        status = 'failed';
        errorMessage = error.message;
        throw error;

    } finally {

        await endTest(
            "TC_015_runId_15",
            logs,
            startTime,
            status,
            testInfo,
            errorMessage
        );
    }
});


});
