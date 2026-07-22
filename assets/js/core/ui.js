(function () {
    "use strict";

    const modalRoot = document.getElementById("modal-root");
    const toastRegion = document.getElementById("toast-region");
    let elementoAnterior;
    let fechandoModal = false;

    function abrirModal(titulo, conteudo) {
        elementoAnterior = document.activeElement;
        modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header><div><p class="eyebrow">AgendaFlow</p><h2 id="modal-title">${window.AgendaUtils.escapar(titulo)}</h2></div><button class="icon-button" type="button" data-modal-close aria-label="Fechar">×</button></header><div class="modal-content">${conteudo}</div></section></div>`;
        document.body.classList.add("modal-open");
        return modalRoot.querySelector(".modal");
    }

    function fecharModal() {
        const backdrop = modalRoot.querySelector(".modal-backdrop");
        if (!backdrop || fechandoModal) return;
        fechandoModal = true;
        backdrop.classList.add("is-closing");
        document.body.classList.remove("modal-open");
        const atraso = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 160;
        window.setTimeout(() => {
            modalRoot.innerHTML = "";
            if (elementoAnterior && typeof elementoAnterior.focus === "function") elementoAnterior.focus();
            elementoAnterior = null;
            fechandoModal = false;
        }, atraso);
    }

    function toast(texto, tipo) {
        const item = document.createElement("div");
        item.className = `toast toast-${tipo || "info"}`;
        item.setAttribute("role", "status");
        item.textContent = texto;
        toastRegion.appendChild(item);
        window.setTimeout(() => item.remove(), 4200);
    }

    function toastComAcao(texto, rotulo, aoExecutar) {
        const item = document.createElement("div");
        item.className = "toast toast-info toast-action";
        item.setAttribute("role", "status");
        const mensagem = document.createElement("span");
        mensagem.textContent = texto;
        const botao = document.createElement("button");
        botao.type = "button";
        botao.textContent = rotulo;
        botao.addEventListener("click", async () => {
            botao.disabled = true;
            try { await aoExecutar(); item.remove(); } catch (erro) { toast(erro.message || "Não foi possível desfazer esta ação.", "erro"); }
        });
        item.append(mensagem, botao);
        toastRegion.appendChild(item);
        window.setTimeout(() => item.remove(), 7000);
    }

    function carregarBotao(botao, carregando, texto) {
        if (!botao) return;
        if (carregando) {
            botao.dataset.rotuloOriginal = botao.textContent;
            botao.disabled = true;
            botao.classList.add("is-loading");
            if (texto) botao.textContent = texto;
        } else {
            botao.disabled = false;
            botao.classList.remove("is-loading");
            if (botao.dataset.rotuloOriginal) botao.textContent = botao.dataset.rotuloOriginal;
        }
    }

    function confirmar(titulo, texto, aoConfirmar, rotulo, classe) {
        const dialog = abrirModal(titulo, `<p class="confirm-text">${window.AgendaUtils.escapar(texto)}</p><div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Cancelar</button><button class="button ${classe || "button-danger"}" type="button" data-confirm>${window.AgendaUtils.escapar(rotulo || "Excluir")}</button></div>`);
        const botao = dialog.querySelector("[data-confirm]");
        botao.addEventListener("click", async () => {
            carregarBotao(botao, true, "Aguarde...");
            try { await aoConfirmar(); } catch (erro) { toast(erro.message || "Não foi possível concluir esta ação.", "erro"); carregarBotao(botao, false); }
        });
        botao.focus();
    }

    function limparErros(form) {
        form.querySelectorAll(".is-invalid").forEach((campo) => campo.classList.remove("is-invalid"));
        form.querySelectorAll(".field-error").forEach((erro) => erro.remove());
    }

    function mostrarErros(form, erros) {
        carregarBotao(form.querySelector('[type="submit"]'), false);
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
        document.addEventListener("submit", (event) => {
            const form = event.target;
            if (form.matches(".entity-form")) carregarBotao(form.querySelector('[type="submit"]'), true, "Salvando...");
        }, true);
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
        window.addEventListener("unhandledrejection", (event) => {
            event.preventDefault();
            const form = modalRoot.querySelector(".entity-form");
            if (form) carregarBotao(form.querySelector('[type="submit"]'), false);
            toast(event.reason?.message || "Não foi possível concluir a ação nos seus dados locais.", "erro");
        });
    }

    window.AgendaUI = { abrirModal, fecharModal, toast, toastComAcao, carregarBotao, confirmar, limparErros, mostrarErros, iniciar };
}());
