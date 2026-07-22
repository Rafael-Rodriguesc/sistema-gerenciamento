(function () {
    "use strict";

    const U = window.AgendaUtils;
    const M = window.AgendaModules;

    function renderizar(tarefas, sessoesHoje, timer) {
        const tarefasAbertas = tarefas.filter((tarefa) => tarefa.status !== "Concluída");
        return `${M.dashboard.header("Foco", "Proteja um intervalo para avançar sem distrações.")}
            <section class="focus-layout"><article class="content-card focus-card"><p class="eyebrow">Pomodoro pessoal</p><div class="focus-clock" id="focus-countdown" aria-live="polite">${U.formatarTempo(timer.restante)}</div><p id="focus-status" class="focus-status">${timer.rodando ? "Sessão em andamento" : "Pronto quando você estiver"}</p><label class="field focus-duration"><span>Duração da sessão (minutos)</span><input id="focus-duration" type="number" min="1" max="120" value="${timer.duracao}"></label><label class="field"><span>Associar a uma tarefa (opcional)</span><select id="focus-task"><option value="">Sem tarefa associada</option>${tarefasAbertas.map((tarefa) => `<option value="${tarefa.id}"${Number(timer.tarefaId) === Number(tarefa.id) ? " selected" : ""}>${U.escapar(tarefa.titulo)}</option>`).join("")}</select></label><div class="focus-actions"><button class="button button-primary" type="button" data-action="focus-start">${timer.rodando ? "Em andamento" : "Iniciar"}</button><button class="button button-quiet" type="button" data-action="focus-pause">Pausar</button><button class="button button-quiet" type="button" data-action="focus-reset">Reiniciar</button></div></article><aside class="content-card focus-side"><p class="eyebrow">Hoje</p><strong>${sessoesHoje}</strong><h2>${sessoesHoje === 1 ? "sessão concluída" : "sessões concluídas"}</h2><p>As sessões finalizadas são guardadas neste navegador. O AgendaFlow não envia notificações do sistema.</p></aside></section>
            <section class="content-card"><div class="section-title"><div><p class="eyebrow">Histórico recente</p><h2>Seu ritmo de foco</h2></div></div>${sessoesHoje ? `<p class="muted-copy">Você já reservou ${sessoesHoje} ${sessoesHoje === 1 ? "momento" : "momentos"} de atenção hoje.</p>` : M.dashboard.empty("Seu primeiro intervalo começa aqui", "Escolha uma duração realista e foque em uma única coisa.")}</section>`;
    }

    window.AgendaModules.foco = { renderizar };
}());
