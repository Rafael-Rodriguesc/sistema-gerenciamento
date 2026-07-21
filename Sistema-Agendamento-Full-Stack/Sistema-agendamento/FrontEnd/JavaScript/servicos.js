
// Serviços


document.addEventListener("DOMContentLoaded", () => {

    configurarPesquisa();

    configurarNovoServico();

    configurarEditar();

    configurarExcluir();

});

// Pesquisa

function configurarPesquisa(){

    const pesquisa = document.querySelector(".search-area input");

    const linhas = document.querySelectorAll("tbody tr");

    if(!pesquisa) return;

    pesquisa.addEventListener("keyup", () => {

        const texto = pesquisa.value.toLowerCase();

        linhas.forEach(linha => {

            if(linha.textContent.toLowerCase().includes(texto)){

                linha.style.display = "";

            }else{

                linha.style.display = "none";

            }

        });

    });

}

// Novo Serviço

function configurarNovoServico(){

    const botao = document.querySelector(".btn-primary");

    if(!botao) return;

    botao.addEventListener("click", () => {

        alert("Em breve será aberta a tela de cadastro de serviços.");

    });

}

// Editar Serviço

function configurarEditar(){

    const botoes = document.querySelectorAll(".btn-secondary");

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            const servico = botao.closest("tr").children[1].textContent;

            alert("Editar serviço: " + servico);

        });

    });

}
// Excluir Serviço

function configurarExcluir(){

    const botoes = document.querySelectorAll(".btn-danger");

    botoes.forEach(botao => {

        botao.addEventListener("click", () => {

            const linha = botao.closest("tr");

            const servico = linha.children[1].textContent;

            const resposta = confirm(

                "Deseja excluir o serviço \"" + servico + "\"?"

            );

            if(resposta){

                linha.remove();

                alert("Serviço removido com sucesso!");

            }

        });

    });

}