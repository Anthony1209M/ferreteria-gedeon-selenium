const fs = require('fs');
const path = require('path');
const addContext = require('mochawesome/addContext');

const CARPETA = path.join(__dirname, '..', '..', 'reportes', 'capturas');

// toma la captura y la pega en el reporte, dentro de la prueba que corresponde
async function tomarCaptura(contexto, driver) {
    fs.mkdirSync(CARPETA, { recursive: true });

    const prueba = contexto.currentTest;
    const nombre = prueba.title
        .replace(/[^a-z0-9]+/gi, '-')
        .toLowerCase() + '-' + prueba.state + '.png';

    const imagen = await driver.takeScreenshot();
    fs.writeFileSync(path.join(CARPETA, nombre), imagen, 'base64');

    addContext(contexto, { title: 'Captura de pantalla', value: 'capturas/' + nombre });
}

module.exports = { tomarCaptura };