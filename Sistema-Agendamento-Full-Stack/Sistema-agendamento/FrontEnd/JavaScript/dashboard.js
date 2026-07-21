
// Dashboard


document.addEventListener("DOMContentLoaded", () => {

    mostrarDataAtual();

    destacarMenu();

    configurarLogout();

});

// Exibe a data atual

function mostrarDataAtual() {

    const elementoData = document.getElementById("dataAtual");

    if (!elementoData) {

        return;

    }

    const hoje = new Date();

    const opcoes = {

        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"

    };

    elementoData.textContent =
        hoje.toLocaleDateString("pt-BR", opcoes);

}

// Destaca o menu da página atual

function destacarMenu() {

    const links = document.querySelectorAll("nav a");

    const paginaAtual = window.location.pathname.split("/").pop();

    links.forEach(link => {

        const destino = link.getAttribute("href");

        if (destino === paginaAtual) {

            link.classList.add("active");

        }

    });

}

// Confirma logout

function configurarLogout() {

    const links = document.querySelectorAll("nav a");

    links.forEach(link => {

        if (link.textContent.trim() === "Sair") {

            link.addEventListener("click", function(event){

                const resposta = confirm(
                    "Deseja realmente sair do sistema?"
                );

                if(!resposta){

                    event.preventDefault();

                }

            });

        }

    });

}

// Futuras funcionalidades

// Aqui serão adicionadas funções para:
//
// - Buscar dados do banco
// - Atualizar os cards automaticamente
// - Carregar os próximos agendamentos
// - Atualizar gráficos
// - Exibir notificações