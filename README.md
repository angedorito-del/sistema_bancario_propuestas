# Sistema Bancario — Propuesta 2: frontend del equipo 4 en español

Frontend de 8 páginas con Bootstrap 5 (tomado de la rama `equipo4` de
`datallizer/sistema-bancario3A`, carpeta `frontend/`) adaptado para leer **directamente**
los nombres en español que devuelve el backend, los mismos de la base de datos `Bank`.
Backend y base de datos **sin cambios**.

## Cómo se conecta
- `frontend/js/core/api.js` llama a `../controllers/ApiController.php` (las mismas acciones AJAX).
  No hay traductor: las vistas usan `Nombre`, `Telefono`, `Rol`, `Balance`, `Numero_cuenta`,
  `ID_Usuario`, `ID_cuenta`.
- Roles en español en todo el frontend: `requireAuth('cliente' | 'administrador')` y
  `data-role="cliente" | "administrador"` en los menús.
- `index.php` redirige a `frontend/index.html`.

## Cambios sobre el frontend original
- `js/core/api.js`: ruta del backend.
- `js/core/ui.js` y `js/views/*.js`: nombres de campos y roles en español (≈100 referencias).
- Páginas con menú (`inicio`, `movimientos`, `transferir`, `depositar`, `clientes`, `cliente-detalle`): `data-role` en español.
- `js/core/ui.js`: el modal de eliminar explica que el cliente queda **suspendido**.
- `js/views/clientes.js`: **filtro dinámico de clientes** del administrador por ID, usuario,
  teléfono o número de cuenta, hecho en el navegador (el backend no filtra).

## Sin cambios
`config/`, `controllers/`, `models/` y `database/banco_db.sql`.

## Estructura
```
config/Database.php            controllers/ApiController.php
models/ (User, Account, Deposit, Transfer)     database/banco_db.sql
frontend/
├── index.html  registro.html  inicio.html  clientes.html
├── cliente-detalle.html  movimientos.html  transferir.html  depositar.html
├── assets/css/styles.css
└── js/core/{api,ui}.js   js/views/*.js
index.php  -> redirige a frontend/
```

Bootstrap y Bootstrap Icons se cargan desde CDN (requiere internet).
Usuarios de prueba del script: `admin1`, `Messi`, `Cristiano` — contraseña `Prueba123`.
