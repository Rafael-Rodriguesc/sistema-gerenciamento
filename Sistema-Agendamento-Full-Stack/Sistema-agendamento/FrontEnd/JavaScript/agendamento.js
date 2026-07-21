
// Agendamentos

document.addEventListener("DOMContentLoaded", () => {

    configurarPesquisa();

    configurarFiltroStatus();

    configurarNovoAgendamento();

    configurarEditar();

    configurarCancelar();

});

// Pesquisa

function configurarPesquisa() {

    const campoPesquisa = document.getElementById("pesquisa");

    const linhas = document.querySelectorAll("tbody tr");

    if (!campoPesquisa) return;

    campoPesquisa.addEventListener("keyup", () => {

        const texto = campoPesquisa.value.toLowerCase();

        linhas.forEach(linha => {

            const conteudo = linha.textContent.toLowerCase();

            if (conteudo.includes(texto)) {

                linha.style.display = "";

            } else {

                linha.style.display = "none";

            }

        });

    });

}

// Filtro por Status

function configurarFiltroStatus() {

    const filtro = document.getElementById("filtroStatus");

    const linhas = document.querySelectorAll("tbody tr");

    if (!filtro) return;

    filtro.addEventListener("change", () => {

        const statusSelecionado = filtro.value.toLowerCase();

        linhas.forEach(linha => {

            const status = linha.children[6].textContent.trim().toLowerCase();

            if (statusSelecionado === "" || status === statusSelecionado) {

                linha.style.display = "";

            } else {

                linha.style.display = "none";

            }

        });

    });

}

// Novo Agendamento

function configurarNovoAgendamento() {

    const botao = document.querySelector(".btn-primary");

    if (!botao) return;

    botao.addEventListener("click", () => {

        alert("Em breve será aberta a tela de cadastro de agendamentos.");

    });

}

// Editar Agendamento

function configurarEditar() {

    const botoes = document.querySelectorAll(".btn-secondary");

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            const linha = botao.closest("tr");

            const paciente = linha.children[1].textContent;

            alert("Editar agendamento de " + paciente);

        });

    });

}

// Cancelar Agendamento

function configurarCancelar() {

    const botoes = document.querySelectorAll(".btn-danger");

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            const linha = botao.closest("tr");

            const paciente = linha.children[1].textContent;

            const resposta = confirm(

                "Deseja cancelar o agendamento de " + paciente + "?"

            );

            if (resposta) {

                linha.children[6].textContent = "Cancelado";

                linha.children[6].className = "status-cancelado";

                alert("Agendamento cancelado com sucesso!");

            }

        });

    });

}