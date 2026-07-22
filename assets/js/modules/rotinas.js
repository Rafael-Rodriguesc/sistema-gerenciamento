(function () {
    "use strict";

    const U = window.AgendaUtils;
    const M = window.AgendaModules;
    const dias = [{ valor: "1", nome: "Seg" }, { valor: "2", nome: "Ter" }, { valor: "3", nome: "Qua" }, { valor: "4", nome: "Qui" }, { valor: "5", nome: "Sex" }, { valor: "6", nome: "Sáb" }, { valor: "0", nome: "Dom" }];

    function deveAparecer(habito, data) {
        if (!habito.ativo) return false;
        if (habito.frequencia === "Diária") return true;
        const dia = String(new Date(`${data}T12:00:00`).getDay());
        return (habito.diasSemana || []).includes(dia);
    }

    function sequencia(habitoId, historico) {
        const concluidos = new Set(historico.filter((item) => Number(item.habitoId) === Number(habitoId)).map((item) => item.data));
        let cursor = U.hoje();
        if (!concluidos.has(cursor)) cursor = U.somarDias(cursor, -1);
        let total = 0;
        while (concluidos.has(cursor)) { total += 1; cursor = U.somarDias(cursor, -1); }
        return total;
    }

    function renderizar(habitos, historico) {
        const ativos = habitos.filter((item) => item.ativo).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
        const pausados = habitos.filter((item) => !item.ativo).sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));
        const cartao = (habito) => {
            const concluido = historico.some((item) => Number(item.habitoId) === Number(habito.id) && item.data === U.hoje());
            const diasTexto = habito.frequencia === "Diária" ? "Todos os dias" : (habito.diasSemana || []).map((dia) => dias.find((item) => item.valor === dia)?.nome).filter(Boolean).join(", ") || "Dias personalizados";
            return `<article class="habit-card ${concluido ? "is-done" : ""} ${habito.ativo ? "" : "is-paused"}"><div class="habit-card-top"><button class="check-button ${concluido ? "is-done" : ""}" type="button" data-action="toggle-habit" data-id="${habito.id}" ${habito.ativo ? "" : "disabled"} aria-label="${concluido ? "Desmarcar" : "Concluir"} ${U.escapar(habito.nome)}">${concluido ? "✓" : ""}</button><div><strong>${U.escapar(habito.nome)}</strong><p>${U.escapar(habito.categoria || "Pessoal")}</p></div><span class="streak">⚡ ${sequencia(habito.id, historico)} dia${sequencia(habito.id, historico) === 1 ? "" : "s"}</span></div><div class="habit-details"><span>${U.escapar(habito.frequencia)}</span><span>${U.escapar(diasTexto)}</span>${habito.meta ? `<p>${U.escapar(habito.meta)}</p>` : ""}</div><div class="row-actions"><button class="table-button" type="button" data-action="edit-habit" data-id="${habito.id}">Editar</button><button class="table-button" type="button" data-action="toggle-habit-status" data-id="${habito.id}">${habito.ativo ? "Pausar" : "Reativar"}</button><button class="table-button danger" type="button" data-action="delete-habit" data-id="${habito.id}">Excluir</button></div></article>`;
        };
        return `${M.dashboard.header("Minhas Rotinas", "Cuide do que você quer repetir, um dia de cada vez.", "Nova rotina", "new-habit")}
            <section class="content-card"><div class="section-title"><div><p class="eyebrow">Em andamento</p><h2>Rotinas ativas</h2></div><span class="record-count">${ativos.length} ${ativos.length === 1 ? "hábito" : "hábitos"}</span></div>${ativos.length ? `<div class="habit-grid">${ativos.map(cartao).join("")}</div>` : M.dashboard.empty("Nenhuma rotina ativa", "Comece com um hábito pequeno e possível de repetir.", "Criar rotina", "new-habit")}</section>
            ${pausados.length ? `<section class="content-card paused-section"><div class="section-title"><div><p class="eyebrow">Em pausa</p><h2>Para retomar quando quiser</h2></div></div><div class="habit-grid">${pausados.map(cartao).join("")}</div></section>` : ""}`;
    }

    function formulario(habito) {
        const selecionados = habito.diasSemana || [];
        return `<form class="entity-form" id="habit-form" novalidate><div class="form-grid"><label class="field field-full"><span>Nome <b>*</b></span><input name="nome" value="${U.escapar(habito.nome)}" placeholder="Ex.: Caminhar pela manhã" required></label><label class="field"><span>Categoria</span><input name="categoria" value="${U.escapar(habito.categoria)}" placeholder="Ex.: Saúde"></label><label class="field"><span>Frequência <b>*</b></span><select name="frequencia" id="habit-frequency"><option${(habito.frequencia || "Diária") === "Diária" ? " selected" : ""}>Diária</option><option${habito.frequencia === "Semanal" ? " selected" : ""}>Semanal</option><option${habito.frequencia === "Personalizada" ? " selected" : ""}>Personalizada</option></select></label><fieldset class="field field-full weekday-field ${habito.frequencia === "Diária" ? "is-hidden" : ""}" id="habit-days"><legend>Dias da semana</legend><div class="weekday-options">${dias.map((dia) => `<label><input type="checkbox" name="diasSemana" value="${dia.valor}"${selecionados.includes(dia.valor) ? " checked" : ""}>${dia.nome}</label>`).join("")}</div></fieldset><label class="field field-full"><span>Meta ou observação</span><textarea name="meta" rows="3" placeholder="Ex.: 20 minutos sem celular">${U.escapar(habito.meta)}</textarea></label><label class="checkbox-field"><input type="checkbox" name="ativo"${habito.ativo !== false ? " checked" : ""}>Rotina ativa</label></div><div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">${habito.id ? "Salvar alterações" : "Criar rotina"}</button></div></form>`;
    }

    window.AgendaModules.rotinas = { renderizar, formulario, deveAparecer, sequencia };
}());
