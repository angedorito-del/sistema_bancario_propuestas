# Sistema Bancario — Propuesta 1: frontend del equipo 4 con traductor

Frontend de 8 páginas con Bootstrap 5 (tomado de la rama `equipo4` de
`datallizer/sistema-bancario3A`, carpeta `frontend/`) conectado **sin cambios** al
backend PHP y a la base de datos `Bank` de este proyecto.

## Cómo se conecta
- `frontend/js/core/api.js` llama a `../controllers/ApiController.php` (las mismas acciones AJAX).
- El backend responde con nombres en español (`Nombre`, `Rol`, `Balance`, `Numero_cuenta`…);
  las vistas usan nombres en inglés (`username`, `role`, `balance`, `account_number`…).
  **`api.js` traduce cada respuesta** (`adaptUser`, `adaptRecipient`) antes de entregarla a las vistas.
- `index.php` redirige a `frontend/index.html`.

## Cambios sobre el frontend original
- `js/core/api.js`: ruta del backend y traductor de nombres.
- `js/core/ui.js`: el modal de eliminar explica que el cliente queda **suspendido** (así funciona el backend).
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
