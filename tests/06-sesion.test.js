const assert = require('assert');
const { until } = require('selenium-webdriver');
const { crearDriver } = require('./helpers/driver');
const { tomarCaptura } = require('./helpers/capturas');
const {
    abrirLogin,
    entrarAlInventario,
    esperarFilas,
    cerrarSesion,
    estadoApiProductos
} = require('./helpers/acciones');
const config = require('./config');

describe('FG-07 Cerrar sesión y proteger el inventario', function () {
    let driver;

    before(async function () {
        driver = await crearDriver();
    });

    after(async function () {
        await driver.quit();
    });

    // cada prueba empieza sin sesion (abrirLogin borra las cookies)
    beforeEach(async function () {
        await abrirLogin(driver);
    });

    afterEach(async function () {
        await tomarCaptura(this, driver);
    });

    it('FG-07 camino feliz: al cerrar sesion vuelve a la pagina de login', async function () {
        await entrarAlInventario(driver);
        await esperarFilas(driver);

        await cerrarSesion(driver);

        const url = await driver.getCurrentUrl();
        assert.ok(url.includes('login.html'));
    });

    it('FG-07 negativa: entrar a /inventario sin sesion manda al login', async function () {
    await driver.get(config.URL_BASE + '/inventario');
    await driver.wait(until.urlContains('login.html'), 5000);

    const url = await driver.getCurrentUrl();
    assert.ok(url.includes('login.html'));
    assert.ok(!url.includes('/inventario'));
    });

    it('FG-07 limites: la api de productos responde 200 con sesion y 401 justo despues de cerrarla', async function () {
    await entrarAlInventario(driver);
    await esperarFilas(driver);

    assert.strictEqual(await estadoApiProductos(driver), 200);

    await cerrarSesion(driver);

    assert.strictEqual(await estadoApiProductos(driver), 401);
    });

});