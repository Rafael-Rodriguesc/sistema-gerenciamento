(function () {
    "use strict";

    const PRIORIDADES = { "Alta": 0, "Média": 1, "Baixa": 2 };

    function dataLocal(data) {
        const valor = data ? new Date(data) : new Date();
        const ano = valor.getFullYear();
        const mes = String(valor.getMonth() + 1).padStart(2, "0");
        const dia = String(valor.getDate()).padStart(2, "0");
        return `${ano}-${mes}-${dia}`;
    }

    function somarDias(data, quantidade) {
        const valor = new Date(`${data}T12:00:00`);
        valor.setDate(valor.getDate() + quantidade);
        return dataLocal(valor);
    }

    function formatarData(data) {
        if (!data) return "—";
        return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(`${data}T12:00:00Z`));
    }

    function formatarDataLonga(data) {
        return new Intl.DateTimeFormat("pt-BR", { weekday: "long", day: "numeric", month: "long" })
            .format(new Date(`${data}T12:00:00`));
    }

    function escapar(valor) {
        return String(valor == null ? "" : valor).replace(/[&<>"']/g, (caractere) => ({
            "&": "&amp;", "<": "&lt;", ">": "&gt;", "\"": "&quot;", "'": "&#039;"
        }[caractere]));
    }

    function horarioParaMinutos(horario) {
        if (!/^\d{2}:\d{2}$/.test(String(horario || ""))) return null;
        const [hora, minuto] = horario.split(":").map(Number);
        return hora * 60 + minuto;
    }

    function formatarTempo(totalSegundos) {
        const minutos = Math.floor(totalSegundos / 60);
        const segundos = totalSegundos % 60;
        return `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
    }

    function dataPassada(data) {
        return Boolean(data) && data < dataLocal();
    }

    function classeStatus(status) {
        return `status-${String(status || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/\s+/g, "-")}`;
    }

    function saudacao() {
        const hora = new Date().getHours();
        if (hora < 12) return "Bom dia";
        if (hora < 18) return "Boa tarde";
        return "Boa noite";
    }

    function baixarArquivo(nome, tipo, conteudo) {
        const blob = new Blob([conteudo], { type: tipo });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = nome;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 500);
    }

    function escaparCsv(valor) {
        return `"${String(valor == null ? "" : valor).replace(/"/g, '""')}"`;
    }

    function paraCsv(cabecalho, linhas) {
        return `\ufeff${[cabecalho, ...linhas].map((linha) => linha.map(escaparCsv).join(";")).join("\n")}`;
    }

    function prioridadeOrdem(prioridade) {
        return PRIORIDADES[prioridade] == null ? 3 : PRIORIDADES[prioridade];
    }

    window.AgendaUtils = {
        hoje: dataLocal,
        somarDias,
        formatarData,
        formatarDataLonga,
        escapar,
        horarioParaMinutos,
        formatarTempo,
        dataPassada,
        classeStatus,
        saudacao,
        baixarArquivo,
        paraCsv,
        prioridadeOrdem
    };
}());
