(function () {
    const configuracao = window.BIOCLIN_CONFIG || {};
    const API_BASE_URL = (configuracao.apiUrl || window.BIOCLIN_API_URL || "").replace(/\/+$/, "");

    if (!API_BASE_URL) {
        throw new Error("Configure a URL da API em FrontEnd/JavaScript/config.js.");
    }

    async function requisitar(caminho, opcoes) {
        try {
            const resposta = await fetch(API_BASE_URL + caminho, opcoes);
            const contentType = resposta.headers.get("content-type") || "";
            const corpo = contentType.includes("application/json")
                ? await resposta.json()
                : null;

            if (!resposta.ok) {
                const erro = new Error((corpo && corpo.message) || "A API não conseguiu concluir a solicitação.");
                erro.status = resposta.status;
                erro.corpo = corpo;
                throw erro;
            }

            return corpo;
        } catch (erro) {
            if (erro instanceof TypeError) {
                throw new Error("Servidor indisponível. Verifique se a API configurada está em execução.");
            }
            throw erro;
        }
    }

    function json(metodo, caminho, dados) {
        return requisitar(caminho, {
            method: metodo,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(dados)
        });
    }

    window.BioClinApi = {
        listar: caminho => requisitar("/" + caminho, { method: "GET" }),
        buscar: (caminho, id) => requisitar("/" + caminho + "/" + id, { method: "GET" }),
        criar: (caminho, dados) => json("POST", "/" + caminho, dados),
        atualizar: (caminho, id, dados) => json("PUT", "/" + caminho + "/" + id, dados),
        excluir: caminho => requisitar(caminho, { method: "DELETE" })
    };
}());
