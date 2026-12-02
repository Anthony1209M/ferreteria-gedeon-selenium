const assert = require('assert');
const { By } = require('selenium-webdriver');
const { crearDriver } = require('./helpers/driver');
const { tomarCaptura } = require('./helpers/capturas');

const {
    entrarAlInventario,
    esperarFilas,
    contarFilas,
    esperarCantidadFilas,
    buscar,
    esperarMensaje,
    crearProductoApi,
    borrarProductoApi
} = require('./helpers/acciones');
const config = require('./config');

describe('FG-03 Ver y buscar productos', function () {
    let driver;

    // producto de prueba con nombre unico para que la busqueda de 1 sola fila
    const sufijo = Date.now().toString().slice(-6);
    const producto = {
        codigo: 'TEST-' + sufijo,
        nombre: 'Sierra de prueba ' + sufijo,
        categoria: 'Pruebas',
        precio: 350,
        stock: 5
    };

    before(async function () {
        driver = await crearDriver();
        await entrarAlInventario(driver);
        await crearProductoApi(driver, producto);
    });

    after(async function () {
        await borrarProductoApi(driver, producto.codigo);
        await driver.quit();
    });

    beforeEach(async function () {
        await driver.get(config.URL_BASE + '/inventario');
        await esperarFilas(driver);
    });

    afterEach(async function () {
        await tomarCaptura(this, driver);
    });

    it('FG-03 camino feliz: la tabla muestra productos y al buscar por nombre sale solo el buscado', async function () {
        const totales = await contarFilas(driver);
        assert.ok(totales >= 1);

        await buscar(driver, producto.nombre);
        await esperarCantidadFilas(driver, 1);

        const texto = await driver.findElement(By.css('#cuerpoTabla tr')).getText();
        assert.ok(texto.includes(producto.codigo));
        assert.ok(texto.includes(producto.nombre));
    });

        it('FG-03 negativa: buscar algo que no existe muestra que no hay productos', async function () {
        await buscar(driver, 'zzzzzz');

        const mensaje = await esperarMensaje(driver, 'sinResultados');
        assert.ok(mensaje.includes('No hay productos'));
        assert.strictEqual(await contarFilas(driver), 0);
    });

        it('FG-03 limites: buscar en mayusculas da el mismo resultado que en minusculas', async function () {
        await buscar(driver, producto.nombre.toUpperCase());
        await esperarCantidadFilas(driver, 1);

        const texto = await driver.findElement(By.css('#cuerpoTabla tr')).getText();
        assert.ok(texto.includes(producto.codigo));
    });

});