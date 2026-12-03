# Ferretería Gedeón - Sistema de inventario

Proyecto base para la tarea de pruebas automatizadas con Selenium. Es un CRUD web para llevar el inventario de una ferretería, con login para entrar al sistema.

## Qué hace

- Login con usuario y contraseña (la clave se guarda encriptada con bcrypt)
- Ver la lista de productos
- Buscar productos por nombre
- Agregar productos nuevos
- Editar productos
- Eliminar productos (con confirmación)

## Tecnologías

- Node.js y Express
- SQL Server
- HTML, CSS y JavaScript (sin frameworks)
- Paquetes: express, mssql, dotenv, bcryptjs, express-session

## Cómo correrlo

1. Clonar el repositorio e instalar los paquetes:

```bash
git clone https://github.com/Anthony1209M/ferreteria-gedeon-selenium.git
cd ferreteria-gedeon-selenium
npm install
```

2. Abrir `database/script.sql` en SQL Server y ejecutarlo completo. Con eso se crea la base `FerreteriaGedeon`, las tablas y unos productos de prueba.

3. Crear un archivo `.env` en la raíz con los datos de tu SQL Server (hay un ejemplo en `.env.example`):

```
DB_USER=tu_usuario
DB_PASS=tu_clave
DB_SERVER=localhost
```

4. Crear el usuario administrador (solo se corre una vez):

```bash
node database/crear_admin.js
```

5. Levantar el servidor:

```bash
node server.js
```

6. Abrir `http://localhost:3000` y entrar con:

- Usuario: `admin`
- Contraseña: `admin123`


## Pruebas automatizadas con Selenium

Las pruebas están hechas con JavaScript, Selenium WebDriver y Mocha, y el reporte lo genera Mochawesome. Necesitan tener Google Chrome instalado.

### Cómo correrlas

1. Con la app y la base de datos funcionando, levantar el servidor en una terminal:

```bash
node server.js
```

2. En otra terminal, correr las pruebas:

```bash
npm test
```

3. Al terminar, abrir `reportes/reporte.html` en el navegador. Las capturas de cada prueba están en `reportes/capturas/` y también se ven dentro del reporte.

### Historias de usuario y pruebas

Las historias están en Jira con sus criterios de aceptación y de rechazo. Cada una tiene 3 pruebas: camino feliz, negativa y de límites.

| Historia | Qué se prueba | Archivo |
|----------|---------------|---------|
| FG-02 | Iniciar sesión | `tests/01-login.test.js` |
| FG-03 | Ver y buscar productos | `tests/02-buscar.test.js` |
| FG-04 | Agregar un producto | `tests/03-crear.test.js` |
| FG-05 | Editar un producto | `tests/04-editar.test.js` |
| FG-06 | Eliminar un producto | `tests/05-eliminar.test.js` |
| FG-07 | Cerrar sesión y proteger el inventario | `tests/06-sesion.test.js` |

Las pruebas crean sus propios productos de prueba y los borran al terminar, así que no dependen de los datos que haya en la base.