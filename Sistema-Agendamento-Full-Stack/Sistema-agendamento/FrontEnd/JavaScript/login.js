
// Login


const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (event) {

    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value.trim();

    // Validação dos campos

    if (email === "" || senha === "") {

        alert("Preencha todos os campos.");

        return;

    }

    // Validação do formato do e-mail

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {

        alert("Digite um e-mail válido.");

        return;

    }

    // Simulação de login

    alert("Login realizado com sucesso!");

    window.location.href = "dashboard.html";

});