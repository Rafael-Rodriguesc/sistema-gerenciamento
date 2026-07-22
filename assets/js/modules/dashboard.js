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

    function skeleton() {
        return `<section class="page-header skeleton-header"><div><span class="skeleton-line short"></span><span class="skeleton-line long"></span></div></section><section class="summary-grid summary-grid-primary">${Array.from({ length: 3 }, () => '<article class="summary-card skeleton-card"><span class="skeleton-line short"></span><span class="skeleton-line medium"></span></article>').join("")}</section><section class="dashboard-grid"><article class="content-card skeleton-panel"></article><article class="content-card skeleton-panel"></article></section>`;
    }

    function renderizar(modelo) {
        const { tarefasHoje, pendentes, concluidas, prioritarias, proximos, habitosHoje, habitosConcluidos, notasFixadas, progressoRotinas, semana, maiorSequencia, metas, sugestoes } = modelo;
        const maiorValor = Math.max(1, ...semana.map((dia) => dia.valor));
        return `${header(`${U.saudacao()}!`, U.formatarDataLonga(U.hoje()), "Nova tarefa", "new-task")}
            <section class="summary-grid summary-grid-primary">
                ${card("Pendentes", pendentes, pendentes === 1 ? "tarefa para avançar" : "tarefas para avançar", "accent")}
                ${card("Concluídas hoje", concluidas, concluidas === 1 ? "passo concluído" : "passos concluídos")}
                ${card("Rotinas", `${progressoRotinas}%`, habitosHoje.length ? `${habitosConcluidos}/${habitosHoje.length} concluídas` : "sem rotinas para hoje")}
            </section>
            <section class="dashboard-grid dashboard-primary">
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Prioridades</p><h2>O que importa agora</h2></div><a class="text-link" href="#tarefas">Ver tudo</a></div>${prioritarias.length ? `<div class="compact-list">${prioritarias.map((tarefa) => `<article class="compact-item priority-${String(tarefa.prioridade).toLowerCase()}"><button class="check-button ${tarefa.status === "Concluída" ? "is-done" : ""}" type="button" data-action="toggle-task" data-id="${tarefa.id}" aria-label="${tarefa.status === "Concluída" ? "Reabrir" : "Concluir"} ${U.escapar(tarefa.titulo)}">${tarefa.status === "Concluída" ? "✓" : ""}</button><div><strong>${U.escapar(tarefa.titulo)}</strong><p>${tarefa.dataLimite ? `Até ${U.formatarData(tarefa.dataLimite)}` : "Sem data limite"} · ${U.escapar(tarefa.prioridade)}</p></div></article>`).join("")}</div>` : empty("Seu dia está leve", "Adicione uma tarefa importante para orientar o próximo passo.", "Criar tarefa", "new-task")}</article>
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Agenda pessoal</p><h2>Próximos compromissos</h2></div><a class="text-link" href="#compromissos">Ver tudo</a></div>${proximos.length ? `<div class="compact-list">${proximos.map((item) => `<article class="compact-item"><span class="time-chip">${U.formatarData(item.data).slice(0, 5)}<br><b>${U.escapar(item.inicio)}</b></span><div><strong>${U.escapar(item.titulo)}</strong><p>${U.escapar(item.categoria || "Pessoal")}${item.local ? ` · ${U.escapar(item.local)}` : ""}</p></div></article>`).join("")}</div>` : empty("Nenhum compromisso próximo", "Sua agenda está aberta para o que você escolher fazer.", "Criar compromisso", "new-appointment")}</article>
            </section>
            <section class="dashboard-grid lower-grid reveal-on-scroll" data-reveal>
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Rotinas de hoje</p><h2>${habitosConcluidos}/${habitosHoje.length || 0} concluídos</h2></div><a class="text-link" href="#rotinas">Ver tudo</a></div><div class="progress-track" aria-label="Progresso das rotinas"><span style="width:${progressoRotinas}%"></span></div>${habitosHoje.length ? `<div class="habit-inline-list">${habitosHoje.map((habito) => `<button class="habit-inline ${habito.concluidoHoje ? "is-done" : ""}" type="button" data-action="toggle-habit" data-id="${habito.id}"><span>${habito.concluidoHoje ? "✓" : "○"}</span>${U.escapar(habito.nome)}</button>`).join("")}</div>` : `<p class="muted-copy">Crie uma rotina para acompanhar pequenos avanços todos os dias.</p>`}</article>
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Notas fixadas</p><h2>Para lembrar depois</h2></div><a class="text-link" href="#notas">Ver tudo</a></div>${notasFixadas.length ? `<div class="pinned-notes">${notasFixadas.map((nota) => `<article class="mini-note note-${U.escapar(nota.cor || "azul")}"><strong>${U.escapar(nota.titulo)}</strong><p>${U.escapar(nota.conteudo)}</p></article>`).join("")}</div>` : `<p class="muted-copy">Fixe uma nota importante para tê-la sempre à vista.</p>`}</article>
            </section>
            <section class="dashboard-grid lower-grid reveal-on-scroll" data-reveal>
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Produtividade semanal</p><h2>Conclusões reais</h2></div><span class="streak">⚡ ${maiorSequencia} dias</span></div><div class="week-chart" role="img" aria-label="${semana.reduce((total, dia) => total + dia.valor, 0)} tarefas concluídas nos últimos sete dias">${semana.map((dia) => `<div><span style="height:${Math.max(6, Math.round((dia.valor / maiorValor) * 100))}%" title="${dia.valor} concluídas"></span><small>${U.formatarData(dia.data).slice(0, 5)}</small></div>`).join("")}</div><p class="muted-copy">Acompanhe o ritmo pelas tarefas concluídas, sem metas artificiais.</p></article>
                <article class="content-card dashboard-panel"><div class="section-title"><div><p class="eyebrow">Metas pessoais</p><h2>Pequenos avanços</h2></div><a class="text-link" href="#metas">Ver tudo</a></div>${metas.length ? `<div class="compact-list">${metas.slice(0, 3).map((meta) => `<article class="compact-item"><div><strong>${U.escapar(meta.titulo)}</strong><p>${meta.percentual}% concluído${meta.prazo ? ` · ${U.formatarData(meta.prazo)}` : ""}</p><div class="progress-track"><span style="width:${meta.percentual}%"></span></div></div></article>`).join("")}</div>` : `<p class="muted-copy">Crie uma meta para transformar uma intenção em acompanhamento visível.</p>`}</article>
            </section>
            <section class="content-card suggestions-panel reveal-on-scroll" data-reveal><div class="section-title"><div><p class="eyebrow">Sugestões de produtividade</p><h2>Um próximo passo com base nos seus dados</h2></div></div>${sugestoes.length ? `<div class="suggestion-list">${sugestoes.slice(0, 3).map((sugestao) => `<a href="#${sugestao.rota}" class="suggestion-item"><strong>${U.escapar(sugestao.titulo)}</strong><span>${U.escapar(sugestao.texto)}</span><b aria-hidden="true">→</b></a>`).join("")}</div>` : `<p class="muted-copy">Quando você criar tarefas, rotinas ou compromissos, as sugestões locais aparecerão aqui.</p>`}</section>
            ${tarefasHoje.length ? `<p class="dashboard-footnote">Você tem ${tarefasHoje.length} ${tarefasHoje.length === 1 ? "tarefa planejada" : "tarefas planejadas"} para hoje.</p>` : ""}`;
    }

    window.AgendaModules = window.AgendaModules || {};
    window.AgendaModules.dashboard = { renderizar, header, empty, skeleton };
}());
