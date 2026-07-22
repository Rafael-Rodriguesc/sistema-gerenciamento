(function () {
    "use strict";

    const db = window.AgendaDB;
    const APP_NAME = "AgendaFlow Personal";
    const SCHEMA_VERSION = 2;

    async function carregarTudo() {
        const dados = {};
        await Promise.all(db.stores.map(async (store) => { dados[store] = await db.listar(store); }));
        return dados;
    }

    async function exportarBackup() {
        return {
            app: APP_NAME,
            schemaVersion: SCHEMA_VERSION,
            exportedAt: new Date().toISOString(),
            data: await carregarTudo()
        };
    }

    function validarBackup(backup) {
        if (!backup || backup.app !== APP_NAME || ![1, SCHEMA_VERSION].includes(backup.schemaVersion) || !backup.data) {
            throw new Error("O arquivo não é um backup válido do AgendaFlow.");
        }
        if (backup.schemaVersion === 1) {
            backup = { ...backup, data: { ...backup.data, metas: [], perfil: [] } };
        }
        const dados = {};
        db.stores.forEach((store) => {
            if (!Array.isArray(backup.data[store])) throw new Error(`O backup não possui a coleção ${store}.`);
            dados[store] = backup.data[store].map((item) => ({ ...item }));
        });

        const idsTarefas = new Set(dados.tarefas.map((item) => Number(item.id)));
        const idsHabitos = new Set(dados.habitos.map((item) => Number(item.id)));
        dados.historicoHabitos.forEach((item) => {
            if (!idsHabitos.has(Number(item.habitoId)) || !item.data) throw new Error("O backup possui um histórico de hábito inválido.");
        });
        dados.sessoesFoco.forEach((item) => {
            if (item.tarefaId != null && !idsTarefas.has(Number(item.tarefaId))) throw new Error("O backup possui uma sessão legada ligada a uma tarefa inexistente.");
        });
        return dados;
    }

    async function importarBackup(backup) {
        await db.substituirTudo(validarBackup(backup));
    }

    window.AgendaStorage = { carregarTudo, exportarBackup, importarBackup, validarBackup, appName: APP_NAME, schemaVersion: SCHEMA_VERSION };
}());
