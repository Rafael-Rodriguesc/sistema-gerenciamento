(function () {
    "use strict";

    const U = window.AgendaUtils;
    const M = window.AgendaModules;

    function ordenar(notas) {
        return [...notas].sort((a, b) => Number(Boolean(b.fixada)) - Number(Boolean(a.fixada)) || String(b.atualizadaEm || b.criadaEm || "").localeCompare(String(a.atualizadaEm || a.criadaEm || "")));
    }

    function renderizar(notas) {
        const lista = ordenar(notas);
        return `${M.dashboard.header("Minhas Notas", "Registre ideias, lembretes e o que não quer deixar escapar.", "Nova nota", "new-note")}
            <section class="content-card"><div class="toolbar"><label class="search-field"><span aria-hidden="true">⌕</span><span class="sr-only">Buscar notas</span><input id="note-search" type="search" placeholder="Buscar por título ou conteúdo..."></label><span class="record-count">${lista.length} ${lista.length === 1 ? "nota" : "notas"}</span></div>${lista.length ? `<div class="note-grid" id="note-grid">${lista.map((nota) => `<article class="note-card note-${U.escapar(nota.cor || "azul")}" data-note-card data-search="${U.escapar(`${nota.titulo} ${nota.conteudo} ${nota.categoria || ""}`.toLocaleLowerCase("pt-BR"))}"><div class="note-card-header"><span>${nota.fixada ? "📌 Fixada" : U.escapar(nota.categoria || "Sem categoria")}</span><button class="pin-button ${nota.fixada ? "is-pinned" : ""}" type="button" data-action="toggle-note-pin" data-id="${nota.id}" aria-label="${nota.fixada ? "Desafixar" : "Fixar"} ${U.escapar(nota.titulo)}">⌁</button></div><h2>${U.escapar(nota.titulo)}</h2><p>${U.escapar(nota.conteudo)}</p><footer><small>Atualizada ${U.formatarData(String(nota.atualizadaEm || nota.criadaEm || "").slice(0, 10))}</small><div class="row-actions"><button class="table-button" type="button" data-action="edit-note" data-id="${nota.id}">Editar</button><button class="table-button danger" type="button" data-action="delete-note" data-id="${nota.id}">Excluir</button></div></footer></article>`).join("")}</div>` : M.dashboard.empty("Nenhuma nota ainda", "Uma nota rápida pode liberar espaço na sua cabeça.", "Criar nota", "new-note")}</section>`;
    }

    function formulario(nota) {
        const cores = ["azul", "verde", "amarelo", "rosa", "roxo"];
        return `<form class="entity-form" id="note-form" novalidate><div class="form-grid"><label class="field field-full"><span>Título <b>*</b></span><input name="titulo" value="${U.escapar(nota.titulo)}" placeholder="Ex.: Ideias para o fim de semana" required></label><label class="field field-full"><span>Conteúdo <b>*</b></span><textarea name="conteudo" rows="7" required placeholder="Escreva o que deseja guardar...">${U.escapar(nota.conteudo)}</textarea></label><label class="field"><span>Categoria</span><input name="categoria" value="${U.escapar(nota.categoria)}" placeholder="Ex.: Ideias"></label><label class="field"><span>Cor</span><select name="cor">${cores.map((cor) => `<option value="${cor}"${(nota.cor || "azul") === cor ? " selected" : ""}>${cor[0].toUpperCase()}${cor.slice(1)}</option>`).join("")}</select></label><label class="checkbox-field field-full"><input type="checkbox" name="fixada"${nota.fixada ? " checked" : ""}>Fixar no Meu Dia</label></div><div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">${nota.id ? "Salvar alterações" : "Criar nota"}</button></div></form>`;
    }

    window.AgendaModules.notas = { renderizar, formulario, ordenar };
}());
