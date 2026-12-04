'use strict';

let currentUser = null;
let selectedTarget = null;   // { ID_cuenta, Numero_cuenta, Nombre }
let allClients = [];         // directorio del administrador (para el filtro dinámico)

const API_URL = 'controllers/ApiController.php';

// Configuración del encabezado de cada una de las 8 vistas
const VIEWS = {
    'view-login':         { title: () => 'Iniciar sesión' },
    'view-register':      { title: () => 'Registro de usuario' },
    'view-user':          { title: () => `Bienvenido, ${currentUser?.Nombre || ''}`, action: 'Salir', onAction: () => logout() },
    'view-admin':         { title: () => 'Clientes registrados', action: 'Salir', onAction: () => logout() },
    'view-movements':     { title: () => `Movimientos de la cuenta ${formatAccount(currentUser?.Numero_cuenta)}`, action: 'Volver', onAction: () => showView('view-user') },
    'view-transfer':      { title: () => 'Transferencias', action: 'Volver', onAction: () => showView('view-user') },
    'view-deposit':       { title: () => 'Depósito', action: 'Volver', onAction: () => showView('view-user') },
    'view-client-detail': { title: () => 'Detalle de cliente', action: 'Volver a clientes', onAction: () => loadAdminClients() },
};

const $ = (id) => document.getElementById(id);

/* ------------------------------------------------------------------ */
/* Utilidades                                                          */
/* ------------------------------------------------------------------ */

async function apiRequest(action, data = {}) {
    try {
        const response = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'same-origin',
            body: JSON.stringify(data)
        });
        const json = await response.json();
        if (response.status === 401 && json.auth === false && currentUser) {
            // La sesión expiró en el servidor: regresar al login
            resetClientState();
            showView('view-login');
        }
        return json;
    } catch (err) {
        return { status: false, message: 'No se pudo comunicar con el servidor. Verifique que Apache y MySQL estén activos.' };
    }
}

/** Alerta Bootstrap bajo el título: verde si la operación salió bien, roja si no. */
function showAlert(msg, ok = false) {
    AppUI.showAlert('global-alert', msg, ok ? 'success' : 'danger');
}
function hideAlert() {
    AppUI.showAlert('global-alert', '');
}

