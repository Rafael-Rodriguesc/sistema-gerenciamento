(function () {
    "use strict";

    const U = window.AgendaUtils;
    const M = window.AgendaModules;

    function progresso(meta, tarefas) {
        const tarefa = meta.tarefaId && tarefas.find((item) => Number(item.id) === Number(meta.tarefaId));
        if (tarefa?.status === "Concluída") return 100;
        return Math.max(0, Math.min(100, Number(meta.progresso) || 0));
    }

    function ordenar(metas, tarefas) {
        return [...metas].sort((a, b) => {
            const progressoA = progresso(a, tarefas);
            const progressoB = progresso(b, tarefas);
            if (progressoA === 100 && progressoB !== 100) return 1;
            if (progressoB === 100 && progressoA !== 100) return -1;
            return String(a.prazo || "9999-12-31").localeCompare(String(b.prazo || "9999-12-31"));
        });
    }

    function vinculo(meta, tarefas, habitos) {
        const tarefa = tarefas.find((item) => Number(item.id) === Number(meta.tarefaId));
        const habito = habitos.find((item) => Number(item.id) === Number(meta.habitoId));
        if (tarefa) return `Ligada à tarefa: ${U.escapar(tarefa.titulo)}`;
        if (habito) return `Ligada à rotina: ${U.escapar(habito.nome)}`;
        return "Sem vínculo";
    }

    function renderizar(metas, tarefas, habitos) {
        const lista = ordenar(metas, tarefas);
        return `${M.dashboard.header("Metas pessoais", "Acompanhe objetivos que importam para você, sempre neste navegador.", "Nova meta", "new-goal")}
            <section class="goals-overview content-card">
                <div><p class="eyebrow">Progresso local</p><h2>${lista.filter((meta) => progresso(meta, tarefas) === 100).length}/${lista.length} metas concluídas</h2></div>
                <p>O progresso de metas ligadas a tarefas é atualizado automaticamente ao concluir a tarefa.</p>
            </section>
            <section class="goal-grid">${lista.length ? lista.map((meta) => {
                const percentual = progresso(meta, tarefas);
                const status = percentual === 100 ? "Concluída" : (meta.status || "Em andamento");
                return `<article class="goal-card ${percentual === 100 ? "is-complete" : ""}">
                    <div class="goal-card-top"><span class="tag">${U.escapar(meta.categoria || "Pessoal")}</span><span class="status ${U.classeStatus(status)}">${U.escapar(status)}</span></div>
                    <h2>${U.escapar(meta.titulo)}</h2>
                    <p>${meta.prazo ? `Prazo: ${U.formatarData(meta.prazo)}` : "Sem prazo definido"}</p>
                    <div class="progress-track" aria-label="Progresso de ${U.escapar(meta.titulo)}"><span style="width:${percentual}%"></span></div>
                    <div class="goal-progress"><strong>${percentual}%</strong><span>${vinculo(meta, tarefas, habitos)}</span></div>
                    <div class="row-actions"><button class="table-button" type="button" data-action="edit-goal" data-id="${meta.id}">Editar</button><button class="table-button danger" type="button" data-action="delete-goal" data-id="${meta.id}">Excluir</button></div>
                </article>`;
            }).join("") : M.dashboard.empty("Sua primeira meta começa aqui", "Defina algo que quer realizar e acompanhe pequenos avanços.", "Criar meta", "new-goal")}</section>`;
    }

    function formulario(meta, tarefas, habitos) {
        const tarefaId = Number(meta.tarefaId) || "";
        const habitoId = Number(meta.habitoId) || "";
        return `<form class="entity-form" id="goal-form" novalidate>
            <div class="form-grid">
                <label class="field field-full"><span>Título <b aria-hidden="true">*</b></span><input name="titulo" maxlength="120" required value="${U.escapar(meta.titulo || "")}" placeholder="Ex.: concluir meu projeto pessoal"></label>
                <label class="field"><span>Categoria</span><input name="categoria" maxlength="60" value="${U.escapar(meta.categoria || "Pessoal")}" placeholder="Pessoal, estudos, saúde..."></label>
                <label class="field"><span>Prazo</span><input name="prazo" type="date" value="${U.escapar(meta.prazo || "")}"></label>
                <label class="field"><span>Progresso manual (%)</span><input name="progresso" type="number" min="0" max="100" value="${Math.max(0, Math.min(100, Number(meta.progresso) || 0))}"></label>
                <label class="field"><span>Status</span><select name="status">${["Em andamento", "Pausada", "Concluída"].map((status) => `<option${meta.status === status ? " selected" : ""}>${status}</option>`).join("")}</select></label>
                <label class="field"><span>Vincular a uma tarefa</span><select name="tarefaId"><option value="">Nenhuma tarefa</option>${tarefas.map((tarefa) => `<option value="${tarefa.id}"${Number(tarefa.id) === tarefaId ? " selected" : ""}>${U.escapar(tarefa.titulo)}</option>`).join("")}</select></label>
                <label class="field"><span>Vincular a uma rotina</span><select name="habitoId"><option value="">Nenhuma rotina</option>${habitos.map((habito) => `<option value="${habito.id}"${Number(habito.id) === habitoId ? " selected" : ""}>${U.escapar(habito.nome)}</option>`).join("")}</select></label>
            </div>
            <div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">Salvar meta</button></div>
        </form>`;
    }

    window.AgendaModules.metas = { renderizar, formulario, progresso, ordenar };
}());
