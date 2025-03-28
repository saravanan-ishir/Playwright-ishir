// tests/sample.spec.js  

const { chromium, firefox } = require("playwright");  
const {  
  Eyes,  
  Target,  
  ClassicRunner,  
  BatchInfo,  
} = require("@applitools/eyes-playwright");  
const { test, expect } = require("@playwright/test");  
const dotenv = require("dotenv");  

// Load environment variables from .env file  
dotenv.config();  

test.describe("Visual Testing with Applitools and Playwright", () => {  
  // Initialize the ClassicRunner outside of the hooks for parallel execution  
  const runner = new ClassicRunner();  
  const batch = new BatchInfo("Ishir Website UI test");  

  // Initialize Applitools Eyes before each test  
  test.beforeEach(async ({}, testInfo) => {  
    // Initialize the Eyes object  
    const eyes = new Eyes(runner);  
    eyes.setApiKey(process.env.APPLITOOLS_API_KEY);  

    if (!process.env.APPLITOOLS_API_KEY) {  
      console.error("Error: APPLITOOLS_API_KEY is missing in the environment variables");  
    }  

    eyes.setBatch(batch);  
    eyes.setForceFullPageScreenshot(true); // Capture full page  
    eyes.setMatchLevel("IgnoreColors"); // Match level can be 'Strict', 'Content', 'Layout', etc.  

    // Launch browser based on the test project name (Chromium or Firefox)  
    const browser = testInfo.project.name === 'chromium' ? await chromium.launch() : await firefox.launch();  
    const context = await browser.newContext({  
      recordVideo: {  
        dir: 'videos/', // Directory to save videos  
        size: { width: 1280, height: 720 } // Video size  
      }  
    });  
    const page = await context.newPage();  

    // Open Eyes session  
    await eyes.open(page, "My App9", testInfo.title, {  
      width: 1200,  
      height: 800,  
    });  

    // Store eyes and page in the test context for later use  
    testInfo.context = { eyes, page, context, browser };  
  });  

  // Close Eyes and browser after each test  
  test.afterEach(async ({}, testInfo) => {  
    const { eyes, context, browser } = testInfo.context;  

    try {  
      await eyes.close(); // Close Eyes session and trigger visual comparison  
    } catch (e) {  
      console.error("Error closing Eyes:", e);  
      await eyes.abortIfNotClosed(); // Ensure Eyes is properly closed in case of errors  
    } finally {  
      await context.close(); // Close the browser context  
      await browser.close(); // Close the browser after the Eyes session  
    }  
  });  

  // Define the actual test  
  test("should visually test a webpage", async ({}, testInfo) => {  
    const { eyes, page } = testInfo.context; // Access eyes and page from test context  

    await page.goto("https://www.ishir.com/");  

    // Wait for the page to fully load  
    await page.waitForLoadState('load');  

    // Create a visual checkpoint for the Home Page  
    await eyes.check("Home Page", Target.window().fully());  

    // Take a screenshot of the Home Page after loading  
    await page.screenshot({ path: 'home_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119503"]/a');  
    await eyes.check("company", Target.window().fully());   

    // Take a screenshot after navigating to the company page  
    await page.screenshot({ path: 'company_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119504"]/a');  
    await eyes.check("team", Target.window().fully());   

    // Take a screenshot after navigating to the team page  
    await page.screenshot({ path: 'team_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119505"]/a');  
    await eyes.check("careers", Target.window().fully());   

    // Take a screenshot after navigating to the careers page  
    await page.screenshot({ path: 'careers_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119506"]/a');  
    await eyes.check("events", Target.window().fully());   

    // Take a screenshot after navigating to the events page  
    await page.screenshot({ path: 'events_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119507"]/a');  
    await eyes.check("inthenews-2", Target.window().fully());   

    // Take a screenshot after navigating to the in the news page  
    await page.screenshot({ path: 'inthenews_page.png' });  

    // Optional: Wait for the popup to be visible before attempting to click  
    const closeButtonSelector = '//*[@id="exitpopup"]/div[1]';  

    try {  
      await page.waitForSelector(closeButtonSelector, { timeout: 5000 });  
      await page.click(closeButtonSelector);  
    } catch (error) {  
      console.error("Error clicking the popup button:", error);  
      await page.screenshot({ path: 'popup_error.png' }); // Screenshot if error occurs  
    }  

    // Create another visual checkpoint after clicking the popup  
    await eyes.check("Home Page After Popup", Target.window().fully());  

    // Assertions  
    await expect(page).toHaveURL(/.*ishir.com.*/);  
  });  
});  