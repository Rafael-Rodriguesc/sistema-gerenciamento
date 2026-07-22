(function () {
    "use strict";

    const DB_NAME = "AgendaFlowPersonalDB";
    const DB_VERSION = 2;
    const STORES = ["tarefas", "habitos", "historicoHabitos", "compromissos", "notas", "sessoesFoco", "metas", "perfil"];
    let promessaBanco;

    function criarStore(db, nome, indices) {
        if (db.objectStoreNames.contains(nome)) return;
        const store = db.createObjectStore(nome, { keyPath: "id", autoIncrement: true });
        indices.forEach(([indice, chave, opcoes]) => store.createIndex(indice, chave, opcoes || { unique: false }));
    }

    function abrir() {
        if (promessaBanco) return promessaBanco;

        promessaBanco = new Promise((resolve, reject) => {
            const request = window.indexedDB.open(DB_NAME, DB_VERSION);
            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                criarStore(db, "tarefas", [["porData", "dataLimite"], ["porStatus", "status"]]);
                criarStore(db, "habitos", [["porAtivo", "ativo"]]);
                criarStore(db, "historicoHabitos", [["porHabito", "habitoId"], ["porHabitoData", ["habitoId", "data"], { unique: true }], ["porData", "data"]]);
                criarStore(db, "compromissos", [["porData", "data"], ["porStatus", "status"]]);
                criarStore(db, "notas", [["porFixada", "fixada"], ["porAtualizacao", "atualizadaEm"]]);
                criarStore(db, "sessoesFoco", [["porData", "data"], ["porTarefa", "tarefaId"]]);
                criarStore(db, "metas", [["porPrazo", "prazo"], ["porStatus", "status"], ["porCategoria", "categoria"]]);
                criarStore(db, "perfil", [["porAtualizacao", "atualizadaEm"]]);
            };
            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error || new Error("Não foi possível abrir os seus dados locais."));
            request.onblocked = () => reject(new Error("Feche outras abas do AgendaFlow para concluir a atualização."));
        });
        return promessaBanco;
    }

    function validarStore(nome) {
        if (!STORES.includes(nome)) throw new Error("Coleção de dados inválida.");
    }

    async function executar(nome, modo, operacao) {
        validarStore(nome);
        const db = await abrir();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(nome, modo);
            const store = transaction.objectStore(nome);
            let resultado;
            let requisicao;
            try {
                requisicao = operacao(store);
                if (requisicao) {
                    requisicao.onsuccess = () => { resultado = requisicao.result; };
                    requisicao.onerror = () => reject(requisicao.error || new Error("Não foi possível salvar os dados."));
                }
            } catch (erro) {
                transaction.abort();
                reject(erro);
                return;
            }
            transaction.oncomplete = () => resolve(resultado);
            transaction.onerror = () => reject(transaction.error || new Error("A operação não foi concluída."));
            transaction.onabort = () => reject(transaction.error || new Error("A operação foi interrompida."));
        });
    }

    function criar(nome, dados) { return executar(nome, "readwrite", (store) => store.add({ ...dados })); }
    function listar(nome) { return executar(nome, "readonly", (store) => store.getAll()).then((itens) => itens || []); }
    function buscar(nome, id) { return executar(nome, "readonly", (store) => store.get(Number(id))); }
    function atualizar(nome, id, dados) { return executar(nome, "readwrite", (store) => store.put({ ...dados, id: Number(id) })); }
    function excluir(nome, id) { return executar(nome, "readwrite", (store) => store.delete(Number(id))); }

    async function substituirTudo(dados) {
        const db = await abrir();
        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORES, "readwrite");
            STORES.forEach((nome) => {
                const store = transaction.objectStore(nome);
                store.clear();
                dados[nome].forEach((item) => store.put({ ...item }));
            });
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error || new Error("Não foi possível importar o backup."));
            transaction.onabort = () => reject(transaction.error || new Error("A importação foi interrompida."));
        });
    }

    window.AgendaDB = { abrir, criar, listar, buscar, atualizar, excluir, substituirTudo, stores: [...STORES] };
}());
