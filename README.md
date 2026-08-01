# AgendaFlow

O **AgendaFlow** é um organizador pessoal de rotina e produtividade. Ele reúne tarefas, hábitos, compromissos, metas e notas em uma única aplicação leve que funciona diretamente no navegador.


## ✨ Funcionalidades

- **Meu Dia**: saudação, data atual, resumo de tarefas, prioridades, próximos compromissos, rotinas, produtividade semanal e sugestões determinísticas baseadas nos dados locais.
- **Minhas Tarefas**: criação, edição, exclusão, conclusão, busca e filtros por status, categoria, prioridade e data. Tarefas atrasadas e prioritárias recebem destaque.
- **Minhas Rotinas**: hábitos diários, semanais ou personalizados, com pausa, reativação, histórico, progresso do dia e sequência de dias concluídos.
- **Meus Compromissos**: agenda pessoal com criação, edição, conclusão, cancelamento, filtros e bloqueio de horários sobrepostos.
- **Calendário e metas**: visão mensal dos compromissos, criação rápida por dia e metas pessoais com prazo, progresso e vínculo opcional a tarefas ou rotinas.
- **Perfil local**: nome, avatar por iniciais, tema, horário de trabalho e preferência de visualização armazenados no IndexedDB.
- **Minhas Notas**: notas com categorias, cores, busca, edição, exclusão e fixação no painel inicial.
- **Seus dados**: backup completo em JSON, importação validada e exportação CSV de tarefas e compromissos.
- **Experiência**: modo claro/escuro, interface responsiva, modais acessíveis, confirmação antes de exclusões, toasts e PWA para uso offline após a primeira visita.

---

## 🚀 Demonstração

🔗 **Acesse o AgendaFlow:**  
https://sistema-gerenciamento-mu.vercel.app/

## 🛠️ Tecnologias

- HTML5
- CSS3 responsivo, sem bibliotecas externas
- JavaScript puro (ES6+)
- IndexedDB
- Web App Manifest e Service Worker
- GitHub Actions para validação de sintaxe
- Vercel para hospedagem estática

## Como os dados são armazenados

O AgendaFlow usa o **IndexedDB**, um banco de dados embutido no navegador. As coleções locais são:

- `tarefas`
- `habitos`
- `historicoHabitos`
- `compromissos`
- `notas`
- `sessoesFoco` (coleção legada preservada para compatibilidade com backups anteriores)
- `metas`
- `perfil`

Os registros continuam disponíveis depois de atualizar ou fechar a página, desde que ela seja aberta no mesmo navegador e no mesmo dispositivo. Eles não são sincronizados automaticamente entre dispositivos, perfis ou navegadores. Exporte um backup JSON antes de limpar os dados do navegador ou trocar de dispositivo.
