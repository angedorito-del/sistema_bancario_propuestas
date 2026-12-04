'use strict';

/**
 * Utilidades de interfaz Bootstrap 5 (adaptadas de js/core/ui.js del frontend del equipo 4):
 * alertas, toasts, botones con spinner, etiquetas de tipo de movimiento y modal de confirmación.
 */
window.AppUI = (() => {
    function showAlert(containerId, message, type = 'danger') {
        const container = document.getElementById(containerId);
        if (!container) return;
        if (!message) {
            container.replaceChildren();
            return;
        }
        const icon = type === 'success' ? 'bi-check-circle-fill' : (type === 'info' ? 'bi-info-circle-fill' : 'bi-exclamation-triangle-fill');
        const alertEl = document.createElement('div');
        alertEl.className = `alert alert-${type} alert-dismissible fade show d-flex align-items-start gap-2 mb-3`;
        alertEl.setAttribute('role', 'alert');
        const i = document.createElement('i');
        i.className = `bi ${icon} mt-1 flex-shrink-0`;
        const text = document.createElement('div');
        text.className = 'flex-grow-1';
        text.textContent = message;
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'btn-close';
        close.setAttribute('data-bs-dismiss', 'alert');
        close.setAttribute('aria-label', 'Cerrar');
        alertEl.append(i, text, close);
        container.replaceChildren(alertEl);
    }

    function showToast(message, type = 'success') {
        let container = document.getElementById('toast-container');
        if (!container) {
            container = document.createElement('div');
            container.id = 'toast-container';
            container.className = 'toast-container position-fixed bottom-0 end-0 p-3';
            document.body.appendChild(container);
        }
        const toastEl = document.createElement('div');
        toastEl.className = `toast align-items-center border-0 ${type === 'success' ? 'text-bg-success' : 'text-bg-danger'}`;
        toastEl.setAttribute('role', 'status');
        toastEl.setAttribute('aria-live', 'polite');
        const wrap = document.createElement('div');
        wrap.className = 'd-flex';
        const body = document.createElement('div');
        body.className = 'toast-body';
        body.textContent = message;
        const close = document.createElement('button');
        close.type = 'button';
        close.className = 'btn-close btn-close-white me-2 m-auto';
        close.setAttribute('data-bs-dismiss', 'toast');
        close.setAttribute('aria-label', 'Cerrar');
        wrap.append(body, close);
        toastEl.appendChild(wrap);
        container.appendChild(toastEl);
        if (window.bootstrap) {
            const t = new bootstrap.Toast(toastEl, { delay: 4500 });
            toastEl.addEventListener('hidden.bs.toast', () => toastEl.remove());
            t.show();
        } else {
            setTimeout(() => toastEl.remove(), 4500);
        }
    }

    /** Deshabilita el botón y muestra un spinner mientras dura la petición. */
    function setButtonBusy(btn, busy, label = 'Procesando...') {
        if (!btn) return;
        if (busy) {
            if (!btn.dataset.originalHtml) btn.dataset.originalHtml = btn.innerHTML;
            btn.disabled = true;
            btn.innerHTML = `<span class="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>${label}`;
        } else {
            btn.disabled = false;
            if (btn.dataset.originalHtml) btn.innerHTML = btn.dataset.originalHtml;
        }
    }

    function movementTypeMeta(tipo) {
        if (tipo === 'deposito') return { label: 'Depósito', badge: 'text-bg-success' };
        if (tipo === 'transferencia_recibida') return { label: 'Transferencia recibida', badge: 'text-bg-primary' };
        return { label: 'Transferencia enviada', badge: 'text-bg-secondary' };
    }

    /**
     * Modal Bootstrap de confirmación. Devuelve una promesa que se resuelve en true
     * si el usuario confirma y en false si cancela o cierra el modal.
     */
    function confirmModal(modalId, confirmBtnId) {
        const modalEl = document.getElementById(modalId);
        const btn = document.getElementById(confirmBtnId);
        if (!window.bootstrap || !modalEl || !btn) return Promise.resolve(window.confirm('¿Confirmar la operación?'));
        const modal = bootstrap.Modal.getOrCreateInstance(modalEl);
        return new Promise((resolve) => {
            let confirmed = false;
            const onConfirm = () => { confirmed = true; modal.hide(); };
            const onHidden = () => {
                btn.removeEventListener('click', onConfirm);
                modalEl.removeEventListener('hidden.bs.modal', onHidden);
                resolve(confirmed);
            };
            btn.addEventListener('click', onConfirm);
            modalEl.addEventListener('hidden.bs.modal', onHidden);
            modal.show();
        });
    }

    return { showAlert, showToast, setButtonBusy, movementTypeMeta, confirmModal };
})();
