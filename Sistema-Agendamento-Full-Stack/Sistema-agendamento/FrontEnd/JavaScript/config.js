(function () {
    const configuracaoAtual = window.BIOCLIN_CONFIG || {};
    const configuracaoRuntime = window.BIOCLIN_RUNTIME_CONFIG || {};
    const urlPadrao = "http://localhost:8080/api";

    window.BIOCLIN_CONFIG = Object.assign({}, configuracaoAtual, {
        apiUrl: window.BIOCLIN_API_URL || configuracaoRuntime.apiUrl || configuracaoAtual.apiUrl || urlPadrao
    });
}());
