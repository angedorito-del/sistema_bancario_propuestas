# Sistema Bancario — Propuesta 3: página única con diseño Bootstrap

Se conserva la arquitectura actual del proyecto: **una sola página** (`index.php`) con las
8 vistas como secciones que se muestran sin recargar, y la misma lógica de `assets/js/app.js`.
Se cambia el diseño a Bootstrap 5 usando la hoja de estilos del frontend del equipo 4
(rama `equipo4` de `datallizer/sistema-bancario3A`). Backend y base de datos **sin cambios**.

## Cambios
- `index.php`: marcado Bootstrap (tarjetas, formularios, tablas responsivas, modal) con los mismos IDs.
- `assets/css/styles.css`: hoja de estilos del equipo 4 (sustituye a `console.css`).
- `assets/js/ui.js` (nuevo): alertas y toasts de Bootstrap, botones con spinner, etiquetas de tipo de
  movimiento y modal de confirmación (adaptado del `ui.js` del equipo 4).
- `assets/js/app.js`: misma lógica; ahora usa `ui.js`, valida campos vacíos antes de enviar y agrega:
  - **Filtro dinámico de clientes** del administrador por ID, usuario, teléfono o número de cuenta
    (en el navegador, el backend no filtra), con contador "Mostrando X de Y".
  - Columna **Tipo** en movimientos (depósito, transferencia enviada o recibida).
  - Modal de confirmación para eliminar (suspender) clientes.

## Sin cambios
`config/`, `controllers/`, `models/` y `database/banco_db.sql`.

## Estructura
```
config/Database.php            controllers/ApiController.php
models/ (User, Account, Deposit, Transfer)     database/banco_db.sql
assets/
├── css/styles.css
└── js/ui.js  app.js
index.php   (las 8 vistas)
```

Bootstrap y Bootstrap Icons se cargan desde CDN (requiere internet).
Usuarios de prueba del script: `admin1`, `Messi`, `Cristiano` — contraseña `Prueba123`.
