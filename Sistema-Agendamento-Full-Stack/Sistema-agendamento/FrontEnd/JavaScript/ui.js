(function () {
    function obterContainer() {
        let container = document.querySelector(".toast-container");

        if (!container) {
            container = document.createElement("div");
            container.className = "toast-container";
            container.setAttribute("aria-live", "polite");
            container.setAttribute("aria-atomic", "true");
            document.body.appendChild(container);
        }

        return container;
    }

    window.mostrarToast = function (mensagem, tipo) {
        const toast = document.createElement("div");
        const variante = tipo || "sucesso";

        toast.className = "toast toast-" + variante;
        toast.setAttribute("role", "status");

        const icone = document.createElement("span");
        icone.className = "toast-icon";
        icone.textContent = variante === "erro" ? "!" : "✓";

        const texto = document.createElement("span");
        texto.textContent = mensagem;

        const fechar = document.createElement("button");
        fechar.type = "button";
        fechar.className = "toast-close";
        fechar.setAttribute("aria-label", "Fechar mensagem");
        fechar.textContent = "×";
        fechar.addEventListener("click", () => toast.remove());

        toast.append(icone, texto, fechar);
        obterContainer().appendChild(toast);

        window.setTimeout(() => {
            toast.classList.add("toast-saindo");
            toast.addEventListener("animationend", () => toast.remove(), { once: true });
        }, 4200);
    };
}());
