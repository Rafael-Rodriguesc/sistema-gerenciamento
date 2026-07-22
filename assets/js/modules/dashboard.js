(function () {
    "use strict";

    const U = window.AgendaUtils;

    function header(titulo, descricao, acao, action) {
        return `<section class="page-header"><div><p class="eyebrow">AgendaFlow</p><h1>${titulo}</h1><p>${descricao}</p></div>${acao ? `<button class="button button-primary" type="button" data-action="${action}">+ ${acao}</button>` : ""}</section>`;
    }

    function empty(titulo, texto, acao, action) {
        return `<section class="empty-state"><span aria-hidden="true">✦</span><h2>${titulo}</h2><p>${texto}</p>${acao ? `<button class="button button-primary" type="button" data-action="${action}">${acao}</button>` : ""}</section>`;
    }

    function card(rotulo, valor, texto, destaque) {
        return `<article class="summary-card ${destaque || ""}"><span>${rotulo}</span><strong>${valor}</strong><small>${texto}</small></article>`;
    }

    function renderizar(modelo) {
        const { tarefasHoje, pendentes, andamento, concluidas, prioritarias, proximos, habitosHoje, habitosConcluidos, notasFixadas, sessoesHoje } = modelo;
        const progresso = habitosHoje.length ? Math.round((habitosConcluidos / habitosHoje.length) * 100) : 0;
        return `${header(`${U.saudacao()}!`, U.formatarDataLonga(U.hoje()), "Nova tarefa", "new-task")}
            <section class="summary-grid">
                ${card("Pendentes", pendentes, pendentes === 1 ? "tarefa para avançar" : "tarefas para avançar", "accent")}
                ${card("Em andamento", andamento, "com espaço na agenda")}
                ${card("Concluídas", concluidas, "finalizadas hoje")}
                ${card("Foco", sessoesHoje, sessoesHoje === 1 ? "sessão concluída" : "sessões concluídas")}
            </section>
            <section class="dashboard-grid">
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Prioridades</p><h2>O que importa agora</h2></div><a class="text-link" href="#tarefas">Ver tarefas</a></div>
                    ${prioritarias.length ? `<div class="compact-list">${prioritarias.map((tarefa) => `<article class="compact-item priority-${String(tarefa.prioridade).toLowerCase()}"><button class="check-button ${tarefa.status === "Concluída" ? "is-done" : ""}" data-action="toggle-task" data-id="${tarefa.id}" aria-label="${tarefa.status === "Concluída" ? "Reabrir" : "Concluir"} ${U.escapar(tarefa.titulo)}">${tarefa.status === "Concluída" ? "✓" : ""}</button><div><strong>${U.escapar(tarefa.titulo)}</strong><p>${tarefa.dataLimite ? `Até ${U.formatarData(tarefa.dataLimite)}` : "Sem data limite"} · ${U.escapar(tarefa.prioridade)}</p></div></article>`).join("")}</div>` : empty("Seu dia está leve", "Adicione uma tarefa importante para orientar o próximo passo.", "Criar tarefa", "new-task")}
                </article>
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Agenda pessoal</p><h2>Próximos compromissos</h2></div><a class="text-link" href="#compromissos">Ver agenda</a></div>
                    ${proximos.length ? `<div class="compact-list">${proximos.map((item) => `<article class="compact-item"><span class="time-chip">${U.formatarData(item.data).slice(0, 5)}<br><b>${U.escapar(item.inicio)}</b></span><div><strong>${U.escapar(item.titulo)}</strong><p>${U.escapar(item.categoria || "Pessoal")}${item.local ? ` · ${U.escapar(item.local)}` : ""}</p></div></article>`).join("")}</div>` : empty("Nenhum compromisso próximo", "Sua agenda está aberta para o que você escolher fazer.", "Criar compromisso", "new-appointment")}
                </article>
            </section>
            <section class="dashboard-grid lower-grid">
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Rotinas de hoje</p><h2>${habitosConcluidos}/${habitosHoje.length || 0} concluídos</h2></div><a class="text-link" href="#rotinas">Ver rotinas</a></div>
                    <div class="progress-track" aria-label="Progresso das rotinas"><span style="width:${progresso}%"></span></div>
                    ${habitosHoje.length ? `<div class="habit-inline-list">${habitosHoje.map((habito) => `<button class="habit-inline ${habito.concluidoHoje ? "is-done" : ""}" type="button" data-action="toggle-habit" data-id="${habito.id}"><span>${habito.concluidoHoje ? "✓" : "○"}</span>${U.escapar(habito.nome)}</button>`).join("")}</div>` : `<p class="muted-copy">Crie uma rotina para acompanhar pequenos avanços todos os dias.</p>`}
                </article>
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Notas fixadas</p><h2>Para lembrar depois</h2></div><a class="text-link" href="#notas">Ver notas</a></div>
                    ${notasFixadas.length ? `<div class="pinned-notes">${notasFixadas.map((nota) => `<article class="mini-note note-${U.escapar(nota.cor || "azul")}"><strong>${U.escapar(nota.titulo)}</strong><p>${U.escapar(nota.conteudo)}</p></article>`).join("")}</div>` : `<p class="muted-copy">Fixe uma nota importante para tê-la sempre à vista.</p>`}
                </article>
            </section>
            ${tarefasHoje.length ? `<p class="dashboard-footnote">Você tem ${tarefasHoje.length} ${tarefasHoje.length === 1 ? "tarefa planejada" : "tarefas planejadas"} para hoje.</p>` : ""}`;
    }

    window.AgendaModules = window.AgendaModules || {};
    window.AgendaModules.dashboard = { renderizar, header, empty };
}());
