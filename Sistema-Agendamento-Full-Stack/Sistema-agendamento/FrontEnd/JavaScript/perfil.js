document.addEventListener("DOMContentLoaded", () => {
    configurarFormulario();
    configurarCancelar();
});

function configurarFormulario() {
    const formulario = document.getElementById("perfilForm");

    formulario.addEventListener("submit", event => {
        event.preventDefault();

        const nome = document.getElementById("nome").value.trim();
        const email = document.getElementById("email").value.trim();
        const telefone = document.getElementById("telefone").value.trim();
        const senha = document.getElementById("senha").value;
        const confirmarSenha = document.getElementById("confirmarSenha").value;

        if (!nome || !email || !telefone) {
            window.mostrarToast("Preencha todos os campos obrigatórios.", "erro");
            return;
        }

        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            window.mostrarToast("Digite um email válido.", "erro");
            return;
        }

        if ((senha || confirmarSenha) && senha.length < 6) {
            window.mostrarToast("A senha deve possuir pelo menos 6 caracteres.", "erro");
            return;
        }

        if ((senha || confirmarSenha) && senha !== confirmarSenha) {
            window.mostrarToast("As senhas não coincidem.", "erro");
            return;
        }

        window.mostrarToast("Modo demonstração: as alterações de perfil não são persistidas.", "sucesso");
    });
}

function configurarCancelar() {
    const botaoCancelar = document.querySelector(".btn-secondary");

    botaoCancelar.addEventListener("click", event => {
        if (!window.confirm("Deseja realmente cancelar as alterações?")) {
            event.preventDefault();
        }
    });
}
