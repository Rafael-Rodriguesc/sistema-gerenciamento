
// Pacientes

document.addEventListener("DOMContentLoaded", () => {

    configurarPesquisa();

    configurarNovoPaciente();

    configurarEditar();

    configurarExcluir();

});

// Pesquisa de pacientes

function configurarPesquisa() {

    const campoPesquisa = document.querySelector(".search-area input");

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

// Novo Paciente

function configurarNovoPaciente() {

    const botao = document.querySelector(".btn-primary");

    if (!botao) return;

    botao.addEventListener("click", () => {

        alert("Em breve será aberta a tela de cadastro de paciente.");

    });

}

// Editar Paciente

function configurarEditar() {

    const botoes = document.querySelectorAll(".btn-secondary");

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            const paciente = botao.closest("tr").children[1].textContent;

            alert("Editar paciente: " + paciente);

        });

    });

}

// Excluir Paciente

function configurarExcluir() {

    const botoes = document.querySelectorAll(".btn-danger");

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            const linha = botao.closest("tr");

            const paciente = linha.children[1].textContent;

            const resposta = confirm(

                "Deseja excluir o paciente " + paciente + "?"

            );

            if (resposta) {

                linha.remove();

                alert("Paciente removido com sucesso!");

            }

        });

    });

}