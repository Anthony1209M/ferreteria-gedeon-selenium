const assert = require('assert');
const { crearDriver } = require('./helpers/driver');
const config = require('./config');

// Este test es solo de prueba para comprobar que todo funcion bien.
describe('Prueba de humo', function () {
    let driver;

    before(async function () {
        driver = await crearDriver();
    });

    after(async function () {
        await driver.quit();
    });

    it('abre la pagina de login', async function () {
        await driver.get(config.URL_BASE + '/login.html');
        const titulo = await driver.getTitle();
        assert.ok(titulo.includes('Login'));
    });
});