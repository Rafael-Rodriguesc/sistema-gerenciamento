(function () {
    "use strict";

    const db = window.AgendaDB;
    const storage = window.AgendaStorage;
    const U = window.AgendaUtils;
    const UI = window.AgendaUI;
    const M = window.AgendaModules;
    const app = document.getElementById("app");
    const rotas = ["meu-dia", "tarefas", "rotinas", "compromissos", "notas", "foco", "sobre"];
    const state = {
        rota: "meu-dia",
        dados: { tarefas: [], habitos: [], historicoHabitos: [], compromissos: [], notas: [], sessoesFoco: [] },
        foco: { duracao: 25, restante: 25 * 60, tarefaId: "", rodando: false, intervalo: null }
    };

    function valor(form, nome) {
        return String(form.elements[nome]?.value || "").trim();
    }

    function agora() { return new Date().toISOString(); }

    function rotaAtual() {
        const rota = window.location.hash.replace("#", "");
        return rotas.includes(rota) ? rota : "meu-dia";
    }

    async function atualizarDados() {
        state.dados = await storage.carregarTudo();
    }

    function atualizarNavegacao() {
        document.querySelectorAll("[data-route]").forEach((link) => {
            const ativa = link.dataset.route === state.rota;
            link.classList.toggle("is-active", ativa);
            if (ativa) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });
        document.body.classList.remove("nav-open");
        document.querySelector(".menu-toggle").setAttribute("aria-expanded", "false");
    }

    function tarefasDoDia() {
        const hoje = U.hoje();
        return state.dados.tarefas.filter((tarefa) => !tarefa.dataLimite || tarefa.dataLimite === hoje);
    }

    function modeloDashboard() {
        const tarefas = tarefasDoDia();
        const habitosHoje = state.dados.habitos.filter((habito) => M.rotinas.deveAparecer(habito, U.hoje())).map((habito) => ({
            ...habito,
            concluidoHoje: state.dados.historicoHabitos.some((item) => Number(item.habitoId) === Number(habito.id) && item.data === U.hoje())
        }));
        return {
            tarefasHoje: tarefas,
            pendentes: tarefas.filter((tarefa) => tarefa.status === "Pendente").length,
            andamento: tarefas.filter((tarefa) => tarefa.status === "Em andamento").length,
            concluidas: tarefas.filter((tarefa) => tarefa.status === "Concluída").length,
            prioritarias: M.tarefas.ordenar(state.dados.tarefas.filter((tarefa) => tarefa.status !== "Concluída" && tarefa.prioridade === "Alta")).slice(0, 4),
            proximos: M.compromissos.ordenar(state.dados.compromissos.filter((item) => item.data >= U.hoje() && item.status === "Agendado")).slice(0, 4),
            habitosHoje,
            habitosConcluidos: habitosHoje.filter((habito) => habito.concluidoHoje).length,
            notasFixadas: M.notas.ordenar(state.dados.notas.filter((nota) => nota.fixada)).slice(0, 3),
            sessoesHoje: state.dados.sessoesFoco.filter((sessao) => sessao.data === U.hoje()).length
        };
    }

    function renderizarSobre() {
        return `${M.dashboard.header("Sobre o AgendaFlow", "Um espaço pessoal, privado e feito para acompanhar o seu ritmo.")}
            <section class="about-grid"><article class="content-card about-card"><span aria-hidden="true">◈</span><h2>Seus dados ficam aqui</h2><p>O AgendaFlow usa IndexedDB, o banco local do navegador. Nenhuma tarefa, rotina ou nota é enviada para um servidor.</p></article><article class="content-card about-card"><span aria-hidden="true">↥</span><h2>Faça backups</h2><p>Use “Exportar backup” para salvar todos os seus dados em JSON. A importação substitui os dados locais após confirmação.</p></article><article class="content-card about-card"><span aria-hidden="true">◌</span><h2>Continue offline</h2><p>Depois da primeira abertura, os arquivos principais ficam disponíveis offline. Os seus registros continuam no navegador.</p></article></section><section class="content-card callout"><h2>Um organizador para você</h2><p>Dados de outros dispositivos, perfis ou navegadores não aparecem automaticamente aqui. Exporte backups antes de limpar dados do navegador ou trocar de dispositivo.</p></section>`;
    }

    function renderizar() {
        state.rota = rotaAtual();
        atualizarNavegacao();
        const views = {
            "meu-dia": () => M.dashboard.renderizar(modeloDashboard()),
            tarefas: () => M.tarefas.renderizar(state.dados.tarefas),
            rotinas: () => M.rotinas.renderizar(state.dados.habitos, state.dados.historicoHabitos),
            compromissos: () => M.compromissos.renderizar(state.dados.compromissos),
            notas: () => M.notas.renderizar(state.dados.notas),
            foco: () => M.foco.renderizar(state.dados.tarefas, state.dados.sessoesFoco.filter((sessao) => sessao.data === U.hoje()).length, state.foco),
            sobre: renderizarSobre
        };
        app.innerHTML = views[state.rota]();
        aplicarFiltrosAtuais();
        atualizarRelogioFoco();
    }

    function atualizarSaudacao() {
        if (state.rota !== "meu-dia") return;
        const titulo = document.querySelector(".page-header h1");
        if (titulo) titulo.textContent = `${U.saudacao()}!`;
    }

    function campoCustomizado() {
        const select = document.getElementById("task-category-input");
        const campo = document.getElementById("custom-category-field");
        if (!select || !campo) return;
        campo.classList.toggle("is-hidden", select.value !== "Personalizada");
    }

    function diasDaRotina() {
        const frequencia = document.getElementById("habit-frequency");
        const dias = document.getElementById("habit-days");
        if (!frequencia || !dias) return;
        dias.classList.toggle("is-hidden", frequencia.value === "Diária");
    }

    function abrirFormularioTarefa(id) {
        const tarefa = id ? state.dados.tarefas.find((item) => Number(item.id) === Number(id)) : {};
        if (id && !tarefa) return UI.toast("Essa tarefa não existe mais.", "erro");
        const dialog = UI.abrirModal(tarefa?.id ? "Editar tarefa" : "Nova tarefa", M.tarefas.formulario(tarefa || {}));
        const form = dialog.querySelector("#task-form");
        dialog.querySelector("[name=titulo]").focus();
        campoCustomizado();
        form.querySelector("[name=categoria]").addEventListener("change", campoCustomizado);
        form.addEventListener("submit", async (event) => { event.preventDefault(); await salvarTarefa(form, tarefa); });
    }

    async function salvarTarefa(form, existente) {
        const erros = {};
        const titulo = valor(form, "titulo");
        const categoriaSelecionada = valor(form, "categoria");
        const categoria = categoriaSelecionada === "Personalizada" ? valor(form, "categoriaPersonalizada") : categoriaSelecionada;
        const dataLimite = valor(form, "dataLimite");
        if (!titulo) erros.titulo = "Informe o título da tarefa.";
        if (!categoria) erros.categoriaPersonalizada = "Informe a categoria personalizada.";
        if (dataLimite && U.dataPassada(dataLimite)) erros.dataLimite = "Escolha uma data atual ou futura.";
        if (Object.keys(erros).length) { UI.mostrarErros(form, erros); UI.toast("Revise os campos destacados.", "erro"); return; }
        const status = valor(form, "status");
        const dados = { titulo, descricao: valor(form, "descricao"), categoria, prioridade: valor(form, "prioridade"), status, dataLimite, horario: valor(form, "horario"), observacoes: valor(form, "observacoes"), atualizadaEm: agora() };
        if (status === "Concluída") dados.concluidaEm = existente?.concluidaEm || agora();
        else dados.concluidaEm = null;
        if (existente?.id) await db.atualizar("tarefas", existente.id, { ...existente, ...dados });
        else await db.criar("tarefas", { ...dados, criadaEm: agora() });
        UI.fecharModal();
        await atualizarDados();
        renderizar();
        UI.toast(existente?.id ? "Tarefa atualizada." : "Tarefa criada.", "sucesso");
    }

    async function alternarTarefa(id) {
        const tarefa = await db.buscar("tarefas", id);
        if (!tarefa) return UI.toast("Essa tarefa não existe mais.", "erro");
        const concluida = tarefa.status !== "Concluída";
        await db.atualizar("tarefas", id, { ...tarefa, status: concluida ? "Concluída" : "Pendente", concluidaEm: concluida ? agora() : null, atualizadaEm: agora() });
        await atualizarDados(); renderizar(); UI.toast(concluida ? "Tarefa concluída. Ótimo avanço!" : "Tarefa reaberta.", "sucesso");
    }

    function excluirTarefa(id) {
        const tarefa = state.dados.tarefas.find((item) => Number(item.id) === Number(id));
        if (!tarefa) return;
        UI.confirmar("Excluir tarefa?", `A tarefa “${tarefa.titulo}” será removida.`, async () => {
            const sessoes = state.dados.sessoesFoco.filter((sessao) => Number(sessao.tarefaId) === Number(id));
            await Promise.all(sessoes.map((sessao) => db.atualizar("sessoesFoco", sessao.id, { ...sessao, tarefaId: null })));
            await db.excluir("tarefas", id); UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast("Tarefa excluída.", "sucesso");
        });
    }

    function abrirFormularioHabito(id) {
        const habito = id ? state.dados.habitos.find((item) => Number(item.id) === Number(id)) : {};
        if (id && !habito) return UI.toast("Essa rotina não existe mais.", "erro");
        const dialog = UI.abrirModal(habito?.id ? "Editar rotina" : "Nova rotina", M.rotinas.formulario(habito || {}));
        const form = dialog.querySelector("#habit-form");
        dialog.querySelector("[name=nome]").focus(); diasDaRotina();
        form.querySelector("[name=frequencia]").addEventListener("change", diasDaRotina);
        form.addEventListener("submit", async (event) => { event.preventDefault(); await salvarHabito(form, habito); });
    }

    async function salvarHabito(form, existente) {
        const erros = {};
        const nome = valor(form, "nome");
        const frequencia = valor(form, "frequencia");
        const diasSemana = Array.from(form.querySelectorAll("[name=diasSemana]:checked")).map((campo) => campo.value);
        if (!nome) erros.nome = "Informe o nome da rotina.";
        if (frequencia !== "Diária" && !diasSemana.length) erros.diasSemana = "Selecione ao menos um dia.";
        if (Object.keys(erros).length) { UI.mostrarErros(form, erros); UI.toast("Revise os campos destacados.", "erro"); return; }
        const dados = { nome, categoria: valor(form, "categoria"), frequencia, diasSemana: frequencia === "Diária" ? [] : diasSemana, meta: valor(form, "meta"), ativo: form.elements.ativo.checked, atualizadaEm: agora() };
        if (existente?.id) await db.atualizar("habitos", existente.id, { ...existente, ...dados });
        else await db.criar("habitos", { ...dados, criadaEm: agora() });
        UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast(existente?.id ? "Rotina atualizada." : "Rotina criada.", "sucesso");
    }

    async function alternarConclusaoHabito(id) {
        const habito = state.dados.habitos.find((item) => Number(item.id) === Number(id));
        if (!habito?.ativo) return UI.toast("Reative esta rotina antes de concluí-la.", "erro");
        const historico = state.dados.historicoHabitos.find((item) => Number(item.habitoId) === Number(id) && item.data === U.hoje());
        if (historico) { await db.excluir("historicoHabitos", historico.id); UI.toast("Conclusão de hoje desmarcada.", "info"); }
        else { await db.criar("historicoHabitos", { habitoId: Number(id), data: U.hoje(), concluidaEm: agora() }); UI.toast("Rotina concluída. Continue assim!", "sucesso"); }
        await atualizarDados(); renderizar();
    }

    async function alternarStatusHabito(id) {
        const habito = await db.buscar("habitos", id);
        if (!habito) return;
        await db.atualizar("habitos", id, { ...habito, ativo: !habito.ativo, atualizadaEm: agora() });
        await atualizarDados(); renderizar(); UI.toast(habito.ativo ? "Rotina pausada." : "Rotina reativada.", "sucesso");
    }

    function excluirHabito(id) {
        const habito = state.dados.habitos.find((item) => Number(item.id) === Number(id));
        if (!habito) return;
        UI.confirmar("Excluir rotina?", `A rotina “${habito.nome}” e seu histórico serão removidos.`, async () => {
            await Promise.all(state.dados.historicoHabitos.filter((item) => Number(item.habitoId) === Number(id)).map((item) => db.excluir("historicoHabitos", item.id)));
            await db.excluir("habitos", id); UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast("Rotina excluída.", "sucesso");
        });
    }

    function abrirFormularioCompromisso(id) {
        const compromisso = id ? state.dados.compromissos.find((item) => Number(item.id) === Number(id)) : {};
        if (id && !compromisso) return UI.toast("Esse compromisso não existe mais.", "erro");
        const dialog = UI.abrirModal(compromisso?.id ? "Editar compromisso" : "Novo compromisso", M.compromissos.formulario(compromisso || {}));
        const form = dialog.querySelector("#appointment-form");
        dialog.querySelector("[name=titulo]").focus();
        form.addEventListener("submit", async (event) => { event.preventDefault(); await salvarCompromisso(form, compromisso); });
    }

    function temConflitoCompromisso(dados, idAtual) {
        if (dados.status === "Cancelado") return false;
        const inicio = U.horarioParaMinutos(dados.inicio);
        const fim = U.horarioParaMinutos(dados.fim) ?? inicio + 30;
        return state.dados.compromissos.some((item) => {
            if (Number(item.id) === Number(idAtual) || item.status === "Cancelado" || item.data !== dados.data) return false;
            const itemInicio = U.horarioParaMinutos(item.inicio);
            const itemFim = U.horarioParaMinutos(item.fim) ?? itemInicio + 30;
            return inicio < itemFim && itemInicio < fim;
        });
    }

    async function salvarCompromisso(form, existente) {
        const erros = {};
        const dados = { titulo: valor(form, "titulo"), descricao: valor(form, "descricao"), data: valor(form, "data"), inicio: valor(form, "inicio"), fim: valor(form, "fim"), categoria: valor(form, "categoria"), local: valor(form, "local"), lembrete: form.elements.lembrete.checked, status: valor(form, "status"), atualizadaEm: agora() };
        if (!dados.titulo) erros.titulo = "Informe o título do compromisso.";
        if (!dados.data) erros.data = "Informe a data.";
        else if (U.dataPassada(dados.data)) erros.data = "Escolha uma data atual ou futura.";
        if (!dados.inicio) erros.inicio = "Informe o horário inicial.";
        if (dados.fim && U.horarioParaMinutos(dados.fim) <= U.horarioParaMinutos(dados.inicio)) erros.fim = "O término deve ser posterior ao início.";
        if (!Object.keys(erros).length && temConflitoCompromisso(dados, existente?.id)) erros.inicio = "Este horário se sobrepõe a outro compromisso.";
        if (Object.keys(erros).length) { UI.mostrarErros(form, erros); UI.toast("Revise os campos destacados.", "erro"); return; }
        if (dados.status === "Concluído") dados.concluidoEm = existente?.concluidoEm || agora();
        else dados.concluidoEm = null;
        if (existente?.id) await db.atualizar("compromissos", existente.id, { ...existente, ...dados });
        else await db.criar("compromissos", { ...dados, criadoEm: agora() });
        UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast(existente?.id ? "Compromisso atualizado." : "Compromisso criado.", "sucesso");
    }

    async function concluirCompromisso(id) {
        const item = await db.buscar("compromissos", id);
        if (!item) return;
        const concluido = item.status !== "Concluído";
        await db.atualizar("compromissos", id, { ...item, status: concluido ? "Concluído" : "Agendado", concluidoEm: concluido ? agora() : null, atualizadaEm: agora() });
        await atualizarDados(); renderizar(); UI.toast(concluido ? "Compromisso concluído." : "Compromisso reaberto.", "sucesso");
    }

    function excluirCompromisso(id) {
        const item = state.dados.compromissos.find((compromisso) => Number(compromisso.id) === Number(id));
        if (!item) return;
        UI.confirmar("Excluir compromisso?", `O compromisso “${item.titulo}” será removido.`, async () => {
            await db.excluir("compromissos", id); UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast("Compromisso excluído.", "sucesso");
        });
    }

    function abrirFormularioNota(id) {
        const nota = id ? state.dados.notas.find((item) => Number(item.id) === Number(id)) : {};
        if (id && !nota) return UI.toast("Essa nota não existe mais.", "erro");
        const dialog = UI.abrirModal(nota?.id ? "Editar nota" : "Nova nota", M.notas.formulario(nota || {}));
        const form = dialog.querySelector("#note-form");
        dialog.querySelector("[name=titulo]").focus();
        form.addEventListener("submit", async (event) => { event.preventDefault(); await salvarNota(form, nota); });
    }

    async function salvarNota(form, existente) {
        const erros = {};
        const titulo = valor(form, "titulo");
        const conteudo = valor(form, "conteudo");
        if (!titulo) erros.titulo = "Informe o título da nota.";
        if (!conteudo) erros.conteudo = "Escreva o conteúdo da nota.";
        if (Object.keys(erros).length) { UI.mostrarErros(form, erros); UI.toast("Revise os campos destacados.", "erro"); return; }
        const dados = { titulo, conteudo, categoria: valor(form, "categoria"), cor: valor(form, "cor"), fixada: form.elements.fixada.checked, atualizadaEm: agora() };
        if (existente?.id) await db.atualizar("notas", existente.id, { ...existente, ...dados });
        else await db.criar("notas", { ...dados, criadaEm: agora() });
        UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast(existente?.id ? "Nota atualizada." : "Nota criada.", "sucesso");
    }

    async function alternarFixacaoNota(id) {
        const nota = await db.buscar("notas", id);
        if (!nota) return;
        await db.atualizar("notas", id, { ...nota, fixada: !nota.fixada, atualizadaEm: agora() });
        await atualizarDados(); renderizar(); UI.toast(nota.fixada ? "Nota desafixada." : "Nota fixada no Meu Dia.", "sucesso");
    }

    function excluirNota(id) {
        const nota = state.dados.notas.find((item) => Number(item.id) === Number(id));
        if (!nota) return;
        UI.confirmar("Excluir nota?", `A nota “${nota.titulo}” será removida.`, async () => {
            await db.excluir("notas", id); UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast("Nota excluída.", "sucesso");
        });
    }

    function atualizarRelogioFoco() {
        const relogio = document.getElementById("focus-countdown");
        const status = document.getElementById("focus-status");
        if (relogio) relogio.textContent = U.formatarTempo(state.foco.restante);
        if (status) status.textContent = state.foco.rodando ? "Sessão em andamento" : "Pronto quando você estiver";
    }

    function configuracaoFoco() {
        const campoDuracao = document.getElementById("focus-duration");
        const campoTarefa = document.getElementById("focus-task");
        const duracao = Number(campoDuracao?.value || state.foco.duracao);
        if (!Number.isInteger(duracao) || duracao < 1 || duracao > 120) { UI.toast("Escolha uma duração entre 1 e 120 minutos.", "erro"); return false; }
        const duracaoAnterior = state.foco.duracao;
        state.foco.duracao = duracao;
        state.foco.tarefaId = campoTarefa?.value || "";
        if (!state.foco.rodando && (state.foco.restante === 0 || state.foco.restante === duracaoAnterior * 60)) state.foco.restante = duracao * 60;
        return true;
    }

    async function finalizarSessaoFoco() {
        window.clearInterval(state.foco.intervalo);
        state.foco.intervalo = null; state.foco.rodando = false; state.foco.restante = state.foco.duracao * 60;
        await db.criar("sessoesFoco", { data: U.hoje(), duracaoMinutos: state.foco.duracao, tarefaId: state.foco.tarefaId ? Number(state.foco.tarefaId) : null, concluidaEm: agora() });
        await atualizarDados(); renderizar(); UI.toast("Sessão de foco concluída. Bom trabalho!", "sucesso");
    }

    function iniciarFoco() {
        if (state.foco.rodando || !configuracaoFoco()) return;
        if (state.foco.restante === state.foco.duracao * 60 || state.foco.restante <= 0) state.foco.restante = state.foco.duracao * 60;
        state.foco.rodando = true;
        state.foco.intervalo = window.setInterval(async () => {
            state.foco.restante -= 1;
            atualizarRelogioFoco();
            if (state.foco.restante <= 0) await finalizarSessaoFoco();
        }, 1000);
        renderizar();
    }

    function pausarFoco() {
        if (!state.foco.rodando) return;
        window.clearInterval(state.foco.intervalo); state.foco.intervalo = null; state.foco.rodando = false; renderizar(); UI.toast("Sessão de foco pausada.", "info");
    }

    function reiniciarFoco() {
        window.clearInterval(state.foco.intervalo); state.foco.intervalo = null; state.foco.rodando = false;
        configuracaoFoco(); state.foco.restante = state.foco.duracao * 60; renderizar(); UI.toast("Temporizador reiniciado.", "info");
    }

    function exportarTarefasCsv() {
        if (!state.dados.tarefas.length) return UI.toast("Não há tarefas para exportar.", "info");
        const linhas = M.tarefas.ordenar(state.dados.tarefas).map((tarefa) => [tarefa.titulo, tarefa.descricao, tarefa.categoria, tarefa.prioridade, tarefa.status, tarefa.dataLimite, tarefa.horario, tarefa.observacoes]);
        U.baixarArquivo(`agendaflow-tarefas-${U.hoje()}.csv`, "text/csv;charset=utf-8", U.paraCsv(["Título", "Descrição", "Categoria", "Prioridade", "Status", "Data limite", "Horário", "Observações"], linhas));
        UI.toast("Tarefas exportadas em CSV.", "sucesso");
    }

    function exportarCompromissosCsv() {
        if (!state.dados.compromissos.length) return UI.toast("Não há compromissos para exportar.", "info");
        const linhas = M.compromissos.ordenar(state.dados.compromissos).map((item) => [item.titulo, item.descricao, item.data, item.inicio, item.fim, item.categoria, item.local, item.status]);
        U.baixarArquivo(`agendaflow-compromissos-${U.hoje()}.csv`, "text/csv;charset=utf-8", U.paraCsv(["Título", "Descrição", "Data", "Início", "Término", "Categoria", "Local ou link", "Status"], linhas));
        UI.toast("Compromissos exportados em CSV.", "sucesso");
    }

    async function exportarJson() {
        const backup = await storage.exportarBackup();
        U.baixarArquivo(`agendaflow-backup-${U.hoje()}.json`, "application/json;charset=utf-8", JSON.stringify(backup, null, 2));
        UI.toast("Backup JSON exportado.", "sucesso");
    }

    async function importarArquivo(arquivo) {
        if (!arquivo) return;
        try {
            const backup = JSON.parse(await arquivo.text());
            storage.validarBackup(backup);
            UI.confirmar("Importar backup?", "A importação substituirá todos os dados pessoais salvos neste navegador.", async () => {
                await storage.importarBackup(backup); UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast("Backup importado com sucesso.", "sucesso");
            }, "Importar backup", "button-primary");
        } catch (erro) { UI.toast(erro.message || "Não foi possível ler este backup.", "erro"); }
    }

    function aplicarFiltrosTarefas() {
        const busca = document.getElementById("task-search");
        const status = document.getElementById("task-status");
        const categoria = document.getElementById("task-category");
        const prioridade = document.getElementById("task-priority");
        const data = document.getElementById("task-date");
        if (!busca || !status || !categoria || !prioridade || !data) return;
        const aplicar = () => {
            const texto = busca.value.trim().toLocaleLowerCase("pt-BR"); let visiveis = 0;
            document.querySelectorAll("[data-task-row]").forEach((linha) => {
                const dataLinha = linha.dataset.date;
                const dataOk = !data.value || (data.value === "today" && dataLinha === U.hoje()) || (data.value === "overdue" && dataLinha && dataLinha < U.hoje()) || (data.value === "week" && dataLinha >= U.hoje() && dataLinha <= U.somarDias(U.hoje(), 7));
                const ok = linha.dataset.search.includes(texto) && (!status.value || linha.dataset.status === status.value) && (!categoria.value || linha.dataset.category === categoria.value) && (!prioridade.value || linha.dataset.priority === prioridade.value) && dataOk;
                linha.hidden = !ok; if (ok) visiveis += 1;
            });
            const contador = document.getElementById("task-filter-count"); if (contador) contador.textContent = `${visiveis} ${visiveis === 1 ? "tarefa" : "tarefas"}`;
        };
        [busca, status, categoria, prioridade, data].forEach((campo) => campo.addEventListener(campo === busca ? "input" : "change", aplicar));
    }

    function aplicarFiltrosCompromissos() {
        const busca = document.getElementById("appointment-search"); const data = document.getElementById("appointment-date"); const categoria = document.getElementById("appointment-category"); const status = document.getElementById("appointment-status");
        if (!busca || !data || !categoria || !status) return;
        const aplicar = () => { const texto = busca.value.trim().toLocaleLowerCase("pt-BR"); let visiveis = 0; document.querySelectorAll("[data-appointment-row]").forEach((linha) => { const dataLinha = linha.dataset.date; const dataOk = !data.value || (data.value === "today" && dataLinha === U.hoje()) || (data.value === "week" && dataLinha >= U.hoje() && dataLinha <= U.somarDias(U.hoje(), 7)); const ok = linha.dataset.search.includes(texto) && (!categoria.value || linha.dataset.category === categoria.value) && (!status.value || linha.dataset.status === status.value) && dataOk; linha.hidden = !ok; if (ok) visiveis += 1; }); const contador = document.getElementById("appointment-filter-count"); if (contador) contador.textContent = `${visiveis} ${visiveis === 1 ? "compromisso" : "compromissos"}`; };
        [busca, data, categoria, status].forEach((campo) => campo.addEventListener(campo === busca ? "input" : "change", aplicar));
    }

    function aplicarFiltrosNotas() {
        const busca = document.getElementById("note-search"); if (!busca) return;
        busca.addEventListener("input", () => { const texto = busca.value.trim().toLocaleLowerCase("pt-BR"); document.querySelectorAll("[data-note-card]").forEach((nota) => { nota.hidden = !nota.dataset.search.includes(texto); }); });
    }

    function aplicarFiltrosAtuais() { aplicarFiltrosTarefas(); aplicarFiltrosCompromissos(); aplicarFiltrosNotas(); }

    async function lidarComAcao(event) {
        const botao = event.target.closest("[data-action]"); if (!botao) return;
        const { action, id } = botao.dataset;
        const acoes = {
            "new-task": () => abrirFormularioTarefa(), "edit-task": () => abrirFormularioTarefa(id), "toggle-task": () => alternarTarefa(id), "delete-task": () => excluirTarefa(id),
            "new-habit": () => abrirFormularioHabito(), "edit-habit": () => abrirFormularioHabito(id), "toggle-habit": () => alternarConclusaoHabito(id), "toggle-habit-status": () => alternarStatusHabito(id), "delete-habit": () => excluirHabito(id),
            "new-appointment": () => abrirFormularioCompromisso(), "edit-appointment": () => abrirFormularioCompromisso(id), "complete-appointment": () => concluirCompromisso(id), "delete-appointment": () => excluirCompromisso(id),
            "new-note": () => abrirFormularioNota(), "edit-note": () => abrirFormularioNota(id), "toggle-note-pin": () => alternarFixacaoNota(id), "delete-note": () => excluirNota(id),
            "focus-start": iniciarFoco, "focus-pause": pausarFoco, "focus-reset": reiniciarFoco, "export-tasks-csv": exportarTarefasCsv, "export-appointments-csv": exportarCompromissosCsv
        };
        if (acoes[action]) await acoes[action]();
    }

    function iniciarTema() { try { const tema = window.localStorage.getItem("agendaflow-theme"); if (tema) document.documentElement.dataset.theme = tema; } catch (_) { /* preferência opcional */ } }
    function alternarTema() { const escuro = document.documentElement.dataset.theme !== "dark"; document.documentElement.dataset.theme = escuro ? "dark" : "light"; try { window.localStorage.setItem("agendaflow-theme", escuro ? "dark" : "light"); } catch (_) { /* preferência opcional */ } }

    async function iniciar() {
        iniciarTema(); UI.iniciar(); await atualizarDados(); renderizar();
        document.addEventListener("click", (event) => { lidarComAcao(event).catch((erro) => UI.toast(erro.message || "Não foi possível concluir esta ação.", "erro")); });
        document.querySelector(".menu-toggle").addEventListener("click", () => { const aberto = document.body.classList.toggle("nav-open"); document.querySelector(".menu-toggle").setAttribute("aria-expanded", String(aberto)); });
        document.getElementById("theme-toggle").addEventListener("click", alternarTema);
        document.getElementById("export-json").addEventListener("click", () => exportarJson().catch((erro) => UI.toast(erro.message || "Não foi possível exportar o backup.", "erro")));
        document.getElementById("import-json").addEventListener("click", () => document.getElementById("import-file").click());
        document.getElementById("import-file").addEventListener("change", (event) => { importarArquivo(event.target.files[0]); event.target.value = ""; });
        window.addEventListener("hashchange", renderizar);
        window.setInterval(atualizarSaudacao, 60 * 1000);
        if ("serviceWorker" in navigator) navigator.serviceWorker.register("service-worker.js").catch(() => { /* a aplicação segue funcional online */ });
    }

    document.addEventListener("DOMContentLoaded", () => {
        iniciar().catch((erro) => { app.innerHTML = `<section class="empty-state"><h1>Não foi possível iniciar o AgendaFlow</h1><p>${U.escapar(erro.message || "Verifique se o navegador permite IndexedDB.")}</p></section>`; });
    });
}());
