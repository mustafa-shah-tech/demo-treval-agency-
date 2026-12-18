import {defineConfig, devices} from '@playwright/test';
const local='http://127.0.0.1:4173/demo-treval-agency-/';
const system=process.env.DTA_SYSTEM_BROWSER;
export default defineConfig({
  testDir:'tests',
  testMatch:'browser.spec.mjs',
  outputDir:process.env.DTA_LIVE_URL ? 'test-results/live' : 'test-results/local',
  timeout:50000,
  workers:2,
  reporter:'list',
  use:{baseURL:process.env.DTA_LIVE_URL || local,trace:'retain-on-failure'},
  projects:[
    {name:'chromium',use:{...devices['Desktop Chrome'], ...(system?{channel:system}:{})}},
    {name:'mobile',use:{...devices['Pixel 7'], ...(system?{channel:system}:{})}},
    {name:'firefox',use:{...devices['Desktop Firefox']}},
    {name:'webkit',use:{...devices['Desktop Safari']}}
  ],
  webServer:process.env.DTA_LIVE_URL ? undefined : {command:'node scripts/serve.mjs',url:local,reuseExistingServer:true}
});
