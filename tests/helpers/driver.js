const { Builder } = require('selenium-webdriver');
const chrome = require('selenium-webdriver/chrome');

async function crearDriver() {
    const opciones = new chrome.Options();
    opciones.addArguments('--window-size=1366,768');

    const driver = await new Builder()
        .forBrowser('chrome')
        .setChromeOptions(opciones)
        .build();

    return driver;
}

module.exports = { crearDriver };