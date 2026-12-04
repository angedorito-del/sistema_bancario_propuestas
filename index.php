<?php
// Versionado de recursos para evitar caché del navegador tras cambios
$cssVer = @filemtime(__DIR__ . '/assets/css/styles.css') ?: 1;
$uiVer  = @filemtime(__DIR__ . '/assets/js/ui.js') ?: 1;
$jsVer  = @filemtime(__DIR__ . '/assets/js/app.js') ?: 1;
?>
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Sistema Bancario</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet">
    <link href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.11.3/font/bootstrap-icons.min.css" rel="stylesheet">
    <link href="assets/css/styles.css?v=<?= $cssVer ?>" rel="stylesheet">
</head>
<body>
    <header class="navbar bb-topbar sticky-top">
        <div class="container" style="max-width: 980px;">
            <span class="navbar-brand d-flex align-items-center gap-2 fw-bold text-primary mb-0">
                <span class="bb-brand-mark" aria-hidden="true"><span></span><span></span><span></span></span>
                Sistema Bancario
            </span>
            <div class="d-flex align-items-center gap-2">
                <span id="nav-user" class="small text-body-secondary d-none d-sm-inline"></span>
                <button id="header-action" type="button" class="btn btn-outline-primary btn-sm" hidden></button>
            </div>
        </div>
    </header>

    <main class="container py-4" style="max-width: 980px;">
        <h1 id="header-title" class="h4 fw-bold mb-3">Iniciar sesión</h1>
        <div id="global-alert" role="status" aria-live="polite"></div>

        <!-- 1. VISTA LOGIN -->
        <section id="view-login" class="view-section">
            <div class="row justify-content-center">
                <div class="col-12 col-md-7 col-lg-5">
                    <div class="bb-card p-4">
                        <form id="form-login" novalidate>
                            <div class="mb-3">
                                <label for="login-username" class="form-label fw-semibold">Usuario</label>
                                <input type="text" id="login-username" class="form-control" autocomplete="username" required>
                            </div>
                            <div class="mb-4">
                                <label for="login-password" class="form-label fw-semibold">Contraseña</label>
                                <input type="password" id="login-password" class="form-control" autocomplete="current-password" required>
                            </div>
                            <button type="submit" class="btn btn-primary w-100">Iniciar sesión</button>
                            <p class="text-center small mt-3 mb-0">
                                ¿No tienes cuenta?
                                <button type="button" class="btn btn-link btn-sm p-0 align-baseline" data-goto="view-register">Regístrate</button>
                            </p>
                        </form>
                    </div>
                </div>
            </div>
        </section>

        <!-- 2. VISTA DE REGISTRO -->
        <section id="view-register" class="view-section" hidden>
            <div class="row justify-content-center">
                <div class="col-12 col-md-8 col-lg-6">
                    <div class="bb-card p-4">
                        <form id="form-register" autocomplete="off" novalidate>
                            <div class="mb-3">
                                <label for="reg-username" class="form-label fw-semibold">Usuario</label>
                                <input type="text" id="reg-username" class="form-control" maxlength="50" required>
                            </div>
                            <div class="mb-3">
                                <label for="reg-password" class="form-label fw-semibold">Contraseña</label>
                                <input type="password" id="reg-password" class="form-control" autocomplete="new-password" required>
                                <div class="form-text">Mínimo 6 caracteres.</div>
                            </div>
                            <div class="mb-3">
                                <label for="reg-phone" class="form-label fw-semibold">Número telefónico</label>
                                <input type="text" id="reg-phone" class="form-control" inputmode="numeric" maxlength="15" required>
                                <div class="form-text">De 10 a 15 dígitos.</div>
                            </div>
                            <div class="form-check mb-3">
                                <input type="checkbox" id="reg-is-admin" class="form-check-input">
                                <label for="reg-is-admin" class="form-check-label">Registrarse como administrador</label>
                            </div>
                            <div id="admin-code-group" class="mb-3" hidden>
                                <label for="reg-admin-code" class="form-label fw-semibold">Código de verificación</label>
                                <input type="text" id="reg-admin-code" class="form-control">
                            </div>
                            <div class="d-flex flex-wrap gap-2">
                                <button type="submit" class="btn btn-primary">Registrar usuario</button>
                                <button type="button" class="btn btn-outline-secondary" data-goto="view-login">Volver</button>
                            </div>
                        </form>
                    </div>
                </div>
            </div>
        </section>

        <!-- 3. VISTA DE USUARIO (PANEL DEL CLIENTE) -->
        <section id="view-user" class="view-section" hidden>
            <div class="bb-balance-card p-4 mb-4">
                <div class="small text-uppercase bb-balance-subtext fw-semibold">Saldo actual</div>
                <div id="user-balance" class="display-6 fw-bold bb-balance-amount bb-tabular">—</div>
                <div class="small bb-balance-subtext">Número de cuenta: <span id="user-account" class="bb-tabular">—</span></div>
            </div>
            <div class="row g-3">
                <div class="col-12 col-md-4">
                    <button type="button" class="bb-quick-action d-flex align-items-center gap-3 p-3 w-100 text-start" data-goto="view-transfer">
                        <span class="bb-quick-icon"><i class="bi bi-send"></i></span><span class="fw-semibold">Realizar transferencias</span>
                    </button>
                </div>
                <div class="col-12 col-md-4">
                    <button type="button" class="bb-quick-action d-flex align-items-center gap-3 p-3 w-100 text-start" data-goto="view-movements">
                        <span class="bb-quick-icon"><i class="bi bi-list-ul"></i></span><span class="fw-semibold">Consultar movimientos</span>
                    </button>
                </div>
                <div class="col-12 col-md-4">
                    <button type="button" class="bb-quick-action d-flex align-items-center gap-3 p-3 w-100 text-start" data-goto="view-deposit">
                        <span class="bb-quick-icon"><i class="bi bi-cash-coin"></i></span><span class="fw-semibold">Depositar dinero</span>
                    </button>
                </div>
            </div>
        </section>

        <!-- 4. VISTA DE ADMINISTRADOR -->
        <section id="view-admin" class="view-section" hidden>
            <div class="bb-card p-3 p-md-4">
                <div class="row g-2 align-items-end mb-3">
                    <div class="col-12 col-md-7">
                        <label for="clients-search" class="form-label small fw-semibold">Buscar cliente</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-search"></i></span>
                            <input type="search" id="clients-search" class="form-control" placeholder="Filtrar por usuario, teléfono o N° de cuenta...">
                        </div>
                    </div>
                    <div class="col-12 col-md-5 text-md-end">
                        <span class="badge text-bg-light border text-dark">Mostrando <strong id="clients-count">0</strong> de <strong id="clients-total">0</strong></span>
                    </div>
                </div>
                <div class="table-responsive border rounded-3">
                    <table class="table table-hover align-middle mb-0">
                        <thead>
                            <tr><th>ID</th><th>Usuario</th><th>Teléfono</th><th>N° Cuenta</th><th>Saldo</th><th class="text-end">Acción</th></tr>
                        </thead>
                        <tbody id="admin-clients-body"></tbody>
                    </table>
                </div>
            </div>
        </section>

        <!-- 5. VISTA DE MOVIMIENTOS -->
        <section id="view-movements" class="view-section" hidden>
            <div class="bb-card p-3 p-md-4">
                <div class="table-responsive border rounded-3">
                    <table class="table align-middle mb-0">
                        <thead>
                            <tr><th>Fecha</th><th>Tipo</th><th>Cantidad</th><th>Destinatario (Usuario / Cuenta)</th></tr>
                        </thead>
                        <tbody id="movements-body"></tbody>
                    </table>
                </div>
            </div>
        </section>

        <!-- 6. VISTA DE TRANSFERENCIAS -->
        <section id="view-transfer" class="view-section" hidden>
            <div class="bb-card p-4">
                <form id="form-transfer" autocomplete="off" novalidate>
                    <p class="text-body-secondary">Saldo disponible: <strong id="transfer-available" class="bb-tabular">—</strong></p>
                    <div class="mb-3 bb-search-wrapper">
                        <label for="transfer-search" class="form-label fw-semibold">Cuenta o cliente a buscar</label>
                        <div class="input-group">
                            <span class="input-group-text"><i class="bi bi-person-search"></i></span>
                            <input type="text" id="transfer-search" class="form-control" placeholder="Usuario o número de cuenta"
                                   role="combobox" aria-autocomplete="list" aria-expanded="false" aria-controls="transfer-results">
                        </div>
                        <ul id="transfer-results" class="list-group bb-search-results" role="listbox" hidden></ul>
                    </div>
                    <div class="mb-4">
                        <label for="transfer-amount" class="form-label fw-semibold">Cantidad a transferir ($ MXN)</label>
                        <input type="number" id="transfer-amount" class="form-control" min="0.01" step="0.01" required>
                    </div>
                    <button type="submit" class="btn btn-primary"><i class="bi bi-send me-1"></i>Transferir</button>
                </form>
            </div>
        </section>

        <!-- 7. VISTA DE DEPÓSITO -->
        <section id="view-deposit" class="view-section" hidden>
            <div class="bb-card p-4">
                <form id="form-deposit" autocomplete="off" novalidate>
                    <div class="mb-3">
                        <label for="deposit-amount" class="form-label fw-semibold">Cantidad a ingresar ($ MXN)</label>
                        <input type="number" id="deposit-amount" class="form-control" min="0.01" step="0.01" required>
                    </div>
                    <div class="mb-4">
                        <label for="deposit-code" class="form-label fw-semibold">Código de validación</label>
                        <input type="text" id="deposit-code" class="form-control" required>
                    </div>
                    <button type="submit" class="btn btn-primary"><i class="bi bi-check2-circle me-1"></i>Validar y depositar</button>
                </form>
            </div>
        </section>

        <!-- 8. VISTA DE DETALLE DE CLIENTE (SOLO ADMIN) -->
        <section id="view-client-detail" class="view-section" hidden>
            <div class="row g-3">
                <div class="col-12 col-lg-4">
                    <div class="bb-card p-4 h-100">
                        <dl class="mb-0">
                            <dt class="small text-body-secondary">Usuario</dt><dd id="detail-username" class="fw-semibold">—</dd>
                            <dt class="small text-body-secondary">Teléfono</dt><dd id="detail-phone" class="bb-tabular">—</dd>
                            <dt class="small text-body-secondary">Número de cuenta</dt><dd id="detail-account" class="bb-tabular">—</dd>
                            <dt class="small text-body-secondary">Saldo</dt><dd id="detail-balance" class="fw-bold bb-tabular mb-0">—</dd>
                        </dl>
                    </div>
                </div>
                <div class="col-12 col-lg-8">
                    <div class="bb-card p-3 p-md-4">
                        <h2 class="h6 fw-bold mb-3">Movimientos del cliente</h2>
                        <div class="table-responsive border rounded-3">
                            <table class="table align-middle mb-0">
                                <thead>
                                    <tr><th>Fecha</th><th>Tipo</th><th>Cantidad</th><th>Destinatario (Usuario / Cuenta)</th></tr>
                                </thead>
                                <tbody id="detail-movements-body"></tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

    <!-- Modal de confirmación para eliminar (suspender) clientes -->
    <div class="modal fade" id="confirm-delete-modal" tabindex="-1" aria-labelledby="confirm-delete-title" aria-hidden="true">
        <div class="modal-dialog modal-dialog-centered">
            <div class="modal-content">
                <div class="modal-header">
                    <h2 class="modal-title h5 fw-bold text-danger" id="confirm-delete-title"><i class="bi bi-exclamation-triangle me-2"></i>Confirmar eliminación</h2>
                    <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Cerrar"></button>
                </div>
                <div class="modal-body">
                    <p class="small text-body-secondary">El cliente quedará suspendido: ya no podrá iniciar sesión ni aparecerá en el directorio. Su historial de movimientos se conserva.</p>
                    <ul class="list-group small">
                        <li class="list-group-item d-flex justify-content-between"><span>Cliente</span><strong id="modal-delete-name">—</strong></li>
                        <li class="list-group-item d-flex justify-content-between"><span>Número de cuenta</span><strong id="modal-delete-account" class="bb-tabular">—</strong></li>
                        <li class="list-group-item d-flex justify-content-between"><span>Saldo</span><strong id="modal-delete-balance" class="bb-tabular">—</strong></li>
                    </ul>
                </div>
                <div class="modal-footer">
                    <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancelar</button>
                    <button type="button" class="btn btn-danger" id="btn-confirm-delete"><i class="bi bi-trash me-1"></i>Eliminar cliente</button>
                </div>
            </div>
        </div>
    </div>

    <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"></script>
    <script src="assets/js/ui.js?v=<?= $uiVer ?>"></script>
    <script src="assets/js/app.js?v=<?= $jsVer ?>"></script>
</body>
</html>
