document.addEventListener("DOMContentLoaded", () => {
    configurarPesquisa();
    configurarAcoes();
});

function configurarPesquisa() {
    const campoPesquisa = document.querySelector(".search-area input");

    if (!campoPesquisa) {
        return;
    }

    campoPesquisa.addEventListener("input", () => {
        const texto = campoPesquisa.value.toLowerCase();

        document.querySelectorAll("#medicosTableBody tr").forEach(linha => {
            linha.style.display = linha.textContent.toLowerCase().includes(texto) ? "" : "none";
        });
    });
}

function configurarAcoes() {
    const tabela = document.getElementById("medicosTableBody");

    tabela.addEventListener("click", evento => {
        const botao = evento.target.closest("button");
        if (!botao) {
            return;
        }

        const linha = botao.closest("tr");
        const medico = linha.children[1].textContent;

        if (botao.classList.contains("btn-secondary")) {
            window.mostrarToast("A edição de " + medico + " será disponibilizada em breve.", "info");
        }

        if (botao.classList.contains("btn-danger") && window.confirm("Deseja excluir " + medico + "?")) {
            linha.remove();
            window.mostrarToast("Médico removido da lista.", "sucesso");
        }
    });
}