const moneyFmt = new Intl.NumberFormat('es-MX', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
function formatMoney(value, signed = false) {
    const n = Number(value) || 0;
    const sign = signed ? (n < 0 ? '-' : '+') : (n < 0 ? '-' : '');
    return `${sign}$${moneyFmt.format(Math.abs(n))} MXN`;
}

function formatAccount(n) {
    if (!n) return '—';
    return String(n);
}

function el(tag, props = {}, children = []) {
    const node = document.createElement(tag);
    Object.entries(props).forEach(([k, v]) => {
        if (k === 'className') node.className = v;
        else if (k === 'text') node.textContent = v;
        else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
        else node.setAttribute(k, v);
    });
    children.forEach(c => node.appendChild(typeof c === 'string' ? document.createTextNode(c) : c));
    return node;
}

function emptyRow(tbody, cols, text) {
    tbody.replaceChildren(el('tr', {}, [el('td', { colspan: String(cols), className: 'text-center text-body-secondary py-4', text })]));
}

/** Deshabilita el formulario y muestra un spinner en su botón principal mientras dura la petición. */
async function withBusy(form, fn) {
    const buttons = form.querySelectorAll('button');
    const submit = form.querySelector('button[type="submit"]');
    buttons.forEach(b => b.disabled = true);
    AppUI.setButtonBusy(submit, true);
    try { return await fn(); }
    finally {
        AppUI.setButtonBusy(submit, false);
        buttons.forEach(b => b.disabled = false);
    }
}

/* ------------------------------------------------------------------ */
/* Navegación entre vistas                                             */
/* ------------------------------------------------------------------ */

function showView(viewId) {
    document.querySelectorAll('.view-section').forEach(sec => { sec.hidden = sec.id !== viewId; });

    const cfg = VIEWS[viewId];
    $('header-title').textContent = cfg.title();
    const actionBtn = $('header-action');
    actionBtn.textContent = cfg.action || '';
    actionBtn.hidden = !cfg.action;
    actionBtn.onclick = cfg.onAction || null;
    $('nav-user').textContent = currentUser ? `${currentUser.Nombre} · ${currentUser.Rol === 'administrador' ? 'Administrador' : 'Cliente'}` : '';

    // Cargas al entrar a cada vista
    if (viewId === 'view-user') refreshSession();
    if (viewId === 'view-movements') loadMovements();
    if (viewId === 'view-transfer') resetTransferForm();
    if (viewId === 'view-deposit') $('form-deposit').reset();

    const firstInput = $(viewId).querySelector('input');
    if (firstInput && window.matchMedia('(pointer: fine)').matches) firstInput.focus();
}

function toggleAdminField() {
    const checked = $('reg-is-admin').checked;
    $('admin-code-group').hidden = !checked;
    if (!checked) $('reg-admin-code').value = '';
}

/* ------------------------------------------------------------------ */
/* Autenticación                                                       */
/* ------------------------------------------------------------------ */

async function registerUser(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const payload = {
        username: $('reg-username').value.trim(),
        password: $('reg-password').value,
        phone: $('reg-phone').value.trim(),
        is_admin: $('reg-is-admin').checked,
        admin_code: $('reg-admin-code').value.trim()
    };
    if (!payload.username || !payload.password || !payload.phone) return showAlert('Completa usuario, contraseña y número telefónico.');
    if (payload.is_admin && !payload.admin_code) return showAlert('Ingresa el código de verificación de administrador.');

    const res = await withBusy(form, () => apiRequest('register', payload));
    showAlert(res.message, res.status);
    if (res.status) {
        form.reset();
        toggleAdminField();
        $('login-username').value = payload.username;
        showView('view-login');
        $('login-password').focus();
    }
}

async function login(e) {
    e.preventDefault();
    const form = e.currentTarget;
    const username = $('login-username').value.trim();
    const password = $('login-password').value;
    if (!username || !password) return showAlert('Ingresa tu usuario y contraseña.');

    const res = await withBusy(form, () => apiRequest('login', { username, password }));
    if (!res.status) return showAlert(res.message);

    hideAlert();
    form.reset();
    enterSession(res.user);
}

function enterSession(user) {
    currentUser = user;
    if (currentUser.Rol === 'administrador') {
        loadAdminClients();
    } else {
        renderUserDashboard();
        showView('view-user');
    }
}

async function logout() {
    await apiRequest('logout');
    resetClientState();
    showView('view-login');
    showAlert('Sesión cerrada correctamente.', true);
}

function resetClientState() {
    currentUser = null;
    selectedTarget = null;
    allClients = [];
}

/* ------------------------------------------------------------------ */
/* Panel del cliente                                                   */
/* ------------------------------------------------------------------ */

function renderUserDashboard() {
    if (!currentUser) return;
    $('user-account').textContent = formatAccount(currentUser.Numero_cuenta);
    $('user-balance').textContent = formatMoney(currentUser.Balance);
    $('transfer-available').textContent = formatMoney(currentUser.Balance);
}

async function refreshSession() {
    const res = await apiRequest('session_info');
    if (res.status) {
        currentUser = res.user;
        renderUserDashboard();
    }
}

async function loadMovements() {
    const tbody = $('movements-body');
    emptyRow(tbody, 4, 'Cargando movimientos...');
    const res = await apiRequest('history');
    if (!res.status) {
        emptyRow(tbody, 4, res.message || 'No fue posible cargar el historial.');
        return;
    }
    renderMovements(tbody, res.movements);
}

/** Tabla de movimientos: Fecha, Tipo (regla 10: depósito o transferencia), Cantidad y Destinatario. */
function renderMovements(tbody, movements) {
    if (!movements.length) {
        emptyRow(tbody, 4, 'Sin movimientos registrados en esta cuenta.');
        return;
    }
    tbody.replaceChildren(...movements.map(m => {
        const meta = AppUI.movementTypeMeta(m.tipo);
        const positive = Number(m.cantidad) >= 0;
        return el('tr', {}, [
            el('td', { className: 'bb-tabular text-body-secondary', text: m.fecha }),
            el('td', {}, [el('span', { className: `badge ${meta.badge}`, text: meta.label })]),
            el('td', { className: `bb-tabular fw-semibold ${positive ? 'text-success' : 'text-danger'}`, text: formatMoney(m.cantidad, true) }),
            el('td', {}, [
                el('div', { className: 'fw-medium', text: m.contraparte_usuario }),
                el('small', { className: 'text-body-secondary bb-tabular', text: m.contraparte_cuenta })
            ])
        ]);
    }));
}

/* ------------------------------------------------------------------ */
/* Transferencias con búsqueda AJAX en tiempo real                     */
/* ------------------------------------------------------------------ */

let searchTimer = null;
let searchSeq = 0;
let focusedIndex = -1;

function resetTransferForm() {
    $('form-transfer').reset();
    $('transfer-search').classList.remove('is-valid');
    selectedTarget = null;
    closeResults();
    renderUserDashboard();
}

function closeResults() {
    $('transfer-results').hidden = true;
    $('transfer-search').setAttribute('aria-expanded', 'false');
    focusedIndex = -1;
}

function onSearchInput() {
    // Al escribir de nuevo se descarta la selección previa
    if (selectedTarget) {
        selectedTarget = null;
        $('transfer-search').classList.remove('is-valid');
    }
    clearTimeout(searchTimer);
    const q = $('transfer-search').value.trim();
    if (!q) return closeResults();
    searchTimer = setTimeout(() => runSearch(q), 250);
}

async function runSearch(q) {
    const seq = ++searchSeq;
    const res = await apiRequest('search_clients', { query: q });
    if (seq !== searchSeq) return; // respuesta obsoleta
    const list = $('transfer-results');
    focusedIndex = -1;

    if (!res.status) {
        list.replaceChildren(el('li', { className: 'list-group-item small text-danger', text: res.message }));
    } else if (!res.results.length) {
        list.replaceChildren(el('li', { className: 'list-group-item small text-body-secondary', text: 'Sin coincidencias.' }));
    } else {
        list.replaceChildren(...res.results.map(r => el('li', {
            role: 'option',
            className: 'list-group-item list-group-item-action d-flex justify-content-between',
            onmousedown: (ev) => { ev.preventDefault(); selectRecipient(r); }
        }, [
            el('span', { className: 'fw-semibold small', text: r.Nombre }),
            el('span', { className: 'small text-body-secondary bb-tabular', text: r.Numero_cuenta })
        ])));
    }
    list.hidden = false;
    $('transfer-search').setAttribute('aria-expanded', 'true');
}

function selectRecipient(r) {
    selectedTarget = r;
    const input = $('transfer-search');
    input.value = `${r.Nombre} (${r.Numero_cuenta})`;
    input.classList.add('is-valid');
    closeResults();
    $('transfer-amount').focus();
}

function onSearchKeydown(e) {
    const list = $('transfer-results');
    const items = [...list.querySelectorAll('li[role="option"]')];
    if (list.hidden || !items.length) return;
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        focusedIndex = (focusedIndex + (e.key === 'ArrowDown' ? 1 : -1) + items.length) % items.length;
        items.forEach((li, i) => li.classList.toggle('active', i === focusedIndex));
        items[focusedIndex].scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter' && focusedIndex >= 0) {
        e.preventDefault();
        items[focusedIndex].dispatchEvent(new MouseEvent('mousedown'));
    } else if (e.key === 'Escape') {
        closeResults();
    }
}

