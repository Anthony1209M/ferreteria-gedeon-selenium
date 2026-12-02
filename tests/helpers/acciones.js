const { By, until } = require('selenium-webdriver');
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

// entra con el admin y espera a estar dentro del inventario
async function entrarAlInventario(driver) {
    await abrirLogin(driver);
    await iniciarSesion(driver, config.USUARIO, config.CLAVE);
    await driver.wait(until.urlContains('/inventario'), 5000);
}

// espera a que la tabla tenga al menos una fila cargada
async function esperarFilas(driver) {
    await driver.wait(async () => {
        const filas = await driver.findElements(By.css('#cuerpoTabla tr'));
        return filas.length > 0;
    }, 5000);
}

async function contarFilas(driver) {
    const filas = await driver.findElements(By.css('#cuerpoTabla tr'));
    return filas.length;
}

async function esperarCantidadFilas(driver, cantidad) {
    await driver.wait(async () => (await contarFilas(driver)) === cantidad, 5000);
}

async function buscar(driver, texto) {
    const campo = await driver.findElement(By.id('buscador'));
    await campo.clear();
    await campo.sendKeys(texto);
}

// crea un producto de prueba llamando a la api desde el navegador (ya con sesion)
async function crearProductoApi(driver, producto) {
    return driver.executeAsyncScript(function (prod, callback) {
        fetch('/api/productos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(prod)
        }).then(function (r) { callback(r.status); });
    }, producto);
}

// borra un producto de prueba buscandolo por su codigo
async function borrarProductoApi(driver, codigo) {
    return driver.executeAsyncScript(function (cod, callback) {
        fetch('/api/productos')
            .then(function (r) { return r.json(); })
            .then(function (lista) {
                const p = lista.find(function (x) { return x.codigo === cod; });
                if (!p) { return callback(404); }
                return fetch('/api/productos/' + p.id, { method: 'DELETE' })
                    .then(function (r) { callback(r.status); });
            });
    }, codigo);
}

// llena los campos del formulario de producto (solo los que le pases)
async function llenarFormulario(driver, datos) {
    const campos = ['codigo', 'nombre', 'categoria', 'precio', 'stock'];

    for (const campo of campos) {
        if (datos[campo] === undefined) continue;

        const input = await driver.findElement(By.id(campo));
        await input.clear();
        await input.sendKeys(String(datos[campo]));
    }
}

async function guardarFormulario(driver) {
    await driver.findElement(By.id('btnGuardar')).click();
}

// espera a que la tabla muestre una fila con ese codigo
async function esperarFilaConCodigo(driver, codigo) {
    await driver.wait(async () => {
        const texto = await driver.findElement(By.id('cuerpoTabla')).getText();
        return texto.includes(codigo);
    }, 5000);
}

module.exports = {
    abrirLogin,
    iniciarSesion,
    esperarMensaje,
    entrarAlInventario,
    esperarFilas,
    contarFilas,
    esperarCantidadFilas,
    buscar,
    crearProductoApi,
    borrarProductoApi,
    llenarFormulario,
    guardarFormulario,
    esperarFilaConCodigo
};