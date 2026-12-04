# Sistema Bancario — Propuestas de frontend

Sistema bancario de transferencias entre asociados: PHP POO + PDO, AJAX (Fetch API) y MySQL/MariaDB
(base de datos `Bank`, ver `database/banco_db.sql`).

La rama **`main`** es el proyecto base (frontend simple, una sola página). Cada propuesta aplica el
frontend Bootstrap del equipo 4 de una forma distinta, **sin modificar el backend ni la base de datos**,
y en las tres se agrega el filtro dinámico de clientes del panel de administrador.

| Rama | Propuesta | Navegación |
|---|---|---|
| `propuesta-1` | Frontend de 8 páginas del equipo 4 + traductor de nombres en `api.js` | Páginas separadas |
| `propuesta-2` | Frontend de 8 páginas del equipo 4 leyendo los nombres en español del backend | Páginas separadas |
| `propuesta-3` | Página única actual (`index.php` + `app.js`) con diseño Bootstrap del equipo 4 | Una sola página |

Cada rama tiene su propio README con el detalle de los cambios.

## Puesta en marcha (XAMPP)
1. Ejecutar `database/banco_db.sql` en phpMyAdmin (crea la base `Bank`).
2. Copiar el proyecto a `C:\xampp\htdocs\sistema_bancario\` y abrir `http://localhost/sistema_bancario/`.
3. Usuarios de prueba: `admin1`, `Messi`, `Cristiano` — contraseña `Prueba123`.