async function submitTransfer(e) {
    e.preventDefault();
    if (!selectedTarget) return showAlert('Seleccione un destinatario de la lista de resultados.');
    const amount = parseFloat($('transfer-amount').value);
    if (!(amount > 0)) return showAlert('Ingrese un monto válido mayor a cero.');
    if (currentUser && amount > Number(currentUser.Balance)) return showAlert('Saldo insuficiente para realizar la transferencia.');

    const res = await withBusy(e.currentTarget, () => apiRequest('transfer', {
        target: selectedTarget.Numero_cuenta,
        amount
    }));
    showAlert(res.message, res.status);
    if (res.status) {
        AppUI.showToast('Transferencia realizada.');
        await refreshSession();
        resetTransferForm();
    }
}

/* ------------------------------------------------------------------ */
/* Depósitos                                                           */
/* ------------------------------------------------------------------ */

async function submitDeposit(e) {
    e.preventDefault();
    const amount = parseFloat($('deposit-amount').value);
    const code = $('deposit-code').value.trim();
    if (!(amount > 0)) return showAlert('La cantidad a ingresar debe ser mayor a 0.');
    if (!code) return showAlert('Ingrese el código de validación.');

    const form = e.currentTarget;
    const res = await withBusy(form, () => apiRequest('deposit', { amount, code }));
    showAlert(res.message, res.status);
    if (res.status) {
        AppUI.showToast('Depósito acreditado.');
        form.reset();
        await refreshSession();
        showView('view-user');
    }
}

/* ------------------------------------------------------------------ */
/* Administración                                                      */
/* ------------------------------------------------------------------ */

async function loadAdminClients() {
    showView('view-admin');
    const tbody = $('admin-clients-body');
    emptyRow(tbody, 6, 'Cargando clientes...');
    const res = await apiRequest('admin_clients');
    if (!res.status) {
        emptyRow(tbody, 6, res.message || 'No fue posible cargar los clientes.');
        return;
    }
    allClients = res.clients;
    applyClientFilter();
}

/**
 * Filtro dinámico del directorio (rúbrica: "opción de búsqueda/filtrado dinámico").
 * Se hace en el navegador sobre la lista ya cargada; el backend no cambia.
 * Busca por ID, usuario, teléfono o número de cuenta (ignora mayúsculas y guiones).
 */
