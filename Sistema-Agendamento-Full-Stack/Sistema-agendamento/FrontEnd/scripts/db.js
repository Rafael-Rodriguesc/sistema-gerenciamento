(function () {
    "use strict";

    const DB_NAME = "AgendaFlowDB";
    const DB_VERSION = 1;
    const STORES = ["clientes", "profissionais", "servicos", "agendamentos"];
    let databasePromise;

    function abrir() {
        if (databasePromise) {
            return databasePromise;
        }

        databasePromise = new Promise((resolve, reject) => {
            const request = window.indexedDB.open(DB_NAME, DB_VERSION);

            request.onupgradeneeded = (event) => {
                const db = event.target.result;
                STORES.forEach((storeName) => {
                    if (!db.objectStoreNames.contains(storeName)) {
                        const store = db.createObjectStore(storeName, { keyPath: "id", autoIncrement: true });
                        if (storeName === "agendamentos") {
                            store.createIndex("porData", "data", { unique: false });
                            store.createIndex("porProfissional", "profissionalId", { unique: false });
                        }
                    }
                });
            };

            request.onsuccess = () => resolve(request.result);
            request.onerror = () => reject(request.error || new Error("Não foi possível abrir o banco local."));
            request.onblocked = () => reject(new Error("Feche outras abas do AgendaFlow para atualizar os dados locais."));
        });

        return databasePromise;
    }

    function validarStore(storeName) {
        if (!STORES.includes(storeName)) {
            throw new Error("Coleção de dados inválida.");
        }
    }

    async function executar(storeName, mode, operacao) {
        validarStore(storeName);
        const db = await abrir();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction(storeName, mode);
            const store = transaction.objectStore(storeName);
            let resultado;

            try {
                const request = operacao(store);
                if (request) {
                    request.onsuccess = () => {
                        resultado = request.result;
                    };
                    request.onerror = () => reject(request.error || new Error("Não foi possível atualizar os dados locais."));
                }
            } catch (error) {
                transaction.abort();
                reject(error);
                return;
            }

            transaction.oncomplete = () => resolve(resultado);
            transaction.onerror = () => reject(transaction.error || new Error("A operação local não foi concluída."));
            transaction.onabort = () => reject(transaction.error || new Error("A operação local foi interrompida."));
        });
    }

    function criar(storeName, data) {
        return executar(storeName, "readwrite", (store) => store.add({ ...data }));
    }

    function listar(storeName) {
        return executar(storeName, "readonly", (store) => store.getAll()).then((items) => items || []);
    }

    function buscar(storeName, id) {
        return executar(storeName, "readonly", (store) => store.get(Number(id)));
    }

    function atualizar(storeName, id, data) {
        return executar(storeName, "readwrite", (store) => store.put({ ...data, id: Number(id) }));
    }

    function excluir(storeName, id) {
        return executar(storeName, "readwrite", (store) => store.delete(Number(id)));
    }

    async function exportarTudo() {
        const dados = {};
        for (const storeName of STORES) {
            dados[storeName] = await listar(storeName);
        }

        return {
            app: "AgendaFlow",
            schemaVersion: DB_VERSION,
            exportedAt: new Date().toISOString(),
            data: dados
        };
    }

    function validarBackup(backup) {
        if (!backup || typeof backup !== "object" || backup.app !== "AgendaFlow" || backup.schemaVersion !== DB_VERSION || !backup.data || typeof backup.data !== "object") {
            throw new Error("O arquivo não contém um backup válido do AgendaFlow.");
        }

        const dados = {};
        STORES.forEach((storeName) => {
            const registros = backup.data[storeName];
            if (!Array.isArray(registros)) {
                throw new Error("O backup não possui a coleção de " + storeName + ".");
            }
            dados[storeName] = registros.map((registro) => ({ ...registro }));
        });

        const ids = {};
        ["clientes", "profissionais", "servicos"].forEach((storeName) => {
            ids[storeName] = new Set(dados[storeName].map((registro) => Number(registro.id)).filter(Number.isInteger));
        });

        dados.agendamentos.forEach((agendamento) => {
            if (!ids.clientes.has(Number(agendamento.clienteId))
                || !ids.profissionais.has(Number(agendamento.profissionalId))
                || !ids.servicos.has(Number(agendamento.servicoId))) {
                throw new Error("O backup possui um agendamento com referências inválidas.");
            }
        });

        return dados;
    }

    async function importarTudo(backup) {
        const dados = validarBackup(backup);
        const db = await abrir();

        return new Promise((resolve, reject) => {
            const transaction = db.transaction(STORES, "readwrite");
            STORES.forEach((storeName) => {
                const store = transaction.objectStore(storeName);
                store.clear();
                dados[storeName].forEach((registro) => store.put(registro));
            });
            transaction.oncomplete = () => resolve();
            transaction.onerror = () => reject(transaction.error || new Error("Não foi possível importar o backup."));
            transaction.onabort = () => reject(transaction.error || new Error("A importação foi interrompida."));
        });
    }

    async function totalRegistros() {
        const totais = {};
        for (const storeName of STORES) {
            totais[storeName] = (await listar(storeName)).length;
        }
        return totais;
    }

    window.AgendaFlowDB = {
        abrir,
        criar,
        listar,
        buscar,
        atualizar,
        excluir,
        exportarTudo,
        importarTudo,
        totalRegistros,
        stores: [...STORES]
    };
}());
