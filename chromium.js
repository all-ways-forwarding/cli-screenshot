const puppeteer = require('puppeteer-core');
const {execSync} = require('child_process');


async function getScreenshot(url, type, quality, fullPage, landscape = false, margin) {

    if (process.env.APP_ENV !== 'local') {
        try {
            var browser = await puppeteer.connect({browserWSEndpoint: `wss://production-sfo.browserless.io?token=${process.env.BROWSERLESS_TOKEN}`});
        } catch (error) {
            if (!process.env.SCREENSHOT_BACKUP_HOST) throw error;

            var browser = await puppeteer.connect({browserWSEndpoint: `ws://${process.env.SCREENSHOT_BACKUP_HOST}/?token=${process.env.SCREENSHOT_BACKUP_TOKEN}`});
        }
    } else {
        const executablePath = execSync('which google-chrome');
        var browser = await puppeteer.launch({
            acceptInsecureCerts: true,
            executablePath: executablePath.toString().trim(),
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
    }

    const page = await browser.newPage();
    await page.goto(url, {
        waitUntil: 'networkidle0'
    });

    let file;

    switch (type) {
        case 'pdf':
            file = await page.pdf({printBackground: true, landscape, margin});
            break;
        default:
            file = await page.screenshot({type, quality, fullPage, landscape});
    }

    await browser.close();

    return Buffer.from(file).toString('base64');
}

module.exports = {getScreenshot};
