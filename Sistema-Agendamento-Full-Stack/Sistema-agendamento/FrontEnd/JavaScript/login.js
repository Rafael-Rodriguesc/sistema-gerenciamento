const loginForm = document.getElementById("loginForm");

loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();
    const senha = document.getElementById("senha").value.trim();

    if (!email || !senha) {
        window.mostrarToast("Preencha todos os campos.", "erro");
        return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
        window.mostrarToast("Digite um email válido.", "erro");
        return;
    }

    window.mostrarToast("Entrando no modo demonstração. A autenticação ainda não é validada pela API.", "sucesso");
    window.setTimeout(() => {
        window.location.href = "dashboard.html";
    }, 300);
});
