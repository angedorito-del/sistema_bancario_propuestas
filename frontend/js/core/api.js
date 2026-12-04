'use strict';

/**
 * Capa de comunicación asíncrona AJAX (Fetch API) con el backend PHP.
 *
 * Propuesta 1: el backend y la base de datos usan nombres en español
 * (Nombre, Rol, Balance, Numero_cuenta…). Las vistas de este frontend usan
 * nombres en inglés (username, role, balance, account_number…), así que aquí
 * se traducen las respuestas. El backend no se modifica.
 */
window.AppAPI = (() => {
    const API_URL = '../controllers/ApiController.php';

    /* ------------------------------------------------------------------ */
    /* Traductor: nombres del backend (español) -> nombres de las vistas    */
    /* ------------------------------------------------------------------ */
    const ROLES = { administrador: 'admin', cliente: 'client' };

    function adaptUser(u) {
        if (!u) return u;
        return {
            id: u.ID_Usuario,
            username: u.Nombre,
            phone: u.Telefono,
            role: ROLES[u.Rol] || u.Rol || 'client',
            account_id: u.ID_cuenta,
            account_number: u.Numero_cuenta,
            account_formatted: u.Numero_cuenta,
            balance: u.Balance
        };
    }

    function adaptRecipient(r) {
        return {
            account_id: r.ID_cuenta,
            account_number: r.Numero_cuenta,
            account_formatted: r.Numero_cuenta,
            username: r.Nombre
        };
    }

    function adaptPayload(payload) {
        if (!payload || typeof payload !== 'object') return payload;
        const out = { ...payload };
        if (out.user) out.user = adaptUser(out.user);
        if (out.client) out.client = adaptUser(out.client);
        if (Array.isArray(out.clients)) out.clients = out.clients.map(adaptUser);
        if (Array.isArray(out.results)) out.results = out.results.map(adaptRecipient);
        // movements ya llegan con las claves que usan las vistas (tipo, fecha, cantidad, contraparte_*)
        return out;
    }

    async function request(action, data = {}, options = {}) {
        const { redirectOnAuthError = true } = options;

        if (window.location.protocol === 'file:') {
            return {
                status: false,
                message: 'Abre el proyecto desde un servidor web con PHP (por ejemplo http://localhost/sistema_bancario/) en lugar de abrir el archivo local directamente.'
            };
        }

        try {
            const response = await fetch(`${API_URL}?action=${encodeURIComponent(action)}`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                credentials: 'same-origin',
                body: JSON.stringify(data)
            });

            let payload;
            try {
                payload = await response.json();
            } catch {
                return {
                    status: false,
                    message: 'Respuesta inválida del servidor. Verifique que PHP esté ejecutándose correctamente.'
                };
            }

            if (response.status === 401 && payload && payload.auth === false && redirectOnAuthError) {
                window.location.replace('index.html?expired=1');
                return payload;
            }

            return adaptPayload(payload);
        } catch (err) {
            return {
                status: false,
                message: 'No se pudo conectar con el servidor. Verifique que Apache/PHP y MySQL estén activos.'
            };
        }
    }

    return {
        register: (payload) => request('register', payload, { redirectOnAuthError: false }),
        login: (username, password) => request('login', { username, password }, { redirectOnAuthError: false }),
        logout: () => request('logout', {}, { redirectOnAuthError: false }),
        getSession: () => request('session_info', {}, { redirectOnAuthError: false }),
        searchClients: (query) => request('search_clients', { query }),
        transfer: (target, amount) => request('transfer', { target, amount }),
        deposit: (amount, code) => request('deposit', { amount, code }),
        getHistory: () => request('history'),
        getAdminClients: () => request('admin_clients'),
        getClientDetails: (userId) => request('client_details', { user_id: userId }),
        deleteClient: (userId) => request('delete_client', { user_id: userId })
    };
})();
