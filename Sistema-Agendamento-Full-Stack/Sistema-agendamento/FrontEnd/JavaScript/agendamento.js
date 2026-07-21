document.addEventListener("DOMContentLoaded", () => {
    configurarPesquisa();
    configurarFiltroStatus();
    configurarNovoAgendamento();
    configurarAcoes();
});

function configurarPesquisa() {
    const campoPesquisa = document.getElementById("pesquisa");

    campoPesquisa.addEventListener("input", () => {
        const texto = campoPesquisa.value.toLowerCase();

        document.querySelectorAll("tbody tr").forEach(linha => {
            linha.style.display = linha.textContent.toLowerCase().includes(texto) ? "" : "none";
        });
    });
}

function configurarFiltroStatus() {
    const filtro = document.getElementById("filtroStatus");

    filtro.addEventListener("change", () => {
        const statusSelecionado = filtro.value.toLowerCase();

        document.querySelectorAll("tbody tr").forEach(linha => {
            const status = linha.children[6].textContent.trim().toLowerCase();
            linha.style.display = !statusSelecionado || status === statusSelecionado ? "" : "none";
        });
    });
}

function configurarNovoAgendamento() {
    const botao = document.querySelector(".page-header .btn-primary");

    botao.addEventListener("click", () => {
        window.mostrarToast("O cadastro de agendamentos será disponibilizado em breve.", "info");
    });
}

function configurarAcoes() {
    const tabela = document.querySelector("tbody");

    tabela.addEventListener("click", evento => {
        const botao = evento.target.closest("button");
        if (!botao) {
            return;
        }

        const linha = botao.closest("tr");
        const paciente = linha.children[1].textContent;

        if (botao.classList.contains("btn-secondary")) {
            window.mostrarToast("A edição do agendamento de " + paciente + " será disponibilizada em breve.", "info");
        }

        if (botao.classList.contains("btn-danger") && window.confirm("Deseja cancelar o agendamento de " + paciente + "?")) {
            linha.children[6].textContent = "Cancelado";
            linha.children[6].className = "status-cancelado";
            window.mostrarToast("Agendamento cancelado com sucesso.", "sucesso");
        }
    });
}
