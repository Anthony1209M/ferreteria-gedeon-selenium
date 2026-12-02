const assert = require('assert');
const { By } = require('selenium-webdriver');
const { crearDriver } = require('./helpers/driver');
const { tomarCaptura } = require('./helpers/capturas');
const {
    entrarAlInventario,
    esperarFilas,
    crearProductoApi,
    borrarProductoApi,
    clickEliminar,
    esperarAlerta,
    esperarSinFila,
    existeFila,
    editarProducto
} = require('./helpers/acciones');
const config = require('./config');

describe('FG-06 Eliminar un producto', function () {
    let driver;

    const sufijo = Date.now().toString().slice(-6);

    // un producto distinto para cada prueba
    const paraEliminar = {
        codigo: 'ELI-' + sufijo,
        nombre: 'Martillo para eliminar ' + sufijo,
        categoria: 'Pruebas',
        precio: 300,
        stock: 4
    };
    const paraCancelar = {
        codigo: 'CAN-' + sufijo,
        nombre: 'Martillo para cancelar ' + sufijo,
        categoria: 'Pruebas',
        precio: 300,
        stock: 4
    };
    const paraEditar = {
        codigo: 'EDT-' + sufijo,
        nombre: 'Martillo en edicion ' + sufijo,
        categoria: 'Pruebas',
        precio: 300,
        stock: 4
    };

    before(async function () {
        driver = await crearDriver();
        await entrarAlInventario(driver);
        await crearProductoApi(driver, paraEliminar);
        await crearProductoApi(driver, paraCancelar);
        await crearProductoApi(driver, paraEditar);
    });

    after(async function () {
        // los que ya se borraron en las pruebas simplemente no se encuentran
        await borrarProductoApi(driver, paraEliminar.codigo);
        await borrarProductoApi(driver, paraCancelar.codigo);
        await borrarProductoApi(driver, paraEditar.codigo);
        await driver.quit();
    });

    beforeEach(async function () {
        await driver.get(config.URL_BASE + '/inventario');
        await esperarFilas(driver);
    });

    afterEach(async function () {
        // si una prueba fallo con el aviso abierto, lo cierro para poder tomar la captura
        try {
            await driver.switchTo().alert().dismiss();
        } catch (e) {}

        await tomarCaptura(this, driver);
    });

    it('FG-06 camino feliz: al aceptar el aviso el producto desaparece de la tabla', async function () {
        await clickEliminar(driver, paraEliminar.codigo);

        const alerta = await esperarAlerta(driver);
        const textoAlerta = await alerta.getText();
        assert.ok(textoAlerta.includes(paraEliminar.nombre));
        await alerta.accept();

        await esperarSinFila(driver, paraEliminar.codigo);
    });

        it('FG-06 negativa: al cancelar el aviso el producto sigue en la tabla', async function () {
        await clickEliminar(driver, paraCancelar.codigo);

        const alerta = await esperarAlerta(driver);
        await alerta.dismiss();

        // espero un momento por si el sistema borrara algo por error
        await driver.sleep(800);

        assert.strictEqual(await existeFila(driver, paraCancelar.codigo), true);
    });

        it('FG-06 limites: eliminar el producto que se esta editando deja el formulario limpio en modo agregar', async function () {
        await editarProducto(driver, paraEditar.codigo);

        await clickEliminar(driver, paraEditar.codigo);
        const alerta = await esperarAlerta(driver);
        await alerta.accept();

        await esperarSinFila(driver, paraEditar.codigo);

        const titulo = await driver.findElement(By.id('tituloForm')).getText();
        assert.strictEqual(titulo, 'Agregar producto');

        const codigoCampo = await driver.findElement(By.id('codigo')).getAttribute('value');
        assert.strictEqual(codigoCampo, '');
    });

});