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
    eyes.setMatchLevel("IgnoreColors"); // Default match level for most checks  
    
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

    // Create a visual checkpoint for the Home Page with 'IgnoreColors' match level  
    await eyes.check("Home Page - Ignore Colors", Target.window().fully());  

    // Take a screenshot of the Home Page after loading  
    await page.screenshot({ path: 'home_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119503"]/a');  
    // Check Company Page with 'Strict' match level  
    await eyes.check("Company Page - Strict", Target.window().matchLevel('Strict').fully());   

    // Take a screenshot after navigating to the company page  
    await page.screenshot({ path: 'company_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119504"]/a');  
    // Check Team Page with 'Content' match level  
    await eyes.check("Team Page - Content", Target.window().matchLevel('Content').fully());   

    // Take a screenshot after navigating to the team page  
    await page.screenshot({ path: 'team_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119505"]/a');  
    // Check Careers Page with 'Layout' match level  
    await eyes.check("Careers Page - Layout", Target.window().matchLevel('Layout').fully());   

    // Take a screenshot after navigating to the careers page  
    await page.screenshot({ path: 'careers_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119506"]/a');  
    // Check Events Page with 'None' match level  
    await eyes.check("Events Page - None", Target.window().matchLevel('None').fully());   

    // Take a screenshot after navigating to the events page  
    await page.screenshot({ path: 'events_page.png' });  

    await page.hover('//*[@id="menu-item-119502"]/a');  
    await page.click('//*[@id="menu-item-119507"]/a');  
    // Check In the News Page with 'IgnoreColors' match level again  
    await eyes.check("In the News Page - Ignore Colors", Target.window().fully());   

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

    // Create another visual checkpoint after clicking the popup with 'Content' match level  
    await eyes.check("Home Page After Popup - Content", Target.window().matchLevel('Content').fully());  

    // Assertions  
    await expect(page).toHaveURL(/.*ishir.com.*/);  
  });  
});  