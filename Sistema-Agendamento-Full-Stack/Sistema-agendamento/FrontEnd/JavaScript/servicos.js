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

        document.querySelectorAll("#servicosTableBody tr").forEach(linha => {
            linha.style.display = linha.textContent.toLowerCase().includes(texto) ? "" : "none";
        });
    });
}

function configurarAcoes() {
    const tabela = document.getElementById("servicosTableBody");

    tabela.addEventListener("click", evento => {
        const botao = evento.target.closest("button");
        if (!botao) {
            return;
        }

        const linha = botao.closest("tr");
        const servico = linha.children[1].textContent;

        if (botao.classList.contains("btn-secondary")) {
            window.mostrarToast("A edição de " + servico + " será disponibilizada em breve.", "info");
        }

        if (botao.classList.contains("btn-danger") && window.confirm("Deseja excluir o serviço \"" + servico + "\"?")) {
            linha.remove();
            window.mostrarToast("Serviço removido da lista.", "sucesso");
        }
    });
}
