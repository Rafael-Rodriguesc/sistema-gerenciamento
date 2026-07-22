document.addEventListener("DOMContentLoaded", () => {
    configurarPesquisa();
    configurarFiltroStatus();
    configurarAcoes();
    carregarAgendamentos();
});

function configurarPesquisa() {
    const campoPesquisa = document.getElementById("pesquisa");

    campoPesquisa.addEventListener("input", aplicarFiltros);
}

function configurarFiltroStatus() {
    const filtro = document.getElementById("filtroStatus");

    filtro.addEventListener("change", aplicarFiltros);
}

function aplicarFiltros() {
    const texto = document.getElementById("pesquisa").value.toLowerCase();
    const status = document.getElementById("filtroStatus").value.toLowerCase();

    document.querySelectorAll("#agendamentosTableBody tr[data-id]").forEach(linha => {
        const correspondeTexto = linha.textContent.toLowerCase().includes(texto);
        const correspondeStatus = !status || linha.dataset.status.toLowerCase() === status;
        linha.style.display = correspondeTexto && correspondeStatus ? "" : "none";
    });
}

async function carregarAgendamentos() {
    const tabela = document.getElementById("agendamentosTableBody");

    try {
        const agendamentos = await window.BioClinApi.listar("agendamentos");
        tabela.replaceChildren();
        agendamentos.forEach(agendamento => tabela.appendChild(criarLinha(agendamento)));

        if (!agendamentos.length) {
            exibirFeedback("Ainda não há agendamentos cadastrados.");
        }
    } catch (erro) {
        exibirFeedback(erro.message, true);
        window.mostrarToast(erro.message, "erro");
    }
}

function criarLinha(agendamento) {
    const linha = document.createElement("tr");
    linha.dataset.id = agendamento.id;
    linha.dataset.status = agendamento.status;
    linha.registro = agendamento;

    const valores = [
        String(agendamento.id).padStart(3, "0"),
        agendamento.pacienteNome,
        agendamento.medicoNome,
        agendamento.servicoNome,
        formatarData(agendamento.data),
        agendamento.horario.slice(0, 5)
    ];

    valores.forEach(valor => {
        const celula = document.createElement("td");
        celula.textContent = valor;
        linha.appendChild(celula);
    });

    const status = document.createElement("td");
    status.textContent = agendamento.status;
    status.className = classeStatus(agendamento.status);
    linha.appendChild(status);

    const acoes = document.createElement("td");
    const editar = document.createElement("button");
    editar.type = "button";
    editar.className = "btn-secondary";
    editar.textContent = "Editar";
    editar.dataset.acao = "editar";
    const cancelar = document.createElement("button");
    cancelar.type = "button";
    cancelar.className = "btn-danger";
    cancelar.textContent = "Cancelar";
    cancelar.dataset.acao = "cancelar";
    cancelar.disabled = agendamento.status === "Cancelado";
    acoes.append(editar, cancelar);
    linha.appendChild(acoes);
    return linha;
}

function configurarAcoes() {
    const tabela = document.getElementById("agendamentosTableBody");

    tabela.addEventListener("click", async evento => {
        const botao = evento.target.closest("button[data-acao]");
        if (!botao) {
            return;
        }

        const linha = botao.closest("tr");
        const agendamento = linha.registro;

        if (botao.dataset.acao === "editar") {
            window.abrirModalAgendamento(agendamento);
            return;
        }

        if (!window.confirm("Deseja cancelar o agendamento de " + agendamento.pacienteNome + "?")) {
            return;
        }

        botao.disabled = true;
        try {
            const dados = {
                pacienteId: agendamento.pacienteId,
                medicoId: agendamento.medicoId,
                servicoId: agendamento.servicoId,
                data: agendamento.data,
                horario: agendamento.horario,
                status: "Cancelado",
                observacoes: agendamento.observacoes || ""
            };
            const resposta = await window.BioClinApi.atualizar("agendamentos", agendamento.id, dados);
            window.mostrarToast(resposta.message, "sucesso");
            carregarAgendamentos();
        } catch (erro) {
            botao.disabled = false;
            window.mostrarToast(erro.message, "erro");
        }
    });
}

function exibirFeedback(mensagem, erro) {
    const tabela = document.getElementById("agendamentosTableBody");
    const linha = document.createElement("tr");
    const celula = document.createElement("td");
    celula.colSpan = 8;
    celula.className = erro ? "table-feedback table-feedback-error" : "table-feedback";
    celula.textContent = mensagem;
    linha.appendChild(celula);
    tabela.replaceChildren(linha);
}

function formatarData(data) {
    const [ano, mes, dia] = data.split("-");
    return dia + "/" + mes + "/" + ano;
}

function classeStatus(status) {
    const normalizado = status.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    if (normalizado === "concluido") {
        return "status-concluido";
    }
    if (normalizado === "cancelado") {
        return "status-cancelado";
    }
    if (normalizado === "confirmado") {
        return "status-atendimento";
    }
    return "status-agendado";
}

window.atualizarListaAgendamentos = carregarAgendamentos;
