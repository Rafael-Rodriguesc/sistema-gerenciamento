(function () {
    const API_BASE_URL = window.BIOCLIN_API_URL || "http://localhost:8080";

    const estados = [
        ["AC", "Acre"], ["AL", "Alagoas"], ["AP", "Amapá"], ["AM", "Amazonas"],
        ["BA", "Bahia"], ["CE", "Ceará"], ["DF", "Distrito Federal"], ["ES", "Espírito Santo"],
        ["GO", "Goiás"], ["MA", "Maranhão"], ["MT", "Mato Grosso"], ["MS", "Mato Grosso do Sul"],
        ["MG", "Minas Gerais"], ["PA", "Pará"], ["PB", "Paraíba"], ["PR", "Paraná"],
        ["PE", "Pernambuco"], ["PI", "Piauí"], ["RJ", "Rio de Janeiro"], ["RN", "Rio Grande do Norte"],
        ["RS", "Rio Grande do Sul"], ["RO", "Rondônia"], ["RR", "Roraima"], ["SC", "Santa Catarina"],
        ["SP", "São Paulo"], ["SE", "Sergipe"], ["TO", "Tocantins"]
    ];

    const configuracoes = {
        paciente: {
            rota: "pacientes",
            botaoId: "novoPacienteBtn",
            tabelaId: "pacientesTableBody",
            titulo: "Novo paciente",
            descricao: "Cadastre os dados para manter a ficha do paciente atualizada.",
            sucesso: "Paciente cadastrado com sucesso.",
            campos: [
                campo("nome", "Nome completo", "text", { required: true, autocomplete: "name" }),
                campo("cpf", "CPF", "text", { required: true, placeholder: "000.000.000-00", mask: "cpf", inputmode: "numeric" }),
                campo("dataNascimento", "Data de nascimento", "date", { required: true }),
                campo("sexo", "Sexo", "select", { required: true, options: [["", "Selecione"], ["Feminino", "Feminino"], ["Masculino", "Masculino"], ["Outro", "Outro"], ["Prefiro não informar", "Prefiro não informar"]] }),
                campo("telefone", "Telefone", "tel", { required: true, placeholder: "(00) 00000-0000", mask: "telefone", inputmode: "numeric" }),
                campo("email", "Email", "email", { required: true, autocomplete: "email", placeholder: "nome@email.com" }),
                campo("endereco", "Endereço", "text", { required: true, autocomplete: "street-address" }),
                campo("cidade", "Cidade", "text", { required: true, autocomplete: "address-level2" }),
                campo("estado", "Estado", "select", { required: true, options: [["", "Selecione"], ...estados] }),
                campo("cep", "CEP", "text", { required: true, placeholder: "00000-000", mask: "cep", inputmode: "numeric", autocomplete: "postal-code" }),
                campo("convenio", "Convênio", "text", { required: true, placeholder: "Particular ou nome do convênio" }),
                campo("observacoes", "Observações", "textarea", { span: true, placeholder: "Informações adicionais (opcional)" })
            ],
            colunas: [
                registro => formatarId(registro.id),
                registro => registro.nome,
                registro => registro.cpf,
                registro => registro.telefone,
                registro => registro.email
            ]
        },
        medico: {
            rota: "medicos",
            botaoId: "novoMedicoBtn",
            tabelaId: "medicosTableBody",
            titulo: "Novo médico",
            descricao: "Registre o profissional e suas condições de atendimento.",
            sucesso: "Médico cadastrado com sucesso.",
            campos: [
                campo("nome", "Nome", "text", { required: true, autocomplete: "name" }),
                campo("crm", "CRM", "text", { required: true, placeholder: "CRM-SP 123456" }),
                campo("especialidade", "Especialidade", "text", { required: true, placeholder: "Ex.: Cardiologia" }),
                campo("telefone", "Telefone", "tel", { required: true, placeholder: "(00) 00000-0000", mask: "telefone", inputmode: "numeric" }),
                campo("email", "Email", "email", { required: true, autocomplete: "email", placeholder: "nome@clinic.com" }),
                campo("horarioAtendimento", "Horário de atendimento", "text", { required: true, placeholder: "Seg. a Sex., 08h às 17h" }),
                campo("valorConsulta", "Valor da consulta", "number", { required: true, min: "0.01", step: "0.01", prefix: "R$" }),
                campo("observacoes", "Observações", "textarea", { span: true, placeholder: "Informações adicionais (opcional)" })
            ],
            colunas: [
                registro => formatarId(registro.id),
                registro => registro.nome,
                registro => registro.especialidade,
                registro => registro.crm,
                registro => registro.telefone
            ]
        },
        servico: {
            rota: "servicos",
            botaoId: "novoServicoBtn",
            tabelaId: "servicosTableBody",
            titulo: "Novo serviço",
            descricao: "Cadastre o serviço e deixe sua agenda sempre atualizada.",
            sucesso: "Serviço cadastrado com sucesso.",
            campos: [
                campo("nome", "Nome do serviço", "text", { required: true, placeholder: "Ex.: Consulta clínica" }),
                campo("descricao", "Descrição", "textarea", { required: true, span: true, placeholder: "Descreva o serviço oferecido" }),
                campo("valor", "Valor", "number", { required: true, min: "0.01", step: "0.01", prefix: "R$" }),
                campo("duracao", "Duração (minutos)", "number", { required: true, min: "1", step: "1" }),
                campo("categoria", "Categoria", "text", { required: true, placeholder: "Ex.: Cardiologia" }),
                campo("status", "Status", "select", { required: true, options: [["Ativo", "Ativo"], ["Inativo", "Inativo"]] })
            ],
            colunas: [
                registro => formatarId(registro.id),
                registro => registro.nome,
                registro => registro.categoria,
                registro => registro.duracao + " min",
                registro => formatarMoeda(registro.valor),
                registro => registro.status
            ]
        }
    };

    let entidadeAtiva;
    let modal;

    function campo(nome, rotulo, tipo, opcoes) {
        return { nome, rotulo, tipo, ...opcoes };
    }

    function iniciar() {
        entidadeAtiva = document.body.dataset.cadastro;

        if (!configuracoes[entidadeAtiva]) {
            return;
        }

        const configuracao = configuracoes[entidadeAtiva];
        modal = criarModal(configuracao);
        document.body.appendChild(modal);

        document.getElementById(configuracao.botaoId).addEventListener("click", () => abrirModal(entidadeAtiva));
        carregarRegistros(configuracao);
    }

    function criarModal(configuracao) {
        const overlay = document.createElement("div");
        overlay.className = "modal-overlay";
        overlay.id = "modalCadastro";
        overlay.setAttribute("aria-hidden", "true");

        const dialogo = document.createElement("section");
        dialogo.className = "modal-cadastro";
        dialogo.setAttribute("role", "dialog");
        dialogo.setAttribute("aria-modal", "true");
        dialogo.setAttribute("aria-labelledby", "modalCadastroTitulo");

        const cabecalho = document.createElement("div");
        cabecalho.className = "modal-header";

        const textos = document.createElement("div");
        const titulo = document.createElement("h2");
        titulo.id = "modalCadastroTitulo";
        titulo.textContent = configuracao.titulo;
        const descricao = document.createElement("p");
        descricao.textContent = configuracao.descricao;
        textos.append(titulo, descricao);

        const fechar = document.createElement("button");
        fechar.type = "button";
        fechar.className = "modal-close";
        fechar.setAttribute("aria-label", "Fechar formulário");
        fechar.textContent = "×";
        fechar.addEventListener("click", fecharModal);
        cabecalho.append(textos, fechar);

        const formulario = document.createElement("form");
        formulario.id = "formCadastro";
        formulario.noValidate = true;

        const campos = document.createElement("div");
        campos.className = "modal-form-grid";
        configuracao.campos.forEach(definicao => campos.appendChild(criarCampo(definicao)));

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

        formulario.append(campos, acoes);
        formulario.addEventListener("submit", evento => {
            evento.preventDefault();
            salvarCadastro(entidadeAtiva);
        });

        overlay.addEventListener("click", evento => {
            if (evento.target === overlay) {
                fecharModal();
            }
        });

        dialogo.append(cabecalho, formulario);
        overlay.appendChild(dialogo);
        return overlay;
    }

    function criarCampo(definicao) {
        const grupo = document.createElement("div");
        grupo.className = "modal-field" + (definicao.span ? " modal-field-span" : "");

        const rotulo = document.createElement("label");
        rotulo.htmlFor = "cadastro-" + definicao.nome;
        rotulo.textContent = definicao.rotulo;

        if (definicao.required) {
            const obrigatorio = document.createElement("span");
            obrigatorio.className = "required-mark";
            obrigatorio.textContent = " *";
            rotulo.appendChild(obrigatorio);
        }

        let controle;
        if (definicao.tipo === "select") {
            controle = document.createElement("select");
            definicao.options.forEach(([valor, texto]) => {
                const opcao = document.createElement("option");
                opcao.value = valor;
                opcao.textContent = texto;
                controle.appendChild(opcao);
            });
        } else if (definicao.tipo === "textarea") {
            controle = document.createElement("textarea");
            controle.rows = 3;
        } else {
            controle = document.createElement("input");
            controle.type = definicao.tipo;
        }

        controle.id = "cadastro-" + definicao.nome;
        controle.name = definicao.nome;
        controle.required = Boolean(definicao.required);
        controle.setAttribute("aria-describedby", "erro-" + definicao.nome);

        ["placeholder", "autocomplete", "inputmode", "min", "step"].forEach(atributo => {
            if (definicao[atributo]) {
                controle.setAttribute(atributo, definicao[atributo]);
            }
        });

        if (definicao.prefix) {
            const entradaComPrefixo = document.createElement("div");
            entradaComPrefixo.className = "input-prefix";
            const prefixo = document.createElement("span");
            prefixo.textContent = definicao.prefix;
            entradaComPrefixo.append(prefixo, controle);
            grupo.append(rotulo, entradaComPrefixo);
        } else {
            grupo.append(rotulo, controle);
        }

        const erro = document.createElement("span");
        erro.className = "field-error";
        erro.id = "erro-" + definicao.nome;
        grupo.appendChild(erro);

        if (definicao.mask) {
            controle.addEventListener("input", () => aplicarMascara(controle, definicao.mask));
        }

        controle.addEventListener("input", () => limparErro(controle));
        controle.addEventListener("change", () => limparErro(controle));
        return grupo;
    }

    function abrirModal(entidade) {
        entidadeAtiva = entidade;
        const formulario = modal.querySelector("form");
        formulario.reset();
        limparErros(formulario);
        modal.classList.add("modal-aberto");
        modal.setAttribute("aria-hidden", "false");
        document.body.classList.add("modal-em-uso");

        window.setTimeout(() => modal.querySelector("input, select, textarea").focus(), 80);
    }

    function fecharModal() {
        if (!modal) {
            return;
        }

        modal.classList.remove("modal-aberto");
        modal.setAttribute("aria-hidden", "true");
        document.body.classList.remove("modal-em-uso");
    }

    async function salvarCadastro(entidade) {
        const configuracao = configuracoes[entidade];
        const formulario = modal.querySelector("form");

        if (!validarFormulario(formulario, configuracao)) {
            window.mostrarToast("Revise os campos destacados.", "erro");
            return;
        }

        const botaoSalvar = formulario.querySelector("button[type='submit']");
        botaoSalvar.disabled = true;
        botaoSalvar.textContent = "Salvando...";

        try {
            const resposta = await fetch(API_BASE_URL + "/" + configuracao.rota, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(obterDadosFormulario(formulario))
            });
            const corpo = await resposta.json().catch(() => ({}));

            if (!resposta.ok) {
                aplicarErrosServidor(formulario, corpo.errors || {});
                throw new Error(corpo.message || "Não foi possível salvar o cadastro.");
            }

            inserirRegistroNaTabela(configuracao, corpo.data);
            formulario.reset();
            fecharModal();
            window.mostrarToast(corpo.message || configuracao.sucesso, "sucesso");
        } catch (erro) {
            if (!Object.keys(obterErrosAtivos(formulario)).length) {
                window.mostrarToast(erro.message || "Não foi possível conectar à API.", "erro");
            }
        } finally {
            botaoSalvar.disabled = false;
            botaoSalvar.textContent = "Salvar";
        }
    }

    function validarFormulario(formulario, configuracao) {
        limparErros(formulario);
        let valido = true;

        configuracao.campos.forEach(definicao => {
            const controle = formulario.elements[definicao.nome];
            const valor = controle.value.trim();

            if (definicao.required && !valor) {
                exibirErro(controle, "Este campo é obrigatório.");
                valido = false;
                return;
            }

            if (!valor) {
                return;
            }

            if (definicao.nome === "cpf" && !validarCpf(valor)) {
                exibirErro(controle, "Informe um CPF válido.");
                valido = false;
            }

            if (definicao.nome === "email" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(valor)) {
                exibirErro(controle, "Informe um email válido.");
                valido = false;
            }

            if (definicao.nome === "telefone" && !/^\d{10,11}$/.test(valor.replace(/\D/g, ""))) {
                exibirErro(controle, "Informe um telefone válido com DDD.");
                valido = false;
            }

            if (definicao.nome === "cep" && !/^\d{8}$/.test(valor.replace(/\D/g, ""))) {
                exibirErro(controle, "Informe um CEP válido.");
                valido = false;
            }

            if (["valor", "valorConsulta", "duracao"].includes(definicao.nome) && Number(valor) <= 0) {
                exibirErro(controle, "Informe um valor maior que zero.");
                valido = false;
            }
        });

        return valido;
    }

    function aplicarErrosServidor(formulario, erros) {
        Object.entries(erros).forEach(([nome, mensagem]) => {
            const controle = formulario.elements[nome];
            if (controle) {
                exibirErro(controle, mensagem);
            }
        });
    }

    function obterDadosFormulario(formulario) {
        const dados = {};
        new FormData(formulario).forEach((valor, chave) => {
            dados[chave] = typeof valor === "string" ? valor.trim() : valor;
        });
        return dados;
    }

    async function carregarRegistros(configuracao) {
        try {
            const resposta = await fetch(API_BASE_URL + "/" + configuracao.rota);
            if (!resposta.ok) {
                return;
            }

            const registros = await resposta.json();
            const tabela = document.getElementById(configuracao.tabelaId);
            tabela.replaceChildren();
            registros.forEach(registro => inserirRegistroNaTabela(configuracao, registro, false));
        } catch (erro) {
            // Mantem os registros demonstrativos quando a API ainda nao estiver em execucao.
        }
    }

    function inserirRegistroNaTabela(configuracao, registro, noInicio) {
        const tabela = document.getElementById(configuracao.tabelaId);
        const linha = document.createElement("tr");
        linha.dataset.id = registro.id;

        configuracao.colunas.forEach(criarConteudo => {
            const celula = document.createElement("td");
            celula.textContent = criarConteudo(registro);

            if (configuracao === configuracoes.servico && celula.textContent === "Ativo") {
                celula.className = "status-ativo";
            }

            if (configuracao === configuracoes.servico && celula.textContent === "Inativo") {
                celula.className = "status-inativo";
            }

            linha.appendChild(celula);
        });

        const acoes = document.createElement("td");
        acoes.append(criarBotaoAcao("Editar", "btn-secondary", registro.nome));
        acoes.append(criarBotaoAcao("Excluir", "btn-danger", registro.nome));
        linha.appendChild(acoes);

        if (noInicio !== false && tabela.firstChild) {
            tabela.insertBefore(linha, tabela.firstChild);
        } else {
            tabela.appendChild(linha);
        }
    }

    function criarBotaoAcao(texto, classe, nome) {
        const botao = document.createElement("button");
        botao.type = "button";
        botao.className = classe;
        botao.textContent = texto;
        botao.dataset.registroNome = nome;
        return botao;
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

    function limparErros(formulario) {
        formulario.querySelectorAll("input, select, textarea").forEach(limparErro);
    }

    function obterErrosAtivos(formulario) {
        return [...formulario.querySelectorAll(".campo-invalido")];
    }

    function aplicarMascara(controle, mascara) {
        const numeros = controle.value.replace(/\D/g, "");

        if (mascara === "cpf") {
            controle.value = numeros.slice(0, 11)
                .replace(/(\d{3})(\d)/, "$1.$2")
                .replace(/(\d{3})(\d)/, "$1.$2")
                .replace(/(\d{3})(\d{1,2})$/, "$1-$2");
        }

        if (mascara === "telefone") {
            const limite = numeros.slice(0, 11);
            controle.value = limite.length <= 10
                ? limite.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{4})(\d)/, "$1-$2")
                : limite.replace(/(\d{2})(\d)/, "($1) $2").replace(/(\d{5})(\d)/, "$1-$2");
        }

        if (mascara === "cep") {
            controle.value = numeros.slice(0, 8).replace(/(\d{5})(\d)/, "$1-$2");
        }
    }

    function validarCpf(cpf) {
        const numeros = cpf.replace(/\D/g, "");

        if (!/^\d{11}$/.test(numeros) || /^(\d)\1{10}$/.test(numeros)) {
            return false;
        }

        const calcularDigito = (base, pesoInicial) => {
            let soma = 0;
            for (let indice = 0, peso = pesoInicial; indice < base.length; indice += 1, peso -= 1) {
                soma += Number(base.charAt(indice)) * peso;
            }
            const resto = soma % 11;
            return resto < 2 ? 0 : 11 - resto;
        };

        const primeiro = calcularDigito(numeros.slice(0, 9), 10);
        const segundo = calcularDigito(numeros.slice(0, 9) + primeiro, 11);
        return Number(numeros.charAt(9)) === primeiro && Number(numeros.charAt(10)) === segundo;
    }

    function formatarId(id) {
        return String(id).padStart(3, "0");
    }

    function formatarMoeda(valor) {
        return Number(valor || 0).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
    }

    window.abrirModalPaciente = () => abrirModal("paciente");
    window.abrirModalMedico = () => abrirModal("medico");
    window.abrirModalServico = () => abrirModal("servico");
    window.salvarPaciente = () => salvarCadastro("paciente");
    window.salvarMedico = () => salvarCadastro("medico");
    window.salvarServico = () => salvarCadastro("servico");

    document.addEventListener("keydown", evento => {
        if (evento.key === "Escape" && modal && modal.classList.contains("modal-aberto")) {
            fecharModal();
        }
    });

    document.addEventListener("DOMContentLoaded", iniciar);
}());
