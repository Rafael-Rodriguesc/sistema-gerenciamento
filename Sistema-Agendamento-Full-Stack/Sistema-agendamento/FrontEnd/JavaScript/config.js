(function () {
    const configuracaoAtual = window.BIOCLIN_CONFIG || {};
    const urlPadrao = "http://localhost:8080/api";

    window.BIOCLIN_CONFIG = Object.assign({}, configuracaoAtual, {
        apiUrl: window.BIOCLIN_API_URL || configuracaoAtual.apiUrl || urlPadrao
    });
}());
