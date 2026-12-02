const { By } = require('selenium-webdriver');
const config = require('../config');

// abre el login y borra las cookies para empezar sin sesion
async function abrirLogin(driver) {
    await driver.get(config.URL_BASE + '/login.html');
    await driver.manage().deleteAllCookies();
    await driver.get(config.URL_BASE + '/login.html');
}

async function iniciarSesion(driver, usuario, clave) {
    const campoUsuario = await driver.findElement(By.id('usuario'));
    const campoClave = await driver.findElement(By.id('clave'));

    await campoUsuario.clear();
    await campoUsuario.sendKeys(usuario);
    await campoClave.clear();
    await campoClave.sendKeys(clave);

    await driver.findElement(By.css('button[type="submit"]')).click();
}

// espera a que aparezca un texto en el elemento y lo devuelve
async function esperarMensaje(driver, id) {
    const elemento = await driver.findElement(By.id(id || 'mensaje'));
    await driver.wait(async () => (await elemento.getText()).trim() !== '', 5000);
    return elemento.getText();
}

module.exports = { abrirLogin, iniciarSesion, esperarMensaje };