(function () {
    "use strict";

    const U = window.AgendaUtils;
    const M = window.AgendaModules;
    const categoriasPadrao = ["Trabalho", "Estudo", "Pessoal", "Saúde"];

    function ordenar(tarefas) {
        return [...tarefas].sort((a, b) => {
            const atrasoA = a.status !== "Concluída" && U.dataPassada(a.dataLimite) ? 0 : 1;
            const atrasoB = b.status !== "Concluída" && U.dataPassada(b.dataLimite) ? 0 : 1;
            if (atrasoA !== atrasoB) return atrasoA - atrasoB;
            const prioridade = U.prioridadeOrdem(a.prioridade) - U.prioridadeOrdem(b.prioridade);
            if (prioridade) return prioridade;
            return String(a.dataLimite || "9999-12-31").localeCompare(String(b.dataLimite || "9999-12-31")) || String(b.criadaEm || "").localeCompare(String(a.criadaEm || ""));
        });
    }

    function linha(tarefa) {
        const atrasada = tarefa.status !== "Concluída" && U.dataPassada(tarefa.dataLimite);
        const busca = U.escapar(`${tarefa.titulo} ${tarefa.descricao || ""} ${tarefa.categoria || ""}`.toLocaleLowerCase("pt-BR"));
        return `<article class="task-row ${atrasada ? "is-overdue" : ""}" data-task-row data-search="${busca}" data-status="${U.escapar(tarefa.status)}" data-category="${U.escapar(tarefa.categoria)}" data-priority="${U.escapar(tarefa.prioridade)}" data-date="${U.escapar(tarefa.dataLimite || "")}">
            <button class="check-button ${tarefa.status === "Concluída" ? "is-done" : ""}" type="button" data-action="toggle-task" data-id="${tarefa.id}" aria-label="${tarefa.status === "Concluída" ? "Reabrir" : "Concluir"} ${U.escapar(tarefa.titulo)}">${tarefa.status === "Concluída" ? "✓" : ""}</button>
            <div class="task-main"><div class="task-title-line"><strong>${U.escapar(tarefa.titulo)}</strong><span class="status ${U.classeStatus(tarefa.status)}">${U.escapar(tarefa.status)}</span></div>${tarefa.descricao ? `<p>${U.escapar(tarefa.descricao)}</p>` : ""}<div class="meta-line"><span class="tag tag-${String(tarefa.prioridade).toLowerCase()}">${U.escapar(tarefa.prioridade)}</span><span>${U.escapar(tarefa.categoria)}</span>${tarefa.dataLimite ? `<span class="${atrasada ? "overdue-text" : ""}">${atrasada ? "Atrasada · " : ""}${U.formatarData(tarefa.dataLimite)}${tarefa.horario ? ` às ${U.escapar(tarefa.horario)}` : ""}</span>` : ""}</div></div>
            <div class="row-actions"><button class="table-button" type="button" data-action="edit-task" data-id="${tarefa.id}" aria-label="Editar ${U.escapar(tarefa.titulo)}">Editar</button><button class="table-button danger" type="button" data-action="delete-task" data-id="${tarefa.id}" aria-label="Excluir ${U.escapar(tarefa.titulo)}">Excluir</button></div>
        </article>`;
    }

    function renderizar(tarefas) {
        const categorias = [...new Set(tarefas.map((tarefa) => tarefa.categoria).filter(Boolean))].sort((a, b) => a.localeCompare(b, "pt-BR"));
        const lista = ordenar(tarefas);
        return `${M.dashboard.header("Minhas Tarefas", "Transforme o que importa em pequenos próximos passos.", "Nova tarefa", "new-task")}
            <section class="content-card"><div class="toolbar task-toolbar"><label class="search-field"><span aria-hidden="true">⌕</span><span class="sr-only">Buscar tarefas</span><input id="task-search" type="search" placeholder="Buscar por título..."></label><select id="task-status" aria-label="Filtrar por status"><option value="">Todos os status</option><option>Pendente</option><option>Em andamento</option><option>Concluída</option></select><select id="task-category" aria-label="Filtrar por categoria"><option value="">Todas as categorias</option>${categorias.map((categoria) => `<option>${U.escapar(categoria)}</option>`).join("")}</select><select id="task-priority" aria-label="Filtrar por prioridade"><option value="">Todas as prioridades</option><option>Alta</option><option>Média</option><option>Baixa</option></select><select id="task-date" aria-label="Filtrar por data"><option value="">Todas as datas</option><option value="today">Hoje</option><option value="overdue">Atrasadas</option><option value="week">Próximos 7 dias</option></select><button class="button button-quiet" type="button" data-action="export-tasks-csv">Exportar CSV</button></div>
                ${lista.length ? `<div class="task-list" id="task-list">${lista.map(linha).join("")}</div><p class="filter-count" id="task-filter-count">${lista.length} ${lista.length === 1 ? "tarefa" : "tarefas"}</p>` : M.dashboard.empty("Nenhuma tarefa por aqui", "Crie uma tarefa simples para começar a planejar o seu dia.", "Criar tarefa", "new-task")}
            </section>`;
    }

    function select(nome, rotulo, opcoes, selecionado) {
        return `<label class="field"><span>${rotulo} <b>*</b></span><select name="${nome}" required>${opcoes.map((opcao) => `<option${opcao === selecionado ? " selected" : ""}>${U.escapar(opcao)}</option>`).join("")}</select></label>`;
    }

    function formulario(tarefa) {
        const categoriaExistente = tarefa.categoria || "Trabalho";
        const personalizada = !categoriasPadrao.includes(categoriaExistente);
        return `<form class="entity-form" id="task-form" novalidate><div class="form-grid"><label class="field field-full"><span>Título <b>*</b></span><input name="titulo" value="${U.escapar(tarefa.titulo)}" placeholder="Ex.: Revisar o plano de estudos" required></label><label class="field field-full"><span>Descrição</span><textarea name="descricao" rows="3" placeholder="O que precisa ser feito?">${U.escapar(tarefa.descricao)}</textarea></label><label class="field"><span>Categoria <b>*</b></span><select name="categoria" id="task-category-input">${[...categoriasPadrao, "Personalizada"].map((categoria) => `<option value="${categoria}"${(personalizada ? "Personalizada" : categoriaExistente) === categoria ? " selected" : ""}>${categoria}</option>`).join("")}</select></label><label class="field ${personalizada ? "" : "is-hidden"}" id="custom-category-field"><span>Categoria personalizada <b>*</b></span><input name="categoriaPersonalizada" value="${personalizada ? U.escapar(categoriaExistente) : ""}" placeholder="Ex.: Finanças"></label>${select("prioridade", "Prioridade", ["Baixa", "Média", "Alta"], tarefa.prioridade || "Média")}${select("status", "Status", ["Pendente", "Em andamento", "Concluída"], tarefa.status || "Pendente")}<label class="field"><span>Data limite</span><input name="dataLimite" type="date" min="${U.hoje()}" value="${U.escapar(tarefa.dataLimite)}"></label><label class="field"><span>Horário</span><input name="horario" type="time" value="${U.escapar(tarefa.horario)}"></label><label class="field field-full"><span>Observações</span><textarea name="observacoes" rows="3">${U.escapar(tarefa.observacoes)}</textarea></label></div><div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">${tarefa.id ? "Salvar alterações" : "Criar tarefa"}</button></div></form>`;
    }

    window.AgendaModules.tarefas = { renderizar, formulario, ordenar, categoriasPadrao };
}());
