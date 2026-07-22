(function () {
    let modal;
    let formulario;
    let registroEmEdicao;

    document.addEventListener("DOMContentLoaded", () => {
        modal = criarModal();
        document.body.appendChild(modal);
        formulario = modal.querySelector("form");
        document.getElementById("novoAgendamentoBtn").addEventListener("click", () => abrirModalAgendamento());
    });

    function criarModal() {
        const overlay = document.createElement("div");
        overlay.className = "modal-overlay";
        overlay.id = "modalAgendamento";
        overlay.setAttribute("aria-hidden", "true");

        const dialogo = document.createElement("section");
        dialogo.className = "modal-cadastro";
        dialogo.setAttribute("role", "dialog");
        dialogo.setAttribute("aria-modal", "true");
        dialogo.setAttribute("aria-labelledby", "modalAgendamentoTitulo");

        const cabecalho = document.createElement("div");
        cabecalho.className = "modal-header";
        const textos = document.createElement("div");
        const titulo = document.createElement("h2");
        titulo.id = "modalAgendamentoTitulo";
        const descricao = document.createElement("p");
        descricao.textContent = "Escolha os dados da consulta para organizar a agenda da clínica.";
        textos.append(titulo, descricao);

        const fechar = document.createElement("button");
        fechar.type = "button";
        fechar.className = "modal-close";
        fechar.setAttribute("aria-label", "Fechar formulário");
        fechar.textContent = "×";
        fechar.addEventListener("click", fecharModal);
        cabecalho.append(textos, fechar);

        const form = document.createElement("form");
        form.noValidate = true;
        const campos = document.createElement("div");
        campos.className = "modal-form-grid";
        campos.append(
            criarCampo("pacienteId", "Paciente", "select", true),
            criarCampo("medicoId", "Médico", "select", true),
            criarCampo("servicoId", "Serviço", "select", true),
            criarCampo("status", "Status", "select", true, ["Agendado", "Confirmado", "Concluído", "Cancelado"]),
            criarCampo("data", "Data", "date", true),
            criarCampo("horario", "Horário", "time", true),
            criarCampo("observacoes", "Observações", "textarea", false, null, true)
        );

        const acoes = document.createElement("div");
        acoes.className = "modal-actions";
        const cancelar = document.createElement("button");
        cancelar.type = "button";
        cancelar.className = "btn-secondary";
        cancelar.textContent = "Cancelar";
        cancelar.addEventListener("click", fecharModal);
        const salvar = document.createElement("button");
        salvar.type = "submit";
        salvar.className = "btn-primary";
        salvar.textContent = "Salvar";
        acoes.append(cancelar, salvar);

        form.append(campos, acoes);
        form.addEventListener("submit", salvarAgendamento);
        overlay.addEventListener("click", evento => {
            if (evento.target === overlay) {
                fecharModal();
            }
        });

        dialogo.append(cabecalho, form);
        overlay.appendChild(dialogo);
        return overlay;
    }

    function criarCampo(nome, rotulo, tipo, obrigatorio, opcoes, ocuparLinhaToda) {
        const grupo = document.createElement("div");
        grupo.className = "modal-field" + (ocuparLinhaToda ? " modal-field-span" : "");
        const label = document.createElement("label");
        label.htmlFor = "agendamento-" + nome;
        label.textContent = rotulo;
        if (obrigatorio) {
            const marca = document.createElement("span");
            marca.className = "required-mark";
            marca.textContent = " *";
            label.appendChild(marca);
        }

        const controle = tipo === "textarea" ? document.createElement("textarea") : document.createElement(tipo === "select" ? "select" : "input");
        if (tipo !== "textarea" && tipo !== "select") {
            controle.type = tipo;
        }
        if (tipo === "textarea") {
            controle.rows = 3;
            controle.placeholder = "Informações adicionais (opcional)";
        }
        controle.id = "agendamento-" + nome;
        controle.name = nome;
        controle.required = obrigatorio;
        controle.setAttribute("aria-describedby", "erro-agendamento-" + nome);

        if (tipo === "select") {
            atualizarOpcoes(controle, opcoes || [], "Selecione");
        }
        if (nome === "data") {
            controle.min = dataHoje();
        }

        const erro = document.createElement("span");
        erro.className = "field-error";
        erro.id = "erro-agendamento-" + nome;
        controle.addEventListener("input", () => limparErro(controle));
        controle.addEventListener("change", () => limparErro(controle));
        grupo.append(label, controle, erro);
        return grupo;
    }

    async function abrirModalAgendamento(registro) {
        registroEmEdicao = registro || null;
        formulario.reset();
        limparErros();
        modal.querySelector("h2").textContent = registro ? "Editar agendamento" : "Novo agendamento";
        formulario.elements.data.min = dataHoje();

        try {
            await carregarListas();
            if (registro) {
                preencherFormulario(registro);
            }
            modal.classList.add("modal-aberto");
            modal.setAttribute("aria-hidden", "false");
            document.body.classList.add("modal-em-uso");
            window.setTimeout(() => formulario.elements.pacienteId.focus(), 80);
        } catch (erro) {
            window.mostrarToast(erro.message, "erro");
        }
    }

    async function carregarListas() {
        const [pacientes, medicos, servicos] = await Promise.all([
            window.BioClinApi.listar("pacientes"),
            window.BioClinApi.listar("medicos"),
            window.BioClinApi.listar("servicos")
        ]);

        if (!pacientes.length || !medicos.length || !servicos.length) {
            throw new Error("Cadastre ao menos um paciente, médico e serviço antes de criar um agendamento.");
        }

        atualizarOpcoes(formulario.elements.pacienteId, pacientes.map(paciente => [paciente.id, paciente.nome]), "Selecione o paciente");
        atualizarOpcoes(formulario.elements.medicoId, medicos.map(medico => [medico.id, medico.nome + " — " + medico.especialidade]), "Selecione o médico");
        atualizarOpcoes(formulario.elements.servicoId, servicos.map(servico => [servico.id, servico.nome]), "Selecione o serviço");
    }

    function atualizarOpcoes(select, opcoes, textoPadrao) {
        const valorAtual = select.value;
        select.replaceChildren();
        const padrao = document.createElement("option");
        padrao.value = "";
        padrao.textContent = textoPadrao;
        select.appendChild(padrao);
        opcoes.forEach(opcao => {
            const [valor, texto] = Array.isArray(opcao) ? opcao : [opcao, opcao];
            const item = document.createElement("option");
            item.value = valor;
            item.textContent = texto;
            select.appendChild(item);
        });
        if (valorAtual) {
            select.value = valorAtual;
        }
    }

    function preencherFormulario(registro) {
        formulario.elements.pacienteId.value = registro.pacienteId;
        formulario.elements.medicoId.value = registro.medicoId;
        formulario.elements.servicoId.value = registro.servicoId;
        formulario.elements.data.value = registro.data;
        formulario.elements.horario.value = registro.horario.slice(0, 5);
        formulario.elements.status.value = registro.status;
        formulario.elements.observacoes.value = registro.observacoes || "";
    }

    async function salvarAgendamento(evento) {
        evento.preventDefault();
        limparErros();
        const dados = dadosDoFormulario();
        if (!validar(dados)) {
            window.mostrarToast("Revise os campos destacados.", "erro");
            return;
        }

        const botaoSalvar = formulario.querySelector("button[type='submit']");
        botaoSalvar.disabled = true;
        botaoSalvar.textContent = "Salvando...";

        try {
            const resposta = registroEmEdicao
                ? await window.BioClinApi.atualizar("agendamentos", registroEmEdicao.id, dados)
                : await window.BioClinApi.criar("agendamentos", dados);
            fecharModal();
            formulario.reset();
            window.mostrarToast(resposta.message, "sucesso");
            if (typeof window.atualizarListaAgendamentos === "function") {
                window.atualizarListaAgendamentos();
            }
        } catch (erro) {
            aplicarErrosServidor((erro.corpo && erro.corpo.errors) || {});
            if (!formulario.querySelector(".campo-invalido")) {
                window.mostrarToast(erro.message, "erro");
            }
        } finally {
            botaoSalvar.disabled = false;
            botaoSalvar.textContent = "Salvar";
        }
    }

    function dadosDoFormulario() {
        const dados = {};
        new FormData(formulario).forEach((valor, chave) => {
            dados[chave] = typeof valor === "string" ? valor.trim() : valor;
        });
        return dados;
    }

    function validar(dados) {
        let valido = true;
        ["pacienteId", "medicoId", "servicoId", "data", "horario", "status"].forEach(campo => {
            if (!dados[campo]) {
                exibirErro(formulario.elements[campo], "Este campo é obrigatório.");
                valido = false;
            }
        });
        if (dados.data && dados.data < dataHoje()) {
            exibirErro(formulario.elements.data, "Não é permitido agendar em uma data passada.");
            valido = false;
        }
        return valido;
    }

    function aplicarErrosServidor(erros) {
        Object.entries(erros).forEach(([campo, mensagem]) => {
            if (formulario.elements[campo]) {
                exibirErro(formulario.elements[campo], mensagem);
            }
        });
    }

    function exibirErro(controle, mensagem) {
        const grupo = controle.closest(".modal-field");
        controle.classList.add("campo-invalido");
        controle.setAttribute("aria-invalid", "true");
        grupo.querySelector(".field-error").textContent = mensagem;
    }

    function limparErro(controle) {
        const grupo = controle.closest(".modal-field");
        controle.classList.remove("campo-invalido");
        controle.removeAttribute("aria-invalid");
        grupo.querySelector(".field-error").textContent = "";
    }

    function limparErros() {
        formulario.querySelectorAll("input, select, textarea").forEach(limparErro);
    }

    function fecharModal() {
        modal.classList.remove("modal-aberto");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-em-uso");
        registroEmEdicao = null;
    }

    function dataHoje() {
        const hoje = new Date();
        const ano = hoje.getFullYear();
        const mes = String(hoje.getMonth() + 1).padStart(2, "0");
        const dia = String(hoje.getDate()).padStart(2, "0");
        return ano + "-" + mes + "-" + dia;
    }

    window.abrirModalAgendamento = abrirModalAgendamento;
    document.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && modal && modal.classList.contains("modal-aberto")) {
            fecharModal();
        }
    });
}());
