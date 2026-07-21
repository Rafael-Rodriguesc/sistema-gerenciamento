
// Médicos


document.addEventListener("DOMContentLoaded", () => {

    configurarPesquisa();

    configurarNovoMedico();

    configurarEditar();

    configurarExcluir();

});

// Pesquisa


function configurarPesquisa() {

    const pesquisa = document.querySelector(".search-area input");

    const linhas = document.querySelectorAll("tbody tr");

    if (!pesquisa) return;

    pesquisa.addEventListener("keyup", () => {

        const texto = pesquisa.value.toLowerCase();

        linhas.forEach(linha => {

            if (linha.textContent.toLowerCase().includes(texto)) {

                linha.style.display = "";

            } else {

                linha.style.display = "none";

            }

        });

    });

}

// Novo Médico

function configurarNovoMedico() {

    const botao = document.querySelector(".btn-primary");

    if (!botao) return;

    botao.addEventListener("click", () => {

        alert("Em breve será aberta a tela de cadastro de médicos.");

    });

}

// Editar Médico

function configurarEditar() {

    const botoes = document.querySelectorAll(".btn-secondary");

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            const medico = botao.closest("tr").children[1].textContent;

            alert("Editar médico: " + medico);

        });

    });

}

// Excluir Médico

function configurarExcluir() {

    const botoes = document.querySelectorAll(".btn-danger");

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            const linha = botao.closest("tr");

            const medico = linha.children[1].textContent;

            const resposta = confirm(

                "Deseja excluir " + medico + "?"

            );

            if (resposta) {

                linha.remove();

                alert("Médico removido com sucesso!");

            }

        });

    });

}