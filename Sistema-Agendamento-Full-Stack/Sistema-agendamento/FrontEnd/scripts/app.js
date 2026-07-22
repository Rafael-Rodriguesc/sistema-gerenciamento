(function () {
    "use strict";

    const db = window.AgendaFlowDB;
    const app = document.getElementById("app");
    const modalRoot = document.getElementById("modal-root");
    const toastRegion = document.getElementById("toast-region");
    const rotas = ["dashboard", "clientes", "profissionais", "servicos", "agendamentos", "sobre"];
    const state = {
        rota: "dashboard",
        dados: { clientes: [], profissionais: [], servicos: [], agendamentos: [] },
        elementoAnterior: null
    };

    if (!db) {
        app.innerHTML = "<section class=\"empty-state\"><h1>Não foi possível iniciar o AgendaFlow</h1><p>O armazenamento local do navegador não está disponível.</p></section>";
        return;
    }

    function escapar(valor) {
        return String(valor == null ? "" : valor).replace(/[&<>\"']/g, (caractere) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;"
        }[caractere]));
    }

    function hoje() {
        const data = new Date();
        const ano = data.getFullYear();
        const mes = String(data.getMonth() + 1).padStart(2, "0");
        const dia = String(data.getDate()).padStart(2, "0");
        return ano + "-" + mes + "-" + dia;
    }

    function amanha() {
        const data = new Date();
        data.setDate(data.getDate() + 1);
        const ano = data.getFullYear();
        const mes = String(data.getMonth() + 1).padStart(2, "0");
        const dia = String(data.getDate()).padStart(2, "0");
        return ano + "-" + mes + "-" + dia;
    }

    function formatarData(valor) {
        if (!valor) return "—";
        return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(valor + "T12:00:00Z"));
    }

    function formatarMoeda(valor) {
        return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(Number(valor || 0));
    }

    function textoBusca(...valores) {
        return valores.join(" ").toLocaleLowerCase("pt-BR");
    }

    function compararNome(a, b) {
        return String(a.nome || "").localeCompare(String(b.nome || ""), "pt-BR");
    }

    async function atualizarDados() {
        const [clientes, profissionais, servicos, agendamentos] = await Promise.all([
            db.listar("clientes"),
            db.listar("profissionais"),
            db.listar("servicos"),
            db.listar("agendamentos")
        ]);

        state.dados.clientes = clientes.sort(compararNome);
        state.dados.profissionais = profissionais.sort(compararNome);
        state.dados.servicos = servicos.sort(compararNome);
        state.dados.agendamentos = agendamentos.sort((a, b) => (a.data + a.horario).localeCompare(b.data + b.horario));
    }

    function rotaAtual() {
        const rota = window.location.hash.replace("#", "");
        return rotas.includes(rota) ? rota : "dashboard";
    }

    function atualizarNavegacao() {
        document.querySelectorAll("[data-route]").forEach((link) => {
            const ativa = link.dataset.route === state.rota;
            link.classList.toggle("is-active", ativa);
            if (ativa) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });
    }

    function renderizar() {
        state.rota = rotaAtual();
        atualizarNavegacao();
        document.body.classList.remove("nav-open");
        const views = {
            dashboard: renderizarDashboard,
            clientes: () => renderizarLista("clientes"),
            profissionais: () => renderizarLista("profissionais"),
            servicos: () => renderizarLista("servicos"),
            agendamentos: renderizarAgendamentos,
            sobre: renderizarSobre
        };
        app.innerHTML = views[state.rota]();
        vincularFiltrosDaView();
    }

    function cabecalho(titulo, descricao, acao, entidade) {
        return `
            <section class="page-header">
                <div>
                    <p class="eyebrow">AgendaFlow</p>
                    <h1>${titulo}</h1>
                    <p>${descricao}</p>
                </div>
                ${acao ? `<button class="button button-primary" type="button" data-action="new" data-entity="${entidade}">+ ${acao}</button>` : ""}
            </section>`;
    }

    function cardResumo(rotulo, valor, apoio, destaque) {
        return `
            <article class="summary-card ${destaque || ""}">
                <span>${rotulo}</span>
                <strong>${valor}</strong>
                <small>${apoio}</small>
            </article>`;
    }

    function estadoVazio(titulo, texto, entidade) {
        return `
            <section class="empty-state">
                <span aria-hidden="true">✦</span>
                <h2>${titulo}</h2>
                <p>${texto}</p>
                ${entidade ? `<button class="button button-primary" type="button" data-action="new" data-entity="${entidade}">Criar agora</button>` : ""}
            </section>`;
    }

    function renderizarDashboard() {
        const dataHoje = hoje();
        const doDia = state.dados.agendamentos.filter((item) => item.data === dataHoje && item.status !== "Cancelado");
        const confirmados = doDia.filter((item) => item.status === "Confirmado").length;
        const pendentes = doDia.filter((item) => item.status === "Agendado").length;
        const proximos = state.dados.agendamentos
            .filter((item) => item.data >= dataHoje && item.status !== "Cancelado")
            .slice(0, 5);

        return `${cabecalho("Sua agenda em movimento", "Acompanhe o dia e mantenha cada compromisso sob controle.", "Novo agendamento", "agendamento")}
            <section class="summary-grid">
                ${cardResumo("Hoje", doDia.length, doDia.length === 1 ? "compromisso ativo" : "compromissos ativos", "accent")}
                ${cardResumo("Confirmados", confirmados, "prontos para acontecer")}
                ${cardResumo("A confirmar", pendentes, "aguardando retorno")}
                ${cardResumo("Base local", state.dados.clientes.length, state.dados.clientes.length === 1 ? "cliente cadastrado" : "clientes cadastrados")}
            </section>
            <section class="content-card dashboard-list">
                <div class="section-title">
                    <div><p class="eyebrow">Próximos compromissos</p><h2>O que vem por aí</h2></div>
                    <a class="text-link" href="#agendamentos">Ver agenda completa</a>
                </div>
                ${proximos.length ? `<div class="appointment-list">${proximos.map(renderizarLinhaAgenda).join("")}</div>` : estadoVazio("Nenhum compromisso próximo", "Cadastre clientes, profissionais e serviços para começar sua agenda.", "agendamento")}
            </section>
            <section class="quick-actions" aria-label="Ações rápidas">
                <button class="quick-action" type="button" data-action="new" data-entity="cliente"><span aria-hidden="true">◉</span><strong>Novo cliente</strong><small>Adicione à sua base</small></button>
                <button class="quick-action" type="button" data-action="new" data-entity="profissional"><span aria-hidden="true">◇</span><strong>Novo profissional</strong><small>Organize sua equipe</small></button>
                <button class="quick-action" type="button" data-action="new" data-entity="servico"><span aria-hidden="true">✦</span><strong>Novo serviço</strong><small>Defina o que oferece</small></button>
            </section>`;
    }

    function configuracaoEntidade(entidade) {
        return {
            clientes: { singular: "cliente", plural: "Clientes", descricao: "Pessoas atendidas pelo seu negócio." },
            profissionais: { singular: "profissional", plural: "Profissionais", descricao: "Equipe, parceiros ou responsáveis pelos atendimentos." },
            servicos: { singular: "serviço", plural: "Serviços", descricao: "Defina duração, categoria e valor do que você oferece." }
        }[entidade];
    }

    function renderizarLista(entidade) {
        const config = configuracaoEntidade(entidade);
        const registros = state.dados[entidade];
        const linhas = registros.map((registro) => linhaDaLista(entidade, registro)).join("");
        return `${cabecalho(config.plural, config.descricao, "Novo " + config.singular, entidade.slice(0, -1))}
            <section class="content-card">
                <div class="toolbar">
                    <label class="search-field" for="lista-busca"><span aria-hidden="true">⌕</span><span class="sr-only">Pesquisar ${config.plural.toLowerCase()}</span><input id="lista-busca" type="search" placeholder="Pesquisar ${config.plural.toLowerCase()}..."></label>
                    <span class="record-count">${registros.length} ${registros.length === 1 ? config.singular : config.plural.toLowerCase()}</span>
                </div>
                ${registros.length ? `<div class="table-wrap"><table><thead>${cabecalhoTabela(entidade)}</thead><tbody id="lista-registros">${linhas}</tbody></table></div>` : estadoVazio("Nenhum " + config.singular + " cadastrado", "Comece sua organização adicionando o primeiro registro.", entidade.slice(0, -1))}
            </section>`;
    }

    function cabecalhoTabela(entidade) {
        if (entidade === "clientes") return "<tr><th>Cliente</th><th>Contato</th><th>E-mail</th><th class=\"table-actions\">Ações</th></tr>";
        if (entidade === "profissionais") return "<tr><th>Profissional</th><th>Área de atuação</th><th>Contato</th><th class=\"table-actions\">Ações</th></tr>";
        return "<tr><th>Serviço</th><th>Categoria</th><th>Duração</th><th>Valor</th><th class=\"table-actions\">Ações</th></tr>";
    }

    function botoesDaLinha(entidade, id, nome) {
        return `<div class="row-actions"><button class="table-button" type="button" data-action="edit" data-entity="${entidade}" data-id="${id}" aria-label="Editar ${escapar(nome)}">Editar</button><button class="table-button danger" type="button" data-action="delete" data-entity="${entidade}" data-id="${id}" aria-label="Excluir ${escapar(nome)}">Excluir</button></div>`;
    }

    function linhaDaLista(entidade, registro) {
        const busca = escapar(textoBusca(registro.nome, registro.telefone, registro.email, registro.area, registro.categoria));
        if (entidade === "clientes") {
            return `<tr data-search-text="${busca}"><td><strong>${escapar(registro.nome)}</strong>${registro.observacoes ? `<small>${escapar(registro.observacoes)}</small>` : ""}</td><td>${escapar(registro.telefone || "—")}</td><td>${escapar(registro.email || "—")}</td><td>${botoesDaLinha(entidade, registro.id, registro.nome)}</td></tr>`;
        }
        if (entidade === "profissionais") {
            return `<tr data-search-text="${busca}"><td><strong>${escapar(registro.nome)}</strong></td><td>${escapar(registro.area)}</td><td>${escapar(registro.telefone || registro.email || "—")}</td><td>${botoesDaLinha(entidade, registro.id, registro.nome)}</td></tr>`;
        }
        return `<tr data-search-text="${busca}"><td><strong>${escapar(registro.nome)}</strong>${registro.descricao ? `<small>${escapar(registro.descricao)}</small>` : ""}</td><td>${escapar(registro.categoria)}</td><td>${Number(registro.duracao)} min</td><td>${formatarMoeda(registro.valor)}</td><td>${botoesDaLinha(entidade, registro.id, registro.nome)}</td></tr>`;
    }

    function detalhesAgenda(agendamento) {
        return {
            ...agendamento,
            cliente: state.dados.clientes.find((item) => Number(item.id) === Number(agendamento.clienteId)),
            profissional: state.dados.profissionais.find((item) => Number(item.id) === Number(agendamento.profissionalId)),
            servico: state.dados.servicos.find((item) => Number(item.id) === Number(agendamento.servicoId))
        };
    }

    function classeStatus(status) {
        return "status-" + String(status || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    }

    function renderizarLinhaAgenda(agendamento) {
        const item = detalhesAgenda(agendamento);
        return `<article class="appointment-item"><div class="date-pill"><strong>${formatarData(item.data).slice(0, 5)}</strong><span>${escapar(item.horario)}</span></div><div><strong>${escapar(item.cliente ? item.cliente.nome : "Cliente removido")}</strong><p>${escapar(item.servico ? item.servico.nome : "Serviço removido")} · ${escapar(item.profissional ? item.profissional.nome : "Profissional removido")}</p></div><span class="status ${classeStatus(item.status)}">${escapar(item.status)}</span></article>`;
    }

    function renderizarAgendamentos() {
        const registros = state.dados.agendamentos;
        const linhas = registros.map((agendamento) => {
            const item = detalhesAgenda(agendamento);
            const busca = escapar(textoBusca(item.cliente && item.cliente.nome, item.profissional && item.profissional.nome, item.servico && item.servico.nome, item.status));
            return `<tr data-search-text="${busca}" data-status="${escapar(item.status)}"><td><strong>${formatarData(item.data)}</strong><small>${escapar(item.horario)}</small></td><td>${escapar(item.cliente ? item.cliente.nome : "Cliente removido")}</td><td>${escapar(item.profissional ? item.profissional.nome : "Profissional removido")}</td><td>${escapar(item.servico ? item.servico.nome : "Serviço removido")}</td><td><span class="status ${classeStatus(item.status)}">${escapar(item.status)}</span></td><td>${botoesDaLinha("agendamentos", item.id, item.cliente ? item.cliente.nome : "agendamento")}</td></tr>`;
        }).join("");

        return `${cabecalho("Agendamentos", "Visualize sua agenda e mantenha cada horário sem conflitos.", "Novo agendamento", "agendamento")}
            <section class="content-card">
                <div class="toolbar agenda-toolbar">
                    <label class="search-field" for="agenda-busca"><span aria-hidden="true">⌕</span><span class="sr-only">Pesquisar agendamentos</span><input id="agenda-busca" type="search" placeholder="Cliente, profissional ou serviço..."></label>
                    <select id="agenda-status" aria-label="Filtrar por status"><option value="">Todos os status</option><option>Agendado</option><option>Confirmado</option><option>Concluído</option><option>Cancelado</option></select>
                    <button class="button button-quiet" type="button" data-action="export-csv">Exportar CSV</button>
                </div>
                ${registros.length ? `<div class="table-wrap"><table><thead><tr><th>Quando</th><th>Cliente</th><th>Profissional</th><th>Serviço</th><th>Status</th><th class="table-actions">Ações</th></tr></thead><tbody id="agenda-registros">${linhas}</tbody></table></div>` : estadoVazio("Agenda livre", "Crie seu primeiro agendamento quando clientes, profissionais e serviços estiverem cadastrados.", "agendamento")}
            </section>`;
    }

    function renderizarSobre() {
        return `${cabecalho("Sobre o AgendaFlow", "Uma ferramenta de agenda prática, privada e feita para acompanhar o seu ritmo.")}
            <section class="about-grid">
                <article class="content-card about-card"><span aria-hidden="true">◈</span><h2>Seus dados ficam aqui</h2><p>O AgendaFlow usa IndexedDB, o banco local do navegador. Nenhum cadastro é enviado para servidor, API ou serviço externo.</p></article>
                <article class="content-card about-card"><span aria-hidden="true">↥</span><h2>Faça backups</h2><p>Use “Exportar backup” para salvar seus dados em JSON. A importação substitui os registros atuais após confirmação.</p></article>
                <article class="content-card about-card"><span aria-hidden="true">⌁</span><h2>Funciona offline</h2><p>Depois da primeira abertura, os arquivos principais ficam disponíveis offline. Os dados continuam neste navegador até que sejam removidos por você.</p></article>
            </section>
            <section class="content-card callout"><h2>Importante para uso real</h2><p>Dados salvos em outro navegador, perfil do sistema ou dispositivo não aparecem aqui automaticamente. Exporte backups regularmente, especialmente antes de limpar dados do navegador.</p></section>`;
    }

    function vincularFiltrosDaView() {
        const buscaLista = document.getElementById("lista-busca");
        if (buscaLista) {
            buscaLista.addEventListener("input", () => filtrarLinhas(buscaLista.value));
        }

        const buscaAgenda = document.getElementById("agenda-busca");
        const statusAgenda = document.getElementById("agenda-status");
        if (buscaAgenda && statusAgenda) {
            const aplicar = () => filtrarLinhas(buscaAgenda.value, statusAgenda.value);
            buscaAgenda.addEventListener("input", aplicar);
            statusAgenda.addEventListener("change", aplicar);
        }
    }

    function filtrarLinhas(busca, status) {
        const termo = String(busca || "").trim().toLocaleLowerCase("pt-BR");
        document.querySelectorAll("tbody tr[data-search-text]").forEach((linha) => {
            const correspondeBusca = linha.dataset.searchText.includes(termo);
            const correspondeStatus = !status || linha.dataset.status === status;
            linha.hidden = !(correspondeBusca && correspondeStatus);
        });
    }

    function campoTexto(nome, rotulo, valor, opcoes) {
        const config = opcoes || {};
        const obrigatorio = config.obrigatorio ? " required" : "";
        const descricao = config.ajuda ? `<small>${escapar(config.ajuda)}</small>` : "";
        return `<label class="field"><span>${rotulo}${config.obrigatorio ? " <b>*</b>" : ""}</span><input name="${nome}" type="${config.tipo || "text"}" value="${escapar(valor)}"${obrigatorio}${config.min ? ` min="${config.min}"` : ""}${config.step ? ` step="${config.step}"` : ""}${config.placeholder ? ` placeholder="${escapar(config.placeholder)}"` : ""}>${descricao}</label>`;
    }

    function campoArea(nome, rotulo, valor, obrigatorio) {
        return `<label class="field field-full"><span>${rotulo}${obrigatorio ? " <b>*</b>" : ""}</span><textarea name="${nome}" rows="3"${obrigatorio ? " required" : ""}>${escapar(valor)}</textarea></label>`;
    }

    function opcoesSelect(itens, selecionado, placeholder) {
        return `<option value="">${placeholder}</option>${itens.map((item) => `<option value="${item.id}"${Number(item.id) === Number(selecionado) ? " selected" : ""}>${escapar(item.nome)}</option>`).join("")}`;
    }

    async function abrirFormulario(entidade, id) {
        const plural = entidade === "cliente" ? "clientes" : entidade === "profissional" ? "profissionais" : entidade === "servico" ? "servicos" : "agendamentos";
        const registro = id ? await db.buscar(plural, id) : null;
        if (id && !registro) {
            mostrarToast("Esse registro não existe mais.", "erro");
            return;
        }

        if (entidade === "agendamento" && (!state.dados.clientes.length || !state.dados.profissionais.length || !state.dados.servicos.length)) {
            mostrarToast("Cadastre ao menos um cliente, profissional e serviço antes de agendar.", "erro");
            return;
        }

        const conteudo = formularioDaEntidade(entidade, registro || {});
        const titulo = (registro ? "Editar " : "Novo ") + ({ cliente: "cliente", profissional: "profissional", servico: "serviço", agendamento: "agendamento" }[entidade]);
        const dialog = abrirModal(titulo, `<form id="entity-form" class="entity-form" novalidate>${conteudo}<div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">${registro ? "Salvar alterações" : "Salvar"}</button></div></form>`);
        const form = dialog.querySelector("#entity-form");
        form.addEventListener("submit", async (event) => {
            event.preventDefault();
            await salvarFormulario(entidade, registro, form);
        });
        const primeiroCampo = form.querySelector("input, select, textarea");
        if (primeiroCampo) primeiroCampo.focus();
    }

    function formularioDaEntidade(entidade, registro) {
        if (entidade === "cliente") {
            return `<div class="form-grid">${campoTexto("nome", "Nome completo", registro.nome, { obrigatorio: true, placeholder: "Ex.: Marina Alves" })}${campoTexto("telefone", "Telefone", registro.telefone, { tipo: "tel", placeholder: "(00) 00000-0000", ajuda: "Opcional" })}${campoTexto("email", "E-mail", registro.email, { tipo: "email", placeholder: "voce@exemplo.com", ajuda: "Opcional" })}${campoArea("observacoes", "Observações", registro.observacoes, false)}</div>`;
        }
        if (entidade === "profissional") {
            return `<div class="form-grid">${campoTexto("nome", "Nome", registro.nome, { obrigatorio: true, placeholder: "Ex.: Lucas Martins" })}${campoTexto("area", "Área de atuação", registro.area, { obrigatorio: true, placeholder: "Ex.: Consultoria" })}${campoTexto("telefone", "Telefone", registro.telefone, { tipo: "tel", placeholder: "(00) 00000-0000", ajuda: "Opcional" })}${campoTexto("email", "E-mail", registro.email, { tipo: "email", placeholder: "voce@exemplo.com", ajuda: "Opcional" })}${campoArea("observacoes", "Observações", registro.observacoes, false)}</div>`;
        }
        if (entidade === "servico") {
            return `<div class="form-grid">${campoTexto("nome", "Nome do serviço", registro.nome, { obrigatorio: true, placeholder: "Ex.: Sessão de planejamento" })}${campoTexto("categoria", "Categoria", registro.categoria, { obrigatorio: true, placeholder: "Ex.: Consultoria" })}${campoTexto("duracao", "Duração (minutos)", registro.duracao, { obrigatorio: true, tipo: "number", min: "1", step: "1" })}${campoTexto("valor", "Valor (R$)", registro.valor, { obrigatorio: true, tipo: "number", min: "0.01", step: "0.01" })}${campoArea("descricao", "Descrição", registro.descricao, false)}</div>`;
        }
        return `<div class="form-grid"><label class="field"><span>Cliente <b>*</b></span><select name="clienteId" required>${opcoesSelect(state.dados.clientes, registro.clienteId, "Selecione um cliente")}</select></label><label class="field"><span>Profissional <b>*</b></span><select name="profissionalId" required>${opcoesSelect(state.dados.profissionais, registro.profissionalId, "Selecione um profissional")}</select></label><label class="field"><span>Serviço <b>*</b></span><select name="servicoId" required>${opcoesSelect(state.dados.servicos, registro.servicoId, "Selecione um serviço")}</select></label><label class="field"><span>Status <b>*</b></span><select name="status" required>${["Agendado", "Confirmado", "Concluído", "Cancelado"].map((status) => `<option${(registro.status || "Agendado") === status ? " selected" : ""}>${status}</option>`).join("")}</select></label>${campoTexto("data", "Data", registro.data || amanha(), { obrigatorio: true, tipo: "date", min: hoje() })}${campoTexto("horario", "Horário", registro.horario, { obrigatorio: true, tipo: "time" })}${campoArea("observacoes", "Observações", registro.observacoes, false)}</div>`;
    }

    function limparErros(form) {
        form.querySelectorAll(".is-invalid").forEach((campo) => campo.classList.remove("is-invalid"));
        form.querySelectorAll(".field-error").forEach((erro) => erro.remove());
    }

    function mostrarErros(form, erros) {
        limparErros(form);
        Object.entries(erros).forEach(([nome, mensagem]) => {
            const campo = form.elements[nome];
            if (!campo) return;
            campo.classList.add("is-invalid");
            const erro = document.createElement("small");
            erro.className = "field-error";
            erro.textContent = mensagem;
            campo.parentElement.appendChild(erro);
        });
        const primeiro = form.querySelector(".is-invalid");
        if (primeiro) primeiro.focus();
    }

    function valorDoFormulario(form, nome) {
        return String(form.elements[nome] ? form.elements[nome].value : "").trim();
    }

    function emailValido(email) {
        return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
    }

    function telefoneValido(telefone) {
        return telefone.replace(/\D/g, "").length >= 10 && telefone.replace(/\D/g, "").length <= 11;
    }

    function dadosEErros(entidade, registro, form) {
        const erros = {};
        const obrigatorio = (nome, mensagem) => {
            if (!valorDoFormulario(form, nome)) erros[nome] = mensagem;
        };

        if (entidade === "cliente") {
            obrigatorio("nome", "Informe o nome do cliente.");
            const email = valorDoFormulario(form, "email");
            const telefone = valorDoFormulario(form, "telefone");
            if (email && !emailValido(email)) erros.email = "Informe um e-mail válido.";
            if (telefone && !telefoneValido(telefone)) erros.telefone = "Informe um telefone com DDD válido.";
            return { erros, dados: { nome: valorDoFormulario(form, "nome"), telefone, email, observacoes: valorDoFormulario(form, "observacoes"), updatedAt: new Date().toISOString() } };
        }
        if (entidade === "profissional") {
            obrigatorio("nome", "Informe o nome do profissional.");
            obrigatorio("area", "Informe a área de atuação.");
            const email = valorDoFormulario(form, "email");
            const telefone = valorDoFormulario(form, "telefone");
            if (email && !emailValido(email)) erros.email = "Informe um e-mail válido.";
            if (telefone && !telefoneValido(telefone)) erros.telefone = "Informe um telefone com DDD válido.";
            return { erros, dados: { nome: valorDoFormulario(form, "nome"), area: valorDoFormulario(form, "area"), telefone, email, observacoes: valorDoFormulario(form, "observacoes"), updatedAt: new Date().toISOString() } };
        }
        if (entidade === "servico") {
            obrigatorio("nome", "Informe o nome do serviço.");
            obrigatorio("categoria", "Informe uma categoria.");
            const duracao = Number(valorDoFormulario(form, "duracao"));
            const valor = Number(valorDoFormulario(form, "valor").replace(",", "."));
            if (!Number.isInteger(duracao) || duracao <= 0) erros.duracao = "Informe uma duração válida.";
            if (!Number.isFinite(valor) || valor <= 0) erros.valor = "Informe um valor maior que zero.";
            return { erros, dados: { nome: valorDoFormulario(form, "nome"), categoria: valorDoFormulario(form, "categoria"), duracao, valor, descricao: valorDoFormulario(form, "descricao"), updatedAt: new Date().toISOString() } };
        }

        ["clienteId", "profissionalId", "servicoId", "data", "horario", "status"].forEach((nome) => obrigatorio(nome, "Preencha este campo."));
        const dados = {
            clienteId: Number(valorDoFormulario(form, "clienteId")),
            profissionalId: Number(valorDoFormulario(form, "profissionalId")),
            servicoId: Number(valorDoFormulario(form, "servicoId")),
            data: valorDoFormulario(form, "data"),
            horario: valorDoFormulario(form, "horario"),
            status: valorDoFormulario(form, "status"),
            observacoes: valorDoFormulario(form, "observacoes"),
            updatedAt: new Date().toISOString()
        };
        if (dados.data && dados.data < hoje()) erros.data = "Não é possível criar agendamentos em datas passadas.";
        if (dados.profissionalId && dados.data && dados.horario && dados.status !== "Cancelado") {
            const conflito = state.dados.agendamentos.some((item) => Number(item.id) !== Number(registro && registro.id)
                && Number(item.profissionalId) === dados.profissionalId
                && item.data === dados.data
                && item.horario === dados.horario
                && item.status !== "Cancelado");
            if (conflito) erros.horario = "Este profissional já possui um agendamento nesse horário.";
        }
        return { erros, dados };
    }

    async function salvarFormulario(entidade, registro, form) {
        const { erros, dados } = dadosEErros(entidade, registro, form);
        if (Object.keys(erros).length) {
            mostrarErros(form, erros);
            mostrarToast("Revise os campos destacados.", "erro");
            return;
        }
        const plural = entidade === "cliente" ? "clientes" : entidade === "profissional" ? "profissionais" : entidade === "servico" ? "servicos" : "agendamentos";
        const completo = registro ? { ...registro, ...dados } : { ...dados, createdAt: new Date().toISOString() };
        if (registro) await db.atualizar(plural, registro.id, completo);
        else await db.criar(plural, completo);
        fecharModal();
        await atualizarDados();
        renderizar();
        mostrarToast((registro ? "Alterações salvas em " : "Novo registro salvo em ") + "seu navegador.", "sucesso");
    }

    async function solicitarExclusao(entidade, id) {
        const plural = entidade === "cliente" ? "clientes" : entidade === "profissional" ? "profissionais" : entidade === "servico" ? "servicos" : "agendamentos";
        const registro = await db.buscar(plural, id);
        if (!registro) {
            mostrarToast("Esse registro já foi removido.", "info");
            return;
        }
        if (entidade !== "agendamento") {
            const campo = entidade === "cliente" ? "clienteId" : entidade === "profissional" ? "profissionalId" : "servicoId";
            const relacionados = state.dados.agendamentos.filter((item) => Number(item[campo]) === Number(id));
            if (relacionados.length) {
                mostrarToast("Não é possível excluir este registro enquanto houver agendamentos vinculados.", "erro");
                return;
            }
        }
        const nome = entidade === "agendamento" ? "deste agendamento" : "“" + registro.nome + "”";
        confirmar("Excluir registro?", "A exclusão de " + nome + " não pode ser desfeita.", async () => {
            await db.excluir(plural, id);
            fecharModal();
            await atualizarDados();
            renderizar();
            mostrarToast("Registro excluído com sucesso.", "sucesso");
        });
    }

    function abrirModal(titulo, conteudo) {
        state.elementoAnterior = document.activeElement;
        modalRoot.innerHTML = `<div class="modal-backdrop" data-modal-backdrop><section class="modal" role="dialog" aria-modal="true" aria-labelledby="modal-title"><header><div><p class="eyebrow">AgendaFlow</p><h2 id="modal-title">${escapar(titulo)}</h2></div><button class="icon-button" type="button" data-modal-close aria-label="Fechar">×</button></header><div class="modal-content">${conteudo}</div></section></div>`;
        document.body.classList.add("modal-open");
        return modalRoot.querySelector(".modal");
    }

    function fecharModal() {
        modalRoot.innerHTML = "";
        document.body.classList.remove("modal-open");
        if (state.elementoAnterior && typeof state.elementoAnterior.focus === "function") state.elementoAnterior.focus();
        state.elementoAnterior = null;
    }

    function confirmar(titulo, texto, aoConfirmar, rotulo, classe) {
        const dialog = abrirModal(titulo, `<p class="confirm-text">${escapar(texto)}</p><div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Cancelar</button><button class="button ${classe || "button-danger"}" type="button" data-confirm>${escapar(rotulo || "Excluir")}</button></div>`);
        dialog.querySelector("[data-confirm]").addEventListener("click", async () => {
            try {
                await aoConfirmar();
            } catch (error) {
                mostrarToast(error.message || "Não foi possível concluir a exclusão.", "erro");
            }
        });
        dialog.querySelector("[data-confirm]").focus();
    }

    function mostrarToast(texto, tipo) {
        const toast = document.createElement("div");
        toast.className = "toast toast-" + (tipo || "info");
        toast.setAttribute("role", "status");
        toast.textContent = texto;
        toastRegion.appendChild(toast);
        window.setTimeout(() => toast.remove(), 4200);
    }

    function baixarArquivo(nome, tipo, conteudo) {
        const blob = new Blob([conteudo], { type: tipo });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = nome;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 500);
    }

    async function exportarJson() {
        const backup = await db.exportarTudo();
        baixarArquivo("agendaflow-backup-" + hoje() + ".json", "application/json;charset=utf-8", JSON.stringify(backup, null, 2));
        mostrarToast("Backup JSON exportado.", "sucesso");
    }

    function escaparCsv(valor) {
        return "\"" + String(valor == null ? "" : valor).replace(/\"/g, "\"\"") + "\"";
    }

    function exportarCsv() {
        if (!state.dados.agendamentos.length) {
            mostrarToast("Não há agendamentos para exportar.", "info");
            return;
        }
        const linhas = [["Data", "Horário", "Status", "Cliente", "Profissional", "Serviço", "Observações"]];
        state.dados.agendamentos.forEach((agendamento) => {
            const item = detalhesAgenda(agendamento);
            linhas.push([item.data, item.horario, item.status, item.cliente && item.cliente.nome, item.profissional && item.profissional.nome, item.servico && item.servico.nome, item.observacoes]);
        });
        const csv = "\ufeff" + linhas.map((linha) => linha.map(escaparCsv).join(";")).join("\n");
        baixarArquivo("agendaflow-agendamentos-" + hoje() + ".csv", "text/csv;charset=utf-8", csv);
        mostrarToast("Agendamentos exportados em CSV.", "sucesso");
    }

    async function importarArquivo(arquivo) {
        if (!arquivo) return;
        try {
            const conteudo = await arquivo.text();
            const backup = JSON.parse(conteudo);
            confirmar("Importar backup?", "A importação substituirá todos os dados atuais deste navegador.", async () => {
                await db.importarTudo(backup);
                fecharModal();
                await atualizarDados();
                renderizar();
                mostrarToast("Backup importado com sucesso.", "sucesso");
            }, "Importar backup", "button-primary");
        } catch (error) {
            mostrarToast(error.message || "Não foi possível ler este arquivo de backup.", "erro");
        }
    }

    async function adicionarDemonstracao() {
        if (state.dados.clientes.some((item) => item.nome === "Demonstração — Camila Rocha")) {
            mostrarToast("Os dados de demonstração já estão neste navegador.", "info");
            return;
        }
        confirmar("Adicionar dados de demonstração?", "Serão adicionados registros claramente identificados como demonstração. Seus dados atuais serão preservados.", async () => {
            const clienteId = await db.criar("clientes", { nome: "Demonstração — Camila Rocha", telefone: "(11) 99999-0000", email: "camila.demo@agendaflow.local", observacoes: "Registro demonstrativo.", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
            const profissionalId = await db.criar("profissionais", { nome: "Demonstração — Rafael Lima", area: "Consultoria", telefone: "(11) 98888-0000", email: "rafael.demo@agendaflow.local", observacoes: "Registro demonstrativo.", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
            const servicoId = await db.criar("servicos", { nome: "Demonstração — Sessão estratégica", categoria: "Consultoria", duracao: 60, valor: 180, descricao: "Serviço demonstrativo.", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
            await db.criar("agendamentos", { clienteId, profissionalId, servicoId, data: amanha(), horario: "09:00", status: "Confirmado", observacoes: "Agendamento demonstrativo.", createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
            fecharModal();
            await atualizarDados();
            renderizar();
            mostrarToast("Dados de demonstração adicionados.", "sucesso");
        }, "Adicionar dados", "button-primary");
    }

    function alternarTema() {
        const escuro = document.documentElement.dataset.theme !== "dark";
        document.documentElement.dataset.theme = escuro ? "dark" : "light";
        try { window.localStorage.setItem("agendaflow-theme", escuro ? "dark" : "light"); } catch (error) { /* preferência opcional */ }
    }

    function iniciarTema() {
        try {
            const tema = window.localStorage.getItem("agendaflow-theme");
            if (tema) document.documentElement.dataset.theme = tema;
        } catch (error) { /* preferência opcional */ }
    }

    function lidarComAcao(event) {
        const botao = event.target.closest("[data-action]");
        if (!botao) return;
        const acao = botao.dataset.action;
        if (acao === "new") abrirFormulario(botao.dataset.entity);
        if (acao === "edit") abrirFormulario(botao.dataset.entity === "clientes" ? "cliente" : botao.dataset.entity === "profissionais" ? "profissional" : botao.dataset.entity === "servicos" ? "servico" : "agendamento", botao.dataset.id);
        if (acao === "delete") solicitarExclusao(botao.dataset.entity === "clientes" ? "cliente" : botao.dataset.entity === "profissionais" ? "profissional" : botao.dataset.entity === "servicos" ? "servico" : "agendamento", botao.dataset.id);
        if (acao === "export-csv") exportarCsv();
    }

    async function iniciar() {
        iniciarTema();
        await atualizarDados();
        renderizar();
        document.addEventListener("click", lidarComAcao);
        document.querySelector(".menu-toggle").addEventListener("click", () => {
            const aberto = document.body.classList.toggle("nav-open");
            document.querySelector(".menu-toggle").setAttribute("aria-expanded", String(aberto));
        });
        document.getElementById("theme-toggle").addEventListener("click", alternarTema);
        document.getElementById("export-json").addEventListener("click", exportarJson);
        document.getElementById("import-json").addEventListener("click", () => document.getElementById("import-file").click());
        document.getElementById("import-file").addEventListener("change", (event) => {
            importarArquivo(event.target.files[0]);
            event.target.value = "";
        });
        document.getElementById("demo-data").addEventListener("click", adicionarDemonstracao);
        modalRoot.addEventListener("click", (event) => {
            if (event.target.matches("[data-modal-close], [data-modal-backdrop]")) fecharModal();
        });
        document.addEventListener("keydown", (event) => {
            if (event.key === "Escape" && modalRoot.childElementCount) fecharModal();
        });
        window.addEventListener("hashchange", renderizar);
    }

    document.addEventListener("DOMContentLoaded", () => {
        iniciar().catch((error) => {
            app.innerHTML = `<section class="empty-state"><h1>Não foi possível iniciar o AgendaFlow</h1><p>${escapar(error.message || "Verifique se o navegador permite IndexedDB.")}</p></section>`;
        });
    });
}());
