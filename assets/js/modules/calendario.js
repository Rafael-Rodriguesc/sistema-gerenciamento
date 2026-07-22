(function () {
    "use strict";

    const U = window.AgendaUtils;
    const M = window.AgendaModules;
    const MESES = ["Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho", "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"];
    const DIAS = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sáb"];

    function chaveMes(data) { return `${data.getFullYear()}-${String(data.getMonth() + 1).padStart(2, "0")}`; }

    function mudarMes(chave, quantidade) {
        const [ano, mes] = chave.split("-").map(Number);
        const data = new Date(ano, mes - 1 + quantidade, 1);
        return chaveMes(data);
    }

    function renderizar(compromissos, mesAtual) {
        const [ano, mes] = mesAtual.split("-").map(Number);
        const inicio = new Date(ano, mes - 1, 1);
        const fim = new Date(ano, mes, 0);
        const diasVazios = inicio.getDay();
        const itensPorDia = compromissos.reduce((resultado, item) => {
            if (item.data?.startsWith(mesAtual) && item.status !== "Cancelado") (resultado[item.data] ||= []).push(item);
            return resultado;
        }, {});
        const celulas = [];
        for (let indice = 0; indice < diasVazios; indice += 1) celulas.push('<div class="calendar-day is-outside" aria-hidden="true"></div>');
        for (let dia = 1; dia <= fim.getDate(); dia += 1) {
            const data = `${mesAtual}-${String(dia).padStart(2, "0")}`;
            const itens = (itensPorDia[data] || []).sort((a, b) => String(a.inicio).localeCompare(String(b.inicio)));
            celulas.push(`<button class="calendar-day ${data === U.hoje() ? "is-today" : ""}" type="button" data-action="calendar-day" data-date="${data}" aria-label="${dia} de ${MESES[mes - 1]}, ${itens.length} compromisso${itens.length === 1 ? "" : "s"}"><span>${dia}</span><div>${itens.slice(0, 3).map((item) => `<small title="${U.escapar(item.titulo)}"><b>${U.escapar(item.inicio)}</b> ${U.escapar(item.titulo)}</small>`).join("")}${itens.length > 3 ? `<em>+${itens.length - 3}</em>` : ""}</div></button>`);
        }
        return `${M.dashboard.header("Calendário", "Veja seus compromissos em uma visão mensal e planeje os próximos dias.", "Novo compromisso", "new-appointment")}
            <section class="content-card calendar-card"><div class="calendar-toolbar"><button class="icon-button" type="button" data-action="previous-month" aria-label="Mês anterior">‹</button><div><p class="eyebrow">Agenda pessoal</p><h2>${MESES[mes - 1]} de ${ano}</h2></div><button class="icon-button" type="button" data-action="next-month" aria-label="Próximo mês">›</button></div><div class="calendar-weekdays">${DIAS.map((dia) => `<span>${dia}</span>`).join("")}</div><div class="calendar-grid">${celulas.join("")}</div></section>`;
    }

    window.AgendaModules.calendario = { renderizar, mudarMes, chaveMes };
}());
