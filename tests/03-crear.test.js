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
    esperarFilaConCodigo
} = require('./helpers/acciones');
const config = require('./config');

describe('FG-04 Agregar un producto nuevo', function () {
    let driver;

    // aqui guardo los codigos que crean las pruebas para borrarlos al final
    const creados = [];
    const sufijo = Date.now().toString().slice(-6);

    before(async function () {
        driver = await crearDriver();
        await entrarAlInventario(driver);
    });

    after(async function () {
        for (const codigo of creados) {
            await borrarProductoApi(driver, codigo);
        }
        await driver.quit();
    });

    beforeEach(async function () {
        await driver.get(config.URL_BASE + '/inventario');
        await esperarFilas(driver);
    });

    afterEach(async function () {
        await tomarCaptura(this, driver);
    });

    it('FG-04 camino feliz: un producto con datos validos se guarda y aparece en la tabla', async function () {
        const codigo = 'CRE-' + sufijo;
        const nombre = 'Taladro de prueba ' + sufijo;
        creados.push(codigo);

        await llenarFormulario(driver, {
            codigo: codigo,
            nombre: nombre,
            categoria: 'Pruebas',
            precio: '1250.50',
            stock: '8'
        });
        await guardarFormulario(driver);

        const mensaje = await esperarMensaje(driver, 'mensajeForm');
        assert.ok(mensaje.includes('Producto guardado'));

        await esperarFilaConCodigo(driver, codigo);
        const tabla = await driver.findElement(By.id('cuerpoTabla')).getText();
        assert.ok(tabla.includes(nombre));
    });

    it('FG-04 negativa: un codigo que ya existe muestra el aviso y no se guarda', async function () {
    const codigo = 'DUP-' + sufijo;
    creados.push(codigo);

    // primero dejo un producto ya creado con ese codigo
    await crearProductoApi(driver, {
        codigo: codigo,
        nombre: 'Producto original ' + sufijo,
        categoria: 'Pruebas',
        precio: 100,
        stock: 1
    });

    // y luego intento guardar otro con el mismo codigo desde el formulario
    await llenarFormulario(driver, {
        codigo: codigo,
        nombre: 'Producto repetido ' + sufijo,
        precio: '200'
        });
        await guardarFormulario(driver);

    const mensaje = await esperarMensaje(driver, 'mensajeForm');
    assert.ok(mensaje.includes('Ya existe un producto'));

    const clase = await driver.findElement(By.id('mensajeForm')).getAttribute('class');
    assert.ok(clase.includes('error'));
    });

        it('FG-04 limites: un codigo de 20 caracteres se guarda y el caracter 21 no se acepta', async function () {
        // 3 + 13 + 4 = 20 caracteres justos
        const codigo20 = 'LIM' + Date.now() + 'XXXX';
        const codigo21 = codigo20 + 'Z';
        creados.push(codigo20);

        await llenarFormulario(driver, {
            codigo: codigo21,
            nombre: 'Producto limite ' + sufijo,
            precio: '99.99'
        });

        // el campo tiene maxlength=20, asi que la Z sobrante no entra
        const valorCampo = await driver.findElement(By.id('codigo')).getAttribute('value');
        assert.strictEqual(valorCampo.length, 20);
        assert.strictEqual(valorCampo, codigo20);

        await guardarFormulario(driver);

        const mensaje = await esperarMensaje(driver, 'mensajeForm');
        assert.ok(mensaje.includes('Producto guardado'));

        await esperarFilaConCodigo(driver, codigo20);
    });

});