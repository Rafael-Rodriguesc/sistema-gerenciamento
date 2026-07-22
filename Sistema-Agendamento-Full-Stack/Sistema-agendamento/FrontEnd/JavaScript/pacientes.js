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

        document.querySelectorAll("#pacientesTableBody tr").forEach(linha => {
            linha.style.display = linha.textContent.toLowerCase().includes(texto) ? "" : "none";
        });
    });
}

function configurarAcoes() {
    const tabela = document.getElementById("pacientesTableBody");

    tabela.addEventListener("click", async evento => {
        const botao = evento.target.closest("button");
        if (!botao) {
            return;
        }

        const linha = botao.closest("tr");
        const paciente = linha.children[1].textContent;

        if (botao.classList.contains("btn-secondary")) {
            window.mostrarToast("A edição de " + paciente + " será disponibilizada em breve.", "info");
        }

        if (botao.classList.contains("btn-danger") && window.confirm("Deseja excluir o paciente " + paciente + "?")) {
            if (!linha.dataset.id) {
                window.mostrarToast("Aguarde a sincronização com a API antes de excluir.", "erro");
                return;
            }

            botao.disabled = true;
            try {
                await window.BioClinApi.excluir("/pacientes/" + linha.dataset.id);
                linha.remove();
                window.mostrarToast("Paciente excluído com sucesso.", "sucesso");
            } catch (erro) {
                botao.disabled = false;
                window.mostrarToast(erro.message, "erro");
            }
        }
    });
}
