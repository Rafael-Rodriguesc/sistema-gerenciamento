(function () {
    "use strict";

    const db = window.AgendaDB;
    const storage = window.AgendaStorage;
    const U = window.AgendaUtils;
    const UI = window.AgendaUI;
    const M = window.AgendaModules;
    const app = document.getElementById("app");
    const rotas = ["meu-dia", "tarefas", "rotinas", "compromissos", "calendario", "metas", "notas", "perfil", "sobre"];
    const state = {
        rota: "meu-dia",
        dados: { tarefas: [], habitos: [], historicoHabitos: [], compromissos: [], notas: [], sessoesFoco: [], metas: [], perfil: [] },
        perfil: {},
        temaInicial: "dark",
        calendarioMes: M.calendario.chaveMes(new Date())
    };
    const acoesEmAndamento = new Set();

    function valor(form, nome) {
        return String(form.elements[nome]?.value || "").trim();
    }

    function agora() { return new Date().toISOString(); }

    function rotaAtual() {
        const rota = window.location.hash.replace("#", "");
        return rotas.includes(rota) ? rota : "meu-dia";
    }

    function atualizarInterfacePerfil() {
        const perfil = M.perfil.padrao(state.perfil);
        const iniciais = M.perfil.iniciais(perfil.nome);
        document.querySelectorAll("#topbar-avatar, #sidebar-avatar").forEach((avatar) => { avatar.textContent = iniciais; });
        document.querySelectorAll("#topbar-name, #sidebar-name").forEach((nome) => { nome.textContent = perfil.nome; });
        const data = document.getElementById("topbar-date");
        if (data) data.textContent = new Intl.DateTimeFormat("pt-BR", { weekday: "short", day: "2-digit", month: "short" }).format(new Date());
        document.body.classList.toggle("modo-compacto", Boolean(perfil.visualizacaoCompacta));
        document.body.classList.toggle("sidebar-recolhida", Boolean(perfil.sidebarRecolhida));
        atualizarBotaoNavegacao();
    }

    function aplicarPreferenciasPerfil() {
        const perfil = M.perfil.padrao(state.perfil.id ? state.perfil : { ...state.perfil, tema: state.temaInicial });
        document.documentElement.dataset.theme = perfil.tema;
        try { window.localStorage.setItem("agendaflow-theme", perfil.tema); } catch (_) { /* preferência simples */ }
        atualizarInterfacePerfil();
    }

    async function atualizarDados() {
        state.dados = await storage.carregarTudo();
        state.perfil = state.dados.perfil[0] || { tema: state.temaInicial };
        aplicarPreferenciasPerfil();
    }

    function atualizarNavegacao() {
        document.querySelectorAll("[data-route]").forEach((link) => {
            const ativa = link.dataset.route === state.rota;
            link.classList.toggle("is-active", ativa);
            if (ativa) link.setAttribute("aria-current", "page");
            else link.removeAttribute("aria-current");
        });
        document.body.classList.remove("nav-open");
        atualizarBotaoNavegacao();
    }

    function tarefasDoDia() {
        const hoje = U.hoje();
        return state.dados.tarefas.filter((tarefa) => !tarefa.dataLimite || tarefa.dataLimite === hoje);
    }

    function modeloDashboard() {
        const hoje = U.hoje();
        const tarefas = tarefasDoDia();
        const habitosHoje = state.dados.habitos.filter((habito) => M.rotinas.deveAparecer(habito, U.hoje())).map((habito) => ({
            ...habito,
            concluidoHoje: state.dados.historicoHabitos.some((item) => Number(item.habitoId) === Number(habito.id) && item.data === hoje)
        }));
        const concluidasHoje = state.dados.tarefas.filter((tarefa) => tarefa.status === "Concluída" && String(tarefa.concluidaEm || "").slice(0, 10) === hoje).length;
        const semana = Array.from({ length: 7 }, (_, indice) => U.somarDias(hoje, indice - 6)).map((data) => ({
            data,
            valor: state.dados.tarefas.filter((tarefa) => String(tarefa.concluidaEm || "").slice(0, 10) === data).length
        }));
        const maiorSequencia = state.dados.habitos.reduce((maior, habito) => Math.max(maior, M.rotinas.sequencia(habito.id, state.dados.historicoHabitos)), 0);
        const metas = state.dados.metas.map((meta) => ({ ...meta, percentual: M.metas.progresso(meta, state.dados.tarefas) }));
        const atrasadas = state.dados.tarefas.filter((tarefa) => tarefa.status !== "Concluída" && U.dataPassada(tarefa.dataLimite));
        const proximaPrioridade = M.tarefas.ordenar(state.dados.tarefas.filter((tarefa) => tarefa.status !== "Concluída" && tarefa.prioridade === "Alta"))[0];
        const sugestoes = [];
        if (atrasadas.length) sugestoes.push({ titulo: "Comece pelo que atrasou", texto: `${atrasadas.length} ${atrasadas.length === 1 ? "tarefa precisa" : "tarefas precisam"} de atenção antes do restante da lista.`, rota: "tarefas" });
        if (proximaPrioridade) sugestoes.push({ titulo: "Qual tarefa fazer primeiro?", texto: `“${proximaPrioridade.titulo}” tem prioridade alta${proximaPrioridade.dataLimite ? ` e prazo em ${U.formatarData(proximaPrioridade.dataLimite)}` : ""}.`, rota: "tarefas" });
        if (habitosHoje.length && habitosHoje.some((habito) => !habito.concluidoHoje)) sugestoes.push({ titulo: "Mantenha sua rotina", texto: `${habitosHoje.filter((habito) => !habito.concluidoHoje).length} hábito(s) de hoje ainda podem entrar no seu ritmo.`, rota: "rotinas" });
        if (state.dados.compromissos.some((item) => item.data === hoje && item.status === "Agendado")) sugestoes.push({ titulo: "Confira sua agenda", texto: "Você tem compromissos agendados para hoje.", rota: "compromissos" });
        return {
            tarefasHoje: tarefas,
            pendentes: tarefas.filter((tarefa) => tarefa.status === "Pendente").length,
            andamento: tarefas.filter((tarefa) => tarefa.status === "Em andamento").length,
            concluidas: concluidasHoje,
            prioritarias: M.tarefas.ordenar(state.dados.tarefas.filter((tarefa) => tarefa.status !== "Concluída" && tarefa.prioridade === "Alta")).slice(0, 4),
            proximos: M.compromissos.ordenar(state.dados.compromissos.filter((item) => item.data >= U.hoje() && item.status === "Agendado")).slice(0, 4),
            habitosHoje,
            habitosConcluidos: habitosHoje.filter((habito) => habito.concluidoHoje).length,
            notasFixadas: M.notas.ordenar(state.dados.notas.filter((nota) => nota.fixada)).slice(0, 3),
            progressoRotinas: habitosHoje.length ? Math.round((habitosHoje.filter((habito) => habito.concluidoHoje).length / habitosHoje.length) * 100) : 0,
            semana,
            maiorSequencia,
            metas,
            sugestoes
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
            calendario: () => M.calendario.renderizar(state.dados.compromissos, state.calendarioMes),
            metas: () => M.metas.renderizar(state.dados.metas, state.dados.tarefas, state.dados.habitos),
            notas: () => M.notas.renderizar(state.dados.notas),
            perfil: () => M.perfil.renderizar(state.perfil),
            sobre: renderizarSobre
        };
        app.innerHTML = views[state.rota]();
        app.setAttribute("aria-busy", "false");
        aplicarFiltrosAtuais();
        ativarRevelacao();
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

    function abrirFormularioCompromisso(id, dadosIniciais) {
        const compromisso = id ? state.dados.compromissos.find((item) => Number(item.id) === Number(id)) : (dadosIniciais || {});
        if (id && !compromisso) return UI.toast("Esse compromisso não existe mais.", "erro");
        const dialog = UI.abrirModal(compromisso?.id ? "Editar compromisso" : "Novo compromisso", M.compromissos.formulario(compromisso || {}));
        const form = dialog.querySelector("#appointment-form");
        dialog.querySelector("[name=titulo]").focus();
        form.addEventListener("submit", async (event) => { event.preventDefault(); await salvarCompromisso(form, compromisso); });
    }

    function abrirDiaCalendario(data) {
        const compromissos = M.compromissos.ordenar(state.dados.compromissos.filter((item) => item.data === data && item.status !== "Cancelado"));
        if (!compromissos.length) return abrirFormularioCompromisso(null, { data });
        UI.abrirModal(U.formatarDataLonga(data), `<section class="day-agenda"><p class="muted-copy">${compromissos.length} ${compromissos.length === 1 ? "compromisso neste dia" : "compromissos neste dia"}</p><div class="compact-list">${compromissos.map((item) => `<button class="compact-item calendar-appointment" type="button" data-action="edit-appointment" data-id="${item.id}"><span class="time-chip">${U.escapar(item.inicio)}</span><span><strong>${U.escapar(item.titulo)}</strong><p>${U.escapar(item.categoria || "Pessoal")}</p></span></button>`).join("")}</div><div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Fechar</button><button class="button button-primary" type="button" data-action="new-appointment-day" data-date="${data}">Novo compromisso</button></div></section>`);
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

    function abrirFormularioMeta(id) {
        const meta = id ? state.dados.metas.find((item) => Number(item.id) === Number(id)) : {};
        if (id && !meta) return UI.toast("Essa meta não existe mais.", "erro");
        const dialog = UI.abrirModal(meta?.id ? "Editar meta" : "Nova meta", M.metas.formulario(meta || {}, state.dados.tarefas, state.dados.habitos));
        const form = dialog.querySelector("#goal-form");
        dialog.querySelector("[name=titulo]").focus();
        form.addEventListener("submit", async (event) => { event.preventDefault(); await salvarMeta(form, meta); });
    }

    async function salvarMeta(form, existente) {
        const erros = {};
        const titulo = valor(form, "titulo");
        const prazo = valor(form, "prazo");
        const progresso = Number(valor(form, "progresso"));
        if (!titulo) erros.titulo = "Informe o título da meta.";
        if (prazo && U.dataPassada(prazo)) erros.prazo = "Escolha um prazo atual ou futuro.";
        if (!Number.isFinite(progresso) || progresso < 0 || progresso > 100) erros.progresso = "Informe um progresso entre 0 e 100.";
        if (Object.keys(erros).length) { UI.mostrarErros(form, erros); UI.toast("Revise os campos destacados.", "erro"); return; }
        const dados = { titulo, categoria: valor(form, "categoria") || "Pessoal", prazo, progresso, status: progresso === 100 ? "Concluída" : valor(form, "status"), tarefaId: valor(form, "tarefaId") ? Number(valor(form, "tarefaId")) : null, habitoId: valor(form, "habitoId") ? Number(valor(form, "habitoId")) : null, atualizadaEm: agora() };
        if (existente?.id) await db.atualizar("metas", existente.id, { ...existente, ...dados });
        else await db.criar("metas", { ...dados, criadaEm: agora() });
        UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast(existente?.id ? "Meta atualizada." : "Meta criada.", "sucesso");
    }

    function excluirMeta(id) {
        const meta = state.dados.metas.find((item) => Number(item.id) === Number(id));
        if (!meta) return;
        UI.confirmar("Excluir meta?", `A meta “${meta.titulo}” será removida.`, async () => {
            await db.excluir("metas", id); UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast("Meta excluída.", "sucesso");
        });
    }

    function abrirFormularioPerfil() {
        const dialog = UI.abrirModal("Perfil e preferências", M.perfil.formulario(state.perfil));
        const form = dialog.querySelector("#profile-form");
        dialog.querySelector("[name=nome]").focus();
        form.addEventListener("submit", async (event) => { event.preventDefault(); await salvarPerfil(form); });
    }

    async function salvarPerfil(form) {
        const nome = valor(form, "nome");
        const erros = {};
        if (!nome) erros.nome = "Informe como você quer ser chamado(a).";
        if (Object.keys(erros).length) { UI.mostrarErros(form, erros); UI.toast("Revise os campos destacados.", "erro"); return; }
        const dados = { ...M.perfil.padrao(state.perfil), nome, tema: valor(form, "tema"), inicioTrabalho: valor(form, "inicioTrabalho"), fimTrabalho: valor(form, "fimTrabalho"), visualizacaoCompacta: form.elements.visualizacaoCompacta.checked, atualizadaEm: agora() };
        if (state.perfil.id) await db.atualizar("perfil", state.perfil.id, { ...state.perfil, ...dados });
        else await db.criar("perfil", { ...dados, criadaEm: agora() });
        UI.fecharModal(); await atualizarDados(); renderizar(); UI.toast("Preferências salvas neste navegador.", "sucesso");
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
            await db.excluir("notas", id); UI.fecharModal(); await atualizarDados(); renderizar();
            UI.toastComAcao("Nota excluída.", "Desfazer", async () => { await db.criar("notas", nota); await atualizarDados(); renderizar(); UI.toast("Nota restaurada.", "sucesso"); });
        });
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
            "calendar-day": () => abrirDiaCalendario(botao.dataset.date), "new-appointment-day": () => abrirFormularioCompromisso(null, { data: botao.dataset.date }), "previous-month": () => { state.calendarioMes = M.calendario.mudarMes(state.calendarioMes, -1); renderizar(); }, "next-month": () => { state.calendarioMes = M.calendario.mudarMes(state.calendarioMes, 1); renderizar(); },
            "new-goal": () => abrirFormularioMeta(), "edit-goal": () => abrirFormularioMeta(id), "delete-goal": () => excluirMeta(id), "edit-profile": abrirFormularioPerfil,
            "new-note": () => abrirFormularioNota(), "edit-note": () => abrirFormularioNota(id), "toggle-note-pin": () => alternarFixacaoNota(id), "delete-note": () => excluirNota(id),
            "export-tasks-csv": exportarTarefasCsv, "export-appointments-csv": exportarCompromissosCsv
        };
        if (!acoes[action]) return;
        const chave = `${action}:${id || ""}`;
        if (acoesEmAndamento.has(chave)) return;
        const comCarregamento = ["toggle-task", "toggle-habit", "toggle-habit-status", "complete-appointment", "toggle-note-pin"].includes(action);
        acoesEmAndamento.add(chave);
        if (comCarregamento) UI.carregarBotao(botao, true, "...");
        try { await acoes[action](); } finally { acoesEmAndamento.delete(chave); if (comCarregamento && document.body.contains(botao)) UI.carregarBotao(botao, false); }
    }

    function atualizarBotaoNavegacao() {
        const botao = document.querySelector(".menu-toggle");
        if (!botao) return;
        const mobile = window.matchMedia("(max-width: 760px)").matches;
        if (mobile) {
            const aberto = document.body.classList.contains("nav-open");
            botao.setAttribute("aria-expanded", String(aberto));
            botao.setAttribute("aria-label", aberto ? "Fechar navegação" : "Abrir navegação");
            botao.title = aberto ? "Fechar navegação" : "Abrir navegação";
            return;
        }
        document.body.classList.remove("nav-open");
        const expandida = !document.body.classList.contains("sidebar-recolhida");
        botao.setAttribute("aria-expanded", String(expandida));
        botao.setAttribute("aria-label", expandida ? "Recolher navegação" : "Expandir navegação");
        botao.title = expandida ? "Recolher navegação" : "Expandir navegação";
    }

    async function salvarSidebarRecolhida(recolhida) {
        const base = M.perfil.padrao(state.perfil.id ? state.perfil : { ...state.perfil, tema: state.temaInicial });
        const dados = { ...base, sidebarRecolhida: recolhida, atualizadaEm: agora() };
        if (state.perfil.id) await db.atualizar("perfil", state.perfil.id, { ...state.perfil, ...dados });
        else {
            const id = await db.criar("perfil", { ...dados, criadaEm: agora() });
            dados.id = id;
        }
        state.perfil = { ...state.perfil, ...dados };
        state.dados.perfil = [state.perfil];
    }

    async function alternarNavegacao() {
        if (window.matchMedia("(max-width: 760px)").matches) {
            document.body.classList.toggle("nav-open");
            atualizarBotaoNavegacao();
            return;
        }
        const recolhida = !document.body.classList.toggle("sidebar-recolhida");
        atualizarBotaoNavegacao();
        try { await salvarSidebarRecolhida(recolhida); } catch (erro) { UI.toast(erro.message || "Não foi possível salvar a preferência da navegação.", "erro"); }
    }

    function ativarRevelacao() {
        const itens = [...document.querySelectorAll("[data-reveal]")];
        if (!itens.length) return;
        const semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (semMovimento || !("IntersectionObserver" in window)) { itens.forEach((item) => item.classList.add("is-revealed")); return; }
        document.documentElement.classList.add("motion-observer");
        const observador = new IntersectionObserver((entradas, instancia) => {
            entradas.forEach((entrada) => { if (entrada.isIntersecting) { entrada.target.classList.add("is-revealed"); instancia.unobserve(entrada.target); } });
        }, { threshold: .12 });
        itens.forEach((item) => observador.observe(item));
    }

    function iniciarTema() {
        try {
            const tema = window.localStorage.getItem("agendaflow-theme");
            if (["light", "dark"].includes(tema)) state.temaInicial = tema;
        } catch (_) { /* preferência simples */ }
        document.documentElement.dataset.theme = state.temaInicial;
    }
    async function alternarTema() {
        const tema = document.documentElement.dataset.theme !== "dark" ? "dark" : "light";
        document.documentElement.dataset.theme = tema;
        try { window.localStorage.setItem("agendaflow-theme", tema); } catch (_) { /* preferência opcional */ }
        const dados = { ...M.perfil.padrao(state.perfil.id ? state.perfil : { ...state.perfil, tema: state.temaInicial }), tema, atualizadaEm: agora() };
        if (state.perfil.id) await db.atualizar("perfil", state.perfil.id, { ...state.perfil, ...dados });
        else await db.criar("perfil", { ...dados, criadaEm: agora() });
        await atualizarDados();
        if (state.rota === "perfil") renderizar();
    }

    async function iniciar() {
        iniciarTema(); UI.iniciar(); app.setAttribute("aria-busy", "true"); app.innerHTML = M.dashboard.skeleton(); await atualizarDados(); renderizar();
        document.addEventListener("click", (event) => { lidarComAcao(event).catch((erro) => UI.toast(erro.message || "Não foi possível concluir esta ação.", "erro")); });
        document.querySelector(".menu-toggle").addEventListener("click", () => { alternarNavegacao(); });
        document.getElementById("theme-toggle").addEventListener("click", () => alternarTema().catch((erro) => UI.toast(erro.message || "Não foi possível salvar o tema.", "erro")));
        document.getElementById("export-json").addEventListener("click", () => exportarJson().catch((erro) => UI.toast(erro.message || "Não foi possível exportar o backup.", "erro")));
        document.getElementById("import-json").addEventListener("click", () => document.getElementById("import-file").click());
        document.getElementById("import-file").addEventListener("change", (event) => { importarArquivo(event.target.files[0]); event.target.value = ""; });
        window.addEventListener("hashchange", () => { app.setAttribute("aria-busy", "true"); app.innerHTML = M.dashboard.skeleton(); window.requestAnimationFrame(renderizar); });
        window.addEventListener("resize", atualizarBotaoNavegacao);
        window.setInterval(atualizarSaudacao, 60 * 1000);
        if ("serviceWorker" in navigator) navigator.serviceWorker.register("service-worker.js").catch(() => { /* a aplicação segue funcional online */ });
    }

    document.addEventListener("DOMContentLoaded", () => {
        iniciar().catch((erro) => { app.innerHTML = `<section class="empty-state"><h1>Não foi possível iniciar o AgendaFlow</h1><p>${U.escapar(erro.message || "Verifique se o navegador permite IndexedDB.")}</p></section>`; });
    });
}());
