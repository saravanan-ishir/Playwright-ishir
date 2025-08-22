// tests/sample.spec.js  

const { chromium, firefox } = require("playwright");  
const { test, expect } = require("@playwright/test");  
const dotenv = require("dotenv");  

dotenv.config();  

test.describe("Ishir forms testing using Playwright", () => {  
  let page, context, browser;  

  test.beforeEach(async ({}, testInfo) => {  
    // Launch the browser  
    browser = testInfo.project.name === 'chromium' ? await chromium.launch() : await firefox.launch();  
    context = await browser.newContext({  
      recordVideo: { dir: 'videos/', size: { width: 1280, height: 720 } },  
    });  
    page = await context.newPage();  
  });  

  // Make sure everything is closed correctly after each test  
  test.afterEach(async () => {  
    await page?.close();   // Safely close the page if it's defined  
    await context?.close(); // Safely close the context if it's defined  
    await browser?.close(); // Safely close the browser if it's defined  
  });  

  test("should test a webpage", async () => {  
    await page.goto("https://www.ishir.com/");  
    await page.waitForLoadState('load');  

    // Taking screenshot of the home page  
    await page.screenshot({ path: 'home_page.png' });  

    const getStartedLink = 'body > header > div:nth-child(2) > div > div > div > div.header_right_bx > ul > li.get_started > a';  
  
    // Wait for the element to be visible before interacting  
    await page.hover(getStartedLink);  
    await page.click(getStartedLink);  

    // Click through the steps with explicit waiting  
    await page.waitForSelector('//*[@id="stepOne"]/div[2]/div/div/label[1]');  
    await page.click('//*[@id="stepOne"]/div[2]/div/div/label[1]');   
    
    await page.waitForSelector('//*[@id="new_project"]');  
    await page.click('//*[@id="new_project"]');  
    
    await page.waitForSelector('//*[@id="stepThree"]/div[2]/div/div/label[1]');  
    await page.click('//*[@id="stepThree"]/div[2]/div/div/label[1]');  

    await page.waitForSelector('//*[@id="stepFour"]');  
    await page.click('//*[@id="offshore"]');  

    await page.waitForSelector('//*[@id="stepFive"]');  
    await page.click('//*[@id="multiple"]');  

    await page.waitForSelector('//*[@id="stepSix"]');  
    await page.click('//*[@id="longer_than_6_months"]'); 
    
await page.waitForSelector('//*[@id="stepSeven"]');  
await page.fill('//*[@id="contact_message"]', 'Test from ishir QA team');  

await page.waitForSelector('//*[@id="stepEight"]');  
    await page.click('//*[@id="withinNintyDays"]'); 

    await page.waitForSelector('//*[@id="stepNine"]/div[2]/div/div/label[1]');  
    await page.click('//*[@id="stepNine"]/div[2]/div/div/label[1]'); 

    await page.waitForSelector('//*[@id="contact_email"]');  
await page.fill('//*[@id="contact_email"]', 'snamburajan@ishir.com');  

await page.waitForSelector('//*[@id="company_name"]');  
await page.fill('//*[@id="company_name"]', 'Ishir');  

await page.waitForSelector('//*[@id="contact_name"]');  
await page.fill('//*[@id="contact_name"]', 'Saravanan');  
  
    await page.screenshot({ path: 'get-in-touch.png' });  

    // Handling the popup with timeout and visibility  
    const closeButtonSelector = '//*[@id="exitpopup"]/div[1]';  
    try {  
      await page.waitForSelector(closeButtonSelector, { timeout: 10000, state: 'visible' });  
      await page.click(closeButtonSelector);  
    } catch (error) {  
      console.error("Error clicking the popup button:", error);  
      await page.screenshot({ path: 'popup_error.png' });  
    }  

    // Final assertion to check URL  
    await expect(page).toHaveURL(/.*ishir.com.*/);  
  });  
});