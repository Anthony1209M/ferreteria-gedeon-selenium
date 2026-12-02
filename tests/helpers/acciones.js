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

// ruta para encontrar la fila de la tabla que tiene ese codigo
function xpathFila(codigo) {
    return "//tbody[@id='cuerpoTabla']/tr[td[1]='" + codigo + "']";
}

// le da al boton Editar de la fila y espera a que el formulario cambie de modo
async function editarProducto(driver, codigo) {
    const fila = await driver.wait(until.elementLocated(By.xpath(xpathFila(codigo))), 5000);
    await fila.findElement(By.css('.btn-editar')).click();

    await driver.wait(async () => {
        const titulo = await driver.findElement(By.id('tituloForm')).getText();
        return titulo === 'Editar producto';
    }, 5000);
}

// espera a que una celda de la fila tenga cierto valor
// indices: 0 codigo, 1 nombre, 2 categoria, 3 precio, 4 stock
async function esperarCeldaFila(driver, codigo, indice, valor) {
    await driver.wait(async () => {
        const filas = await driver.findElements(By.xpath(xpathFila(codigo)));
        if (filas.length === 0) return false;

        const celdas = await filas[0].findElements(By.css('td'));
        return (await celdas[indice].getText()) === String(valor);
    }, 5000);
}

// le da al boton Eliminar de la fila (sale el aviso de confirmacion del navegador)
async function clickEliminar(driver, codigo) {
    const fila = await driver.wait(until.elementLocated(By.xpath(xpathFila(codigo))), 5000);
    await fila.findElement(By.css('.btn-eliminar')).click();
}

// espera a que salga el aviso y lo devuelve para aceptarlo o cancelarlo
async function esperarAlerta(driver) {
    await driver.wait(until.alertIsPresent(), 5000);
    return driver.switchTo().alert();
}

// espera a que ya no exista ninguna fila con ese codigo
async function esperarSinFila(driver, codigo) {
    await driver.wait(async () => {
        const filas = await driver.findElements(By.xpath(xpathFila(codigo)));
        return filas.length === 0;
    }, 5000);
}

async function existeFila(driver, codigo) {
    const filas = await driver.findElements(By.xpath(xpathFila(codigo)));
    return filas.length > 0;
}

// le da al boton Cerrar sesion y espera a volver al login
async function cerrarSesion(driver) {
    await driver.findElement(By.id('btnSalir')).click();
    await driver.wait(until.urlContains('login.html'), 5000);
}

// pide la lista de productos a la api y devuelve solo el codigo http (200, 401, etc)
async function estadoApiProductos(driver) {
    return driver.executeAsyncScript(function (callback) {
        fetch('/api/productos').then(function (r) { callback(r.status); });
    });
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
    esperarFilaConCodigo,
    editarProducto,
    esperarCeldaFila,
    clickEliminar,
    esperarAlerta,
    esperarSinFila,
    existeFila,
    cerrarSesion,
    estadoApiProductos
};