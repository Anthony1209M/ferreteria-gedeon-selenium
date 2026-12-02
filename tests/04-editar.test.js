const assert = require('assert');
const { By } = require('selenium-webdriver');
const { crearDriver } = require('./helpers/driver');
const { tomarCaptura } = require('./helpers/capturas');
const {
    entrarAlInventario,
    esperarFilas,
    esperarMensaje,
    crearProductoApi,
    borrarProductoApi,
    llenarFormulario,
    guardarFormulario,
    editarProducto,
    esperarCeldaFila
} = require('./helpers/acciones');
const config = require('./config');

describe('FG-05 Editar un producto', function () {
    let driver;

    const sufijo = Date.now().toString().slice(-6);

    // producto que voy a editar y otro solo para probar el codigo repetido
    const base = {
        codigo: 'EDI-' + sufijo,
        nombre: 'Llave de prueba ' + sufijo,
        categoria: 'Pruebas',
        precio: 500,
        stock: 5
    };
    const otro = {
        codigo: 'OTR-' + sufijo,
        nombre: 'Otro producto ' + sufijo,
        categoria: 'Pruebas',
        precio: 100,
        stock: 2
    };

    before(async function () {
        driver = await crearDriver();
        await entrarAlInventario(driver);
        await crearProductoApi(driver, base);
        await crearProductoApi(driver, otro);
    });

    after(async function () {
        await borrarProductoApi(driver, base.codigo);
        await borrarProductoApi(driver, otro.codigo);
        await driver.quit();
    });

    beforeEach(async function () {
        await driver.get(config.URL_BASE + '/inventario');
        await esperarFilas(driver);
    });

    afterEach(async function () {
        await tomarCaptura(this, driver);
    });

    it('FG-05 camino feliz: al editar el precio, la tabla se actualiza con el valor nuevo', async function () {
        await editarProducto(driver, base.codigo);

        // el formulario debe traer los datos del producto
        const codigoCampo = await driver.findElement(By.id('codigo')).getAttribute('value');
        assert.strictEqual(codigoCampo, base.codigo);

        await llenarFormulario(driver, { precio: '777' });
        await guardarFormulario(driver);

        const mensaje = await esperarMensaje(driver, 'mensajeForm');
        assert.ok(mensaje.includes('Producto actualizado'));

        await esperarCeldaFila(driver, base.codigo, 3, '777');
    });

        it('FG-05 negativa: editar un producto con el codigo de otro muestra el aviso y no guarda', async function () {
        await editarProducto(driver, base.codigo);

        await llenarFormulario(driver, { codigo: otro.codigo });
        await guardarFormulario(driver);

        const mensaje = await esperarMensaje(driver, 'mensajeForm');
        assert.ok(mensaje.includes('Ya existe un producto'));

        const clase = await driver.findElement(By.id('mensajeForm')).getAttribute('class');
        assert.ok(clase.includes('error'));
    });

        it('FG-05 limites: un stock en 0 se guarda y la tabla lo muestra', async function () {
        await editarProducto(driver, base.codigo);

        await llenarFormulario(driver, { stock: '0' });
        await guardarFormulario(driver);

        const mensaje = await esperarMensaje(driver, 'mensajeForm');
        assert.ok(mensaje.includes('Producto actualizado'));

        await esperarCeldaFila(driver, base.codigo, 4, '0');
    });
});