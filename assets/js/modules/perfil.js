(function () {
    "use strict";

    const U = window.AgendaUtils;
    const M = window.AgendaModules;

    function iniciais(nome) {
        return String(nome || "Seu perfil").trim().split(/\s+/).slice(0, 2).map((parte) => parte[0]).join("").toUpperCase() || "AF";
    }

    function padrao(perfil) {
        return { nome: "Seu perfil", tema: "dark", inicioTrabalho: "09:00", fimTrabalho: "18:00", visualizacaoCompacta: false, sidebarRecolhida: false, ...perfil };
    }

    function renderizar(perfil) {
        const dados = padrao(perfil);
        return `${M.dashboard.header("Perfil e configurações", "Preferências pessoais armazenadas apenas neste navegador.")}
            <section class="profile-hero content-card"><span class="profile-avatar profile-avatar-large" aria-hidden="true">${U.escapar(iniciais(dados.nome))}</span><div><p class="eyebrow">Espaço pessoal</p><h2>${U.escapar(dados.nome)}</h2><p>Sem conta, login ou envio de dados. Você pode ajustar estas preferências quando quiser.</p></div><button class="button button-primary" type="button" data-action="edit-profile">Editar perfil</button></section>
            <section class="settings-grid"><article class="content-card"><p class="eyebrow">Ritmo de trabalho</p><h2>${U.escapar(dados.inicioTrabalho)} — ${U.escapar(dados.fimTrabalho)}</h2><p>Janela de horário usada como referência para a sua organização.</p></article><article class="content-card"><p class="eyebrow">Visualização</p><h2>${dados.visualizacaoCompacta ? "Compacta" : "Confortável"}</h2><p>Tema ${dados.tema === "dark" ? "escuro" : "claro"} selecionado localmente.</p></article></section>`;
    }

    function formulario(perfil) {
        const dados = padrao(perfil);
        return `<form class="entity-form" id="profile-form" novalidate><div class="form-grid">
            <label class="field field-full"><span>Como você quer ser chamado(a)? <b aria-hidden="true">*</b></span><input name="nome" maxlength="80" required value="${U.escapar(dados.nome === "Seu perfil" ? "" : dados.nome)}" placeholder="Seu nome"></label>
            <label class="field"><span>Tema</span><select name="tema"><option value="light"${dados.tema === "light" ? " selected" : ""}>Claro</option><option value="dark"${dados.tema === "dark" ? " selected" : ""}>Escuro</option></select></label>
            <label class="field"><span>Início do horário de trabalho</span><input name="inicioTrabalho" type="time" value="${U.escapar(dados.inicioTrabalho)}"></label>
            <label class="field"><span>Fim do horário de trabalho</span><input name="fimTrabalho" type="time" value="${U.escapar(dados.fimTrabalho)}"></label>
            <label class="checkbox-field field-full"><input name="visualizacaoCompacta" type="checkbox"${dados.visualizacaoCompacta ? " checked" : ""}><span>Usar uma visualização mais compacta</span></label>
        </div><div class="form-actions"><button class="button button-quiet" type="button" data-modal-close>Cancelar</button><button class="button button-primary" type="submit">Salvar preferências</button></div></form>`;
    }

    window.AgendaModules.perfil = { renderizar, formulario, iniciais, padrao };
}());
