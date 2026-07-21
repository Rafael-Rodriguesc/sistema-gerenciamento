

// Perfil


document.addEventListener("DOMContentLoaded", () => {

    configurarFormulario();

    configurarCancelar();

});

// Formulário

function configurarFormulario() {

    const formulario = document.getElementById("perfilForm");

    if (!formulario) return;

    formulario.addEventListener("submit", function (event) {

        event.preventDefault();

        const nome = document.getElementById("nome").value.trim();

        const email = document.getElementById("email").value.trim();

        const telefone = document.getElementById("telefone").value.trim();

        const senha = document.getElementById("senha").value;

        const confirmarSenha = document.getElementById("confirmarSenha").value;

        if (nome === "" || email === "" || telefone === "") {

            alert("Preencha todos os campos obrigatórios.");

            return;

        }

        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {

            alert("Digite um e-mail válido.");

            return;

        }

        if (senha !== "" || confirmarSenha !== "") {

            if (senha.length < 6) {

                alert("A senha deve possuir pelo menos 6 caracteres.");

                return;

            }

            if (senha !== confirmarSenha) {

                alert("As senhas não coincidem.");

                return;

            }

        }

        alert("Perfil atualizado com sucesso!");

    });

}

// Botão Cancelar

function configurarCancelar() {

    const botaoCancelar = document.querySelector(".btn-secondary");

    if (!botaoCancelar) return;

    botaoCancelar.addEventListener("click", function (event) {
        const resposta = confirm(

            "Deseja realmente cancelar as alterações?"

        );

        if (!resposta) {

            event.preventDefault();

        }

    });

}