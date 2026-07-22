(function () {
    "use strict";

    const modalRoot = document.getElementById("modal-root");
    const toastRegion = document.getElementById("toast-region");
    let elementoAnterior;

    function abrirModal(titulo, conteudo) {
        elementoAnterior = document.activeElement;
        modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header><div><p class="eyebrow">AgendaFlow</p><h2 id="modal-title">${window.AgendaUtils.escapar(titulo)}</h2></div><button class="icon-button" type="button" data-modal-close aria-label="Fechar">×</button></header><div class="modal-content">${conteudo}</div></section></div>`;
        document.body.classList.add("modal-open");
        return modalRoot.querySelector(".modal");
    }

    function fecharModal() {
        modalRoot.innerHTML = "";
        document.body.classList.remove("modal-open");
        if (elementoAnterior && typeof elementoAnterior.focus === "function") elementoAnterior.focus();
        elementoAnterior = null;
    }

    function toast(texto, tipo) {
        const item = document.createElement("div");
        item.className = `toast toast-${tipo || "info"}`;
        item.setAttribute("role", "status");
        item.textContent = texto;
        toastRegion.appendChild(item);
        window.setTimeout(() => item.remove(), 4200);
    }

    function confirmar(titulo, texto, aoConfirmar, rotulo, classe) {
        const dialog = abrirModal(titulo, `<p class="confirm-text">${window.AgendaUtils.escapar(texto)}</p><div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Cancelar</button><button class="button ${classe || "button-danger"}" type="button" data-confirm>${window.AgendaUtils.escapar(rotulo || "Excluir")}</button></div>`);
        const botao = dialog.querySelector("[data-confirm]");
        botao.addEventListener("click", async () => {
            try { await aoConfirmar(); } catch (erro) { toast(erro.message || "Não foi possível concluir esta ação.", "erro"); }
        });
        botao.focus();
    }

    function limparErros(form) {
        form.querySelectorAll(".is-invalid").forEach((campo) => campo.classList.remove("is-invalid"));
        form.querySelectorAll(".field-error").forEach((erro) => erro.remove());
    }

    function mostrarErros(form, erros) {
        limparErros(form);
        Object.entries(erros).forEach(([nome, mensagem]) => {
            const campo = form.elements[nome];
            const agrupamento = campo?.classList
                ? campo.closest(".field, .checkbox-field")
                : form.querySelector(`[name="${nome}"]`)?.closest(".field, .checkbox-field");
            if (!campo && !agrupamento) return;
            if (campo?.classList) campo.classList.add("is-invalid");
            if (agrupamento) agrupamento.classList.add("is-invalid");
            const erro = document.createElement("small");
            erro.className = "field-error";
            erro.textContent = mensagem;
            (agrupamento || campo.parentElement).appendChild(erro);
        });
        form.querySelector("input.is-invalid, select.is-invalid, textarea.is-invalid, .is-invalid input, .is-invalid select, .is-invalid textarea")?.focus();
    }

    function iniciar() {
        modalRoot.addEventListener("click", (event) => {
            if (event.target.matches("[data-modal-close], [data-modal-backdrop]")) fecharModal();
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && modalRoot.childElementCount) fecharModal();
            if (event.key !== "Tab" || !modalRoot.childElementCount) return;
            const focaveis = [...modalRoot.querySelectorAll("button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), a[href]")]
                .filter((elemento) => !elemento.hidden && !elemento.closest(".is-hidden"));
            if (!focaveis.length) return;
            const primeiro = focaveis[0];
            const ultimo = focaveis[focaveis.length - 1];
            if (event.shiftKey && document.activeElement === primeiro) { event.preventDefault(); ultimo.focus(); }
            else if (!event.shiftKey && document.activeElement === ultimo) { event.preventDefault(); primeiro.focus(); }
        });
    }

    window.AgendaUI = { abrirModal, fecharModal, toast, confirmar, limparErros, mostrarErros, iniciar };
}());
