const assert = require('assert');
const { until } = require('selenium-webdriver');
const { crearDriver } = require('./helpers/driver');
const { tomarCaptura } = require('./helpers/capturas');
const { abrirLogin, iniciarSesion, esperarMensaje } = require('./helpers/acciones');
const config = require('./config');

describe('FG-02 Iniciar sesión', function () {
    let driver;

    before(async function () {
        driver = await crearDriver();
    });

    after(async function () {
        await driver.quit();
    });

    beforeEach(async function () {
        await abrirLogin(driver);
    });

    // la captura se toma al terminar cada prueba, haya pasado o fallado
    afterEach(async function () {
        await tomarCaptura(this, driver);
    });

    it('FG-02 camino feliz: entra al inventario con usuario y clave correctos', async function () {
        await iniciarSesion(driver, config.USUARIO, config.CLAVE);
        await driver.wait(until.urlContains('/inventario'), 5000);

        const url = await driver.getCurrentUrl();
        assert.ok(url.includes('/inventario'));
    });

        it('FG-02 negativa: con clave incorrecta muestra el mensaje de error', async function () {
        await iniciarSesion(driver, config.USUARIO, 'clave-mala');

        const mensaje = await esperarMensaje(driver);
        assert.ok(mensaje.includes('incorrectos'));

        const url = await driver.getCurrentUrl();
        assert.ok(url.includes('login.html'));
    });

    it('FG-02 limites: un usuario de 60 caracteres es rechazado', async function () {
        // la columna usuario de la base solo acepta 50
        const usuarioLargo = 'a'.repeat(60);
        await iniciarSesion(driver, usuarioLargo, config.CLAVE);

        const mensaje = await esperarMensaje(driver);
        assert.ok(mensaje.includes('incorrectos'));

        const url = await driver.getCurrentUrl();
        assert.ok(url.includes('login.html'));
    });

});