function applyClientFilter() {
    const q = $('clients-search').value.trim().toLowerCase();
    const qDigits = q.replace(/\D/g, '');
    const filtered = !q ? allClients : allClients.filter(c => {
        const text = [c.ID_Usuario, c.Nombre, c.Telefono, c.Numero_cuenta].join(' ').toLowerCase();
        const digits = [c.Telefono, c.Numero_cuenta].join(' ').replace(/\D/g, '');
        return text.includes(q) || (qDigits.length > 0 && digits.includes(qDigits));
    });
    $('clients-count').textContent = String(filtered.length);
    $('clients-total').textContent = String(allClients.length);
    renderClients(filtered);
}

function renderClients(clients) {
    const tbody = $('admin-clients-body');
    if (!clients.length) {
        emptyRow(tbody, 6, allClients.length ? 'Ningún cliente coincide con la búsqueda.' : 'Aún no hay clientes registrados.');
        return;
    }
    tbody.replaceChildren(...clients.map(c => el('tr', {}, [
        el('td', { className: 'bb-tabular text-body-secondary', text: String(c.ID_Usuario) }),
        el('td', { className: 'fw-semibold', text: c.Nombre }),
        el('td', { className: 'bb-tabular', text: c.Telefono }),
        el('td', { className: 'bb-tabular', text: c.Numero_cuenta }),
        el('td', {}, [el('span', { className: `badge bb-tabular ${Number(c.Balance) === 0 ? 'text-bg-secondary' : 'text-bg-success'}`, text: formatMoney(c.Balance) })]),
        el('td', { className: 'text-end' }, [
            el('div', { className: 'd-inline-flex gap-2' }, [
                el('button', { type: 'button', className: 'btn btn-sm btn-outline-primary', text: 'Detalles de cliente', onclick: () => loadClientDetails(c.ID_Usuario) }),
                deleteButton(c)
            ])
        ])
    ])));
}

/** Botón Eliminar: solo se habilita si el saldo de la cuenta es 0 (regla 9). El servidor lo valida de nuevo. */
function deleteButton(c) {
    const btn = el('button', { type: 'button', className: 'btn btn-sm btn-outline-danger', onclick: () => deleteClient(c, btn) }, [
        el('i', { className: 'bi bi-trash me-1' }), 'Eliminar'
    ]);
    if (Number(c.Balance) !== 0) {
        btn.disabled = true;
        btn.title = 'Solo se pueden eliminar clientes con saldo en 0';
    }
    return btn;
}

async function deleteClient(c, btn) {
    $('modal-delete-name').textContent = c.Nombre;
    $('modal-delete-account').textContent = c.Numero_cuenta;
    $('modal-delete-balance').textContent = formatMoney(c.Balance);
    if (!await AppUI.confirmModal('confirm-delete-modal', 'btn-confirm-delete')) return;

    AppUI.setButtonBusy(btn, true, 'Eliminando...');
    const res = await apiRequest('delete_client', { user_id: c.ID_Usuario });
    showAlert(res.message, res.status);
    if (res.status) {
        AppUI.showToast(res.message);
        await loadAdminClients();
    } else {
        AppUI.setButtonBusy(btn, false);
    }
}

async function loadClientDetails(userId) {
    const res = await apiRequest('client_details', { user_id: userId });
    if (!res.status) return showAlert(res.message);
    const c = res.client;
    $('detail-username').textContent = c.Nombre;
    $('detail-phone').textContent = c.Telefono;
    $('detail-account').textContent = c.Numero_cuenta;
    $('detail-balance').textContent = formatMoney(c.Balance);
    renderMovements($('detail-movements-body'), res.movements);
    hideAlert();
    showView('view-client-detail');
}

/* ------------------------------------------------------------------ */
/* Inicialización                                                      */
/* ------------------------------------------------------------------ */

document.addEventListener('DOMContentLoaded', async () => {
    $('form-login').addEventListener('submit', login);
    $('form-register').addEventListener('submit', registerUser);
    $('form-transfer').addEventListener('submit', submitTransfer);
    $('form-deposit').addEventListener('submit', submitDeposit);
    $('reg-is-admin').addEventListener('change', toggleAdminField);
    $('reg-phone').addEventListener('input', (e) => { e.target.value = e.target.value.replace(/\D/g, '').slice(0, 15); });
    $('clients-search').addEventListener('input', applyClientFilter);

    const search = $('transfer-search');
    search.addEventListener('input', onSearchInput);
    search.addEventListener('keydown', onSearchKeydown);
    search.addEventListener('blur', () => setTimeout(closeResults, 100));

    document.querySelectorAll('[data-goto]').forEach(btn =>
        btn.addEventListener('click', () => { hideAlert(); showView(btn.dataset.goto); })
    );

    // Restaurar sesión activa si el usuario recarga la página
    const res = await apiRequest('session_info');
    if (res.status) enterSession(res.user);
    else showView('view-login');
});
