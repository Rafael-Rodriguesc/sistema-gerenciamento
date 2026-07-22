# AgendaFlow

O **AgendaFlow** é um organizador pessoal de rotina e produtividade. Ele reúne tarefas, hábitos, compromissos, metas e notas em uma única aplicação leve que funciona diretamente no navegador.

> Os seus dados são pessoais e ficam no IndexedDB do navegador. O AgendaFlow não usa API, servidor, conta ou banco de dados externo.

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

## 🛠️ Tecnologias

- HTML5
- CSS3 responsivo, sem bibliotecas externas
- JavaScript puro (ES6+)
- IndexedDB
- Web App Manifest e Service Worker
- GitHub Actions para validação de sintaxe
- Vercel para hospedagem estática

Não há Java, MySQL, Docker, API REST, `fetch` para backend, variáveis de ambiente nem credenciais neste projeto.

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

## Arquitetura

A aplicação é uma SPA estática com rotas por hash (`#meu-dia`, `#tarefas`, etc.). Essa escolha mantém uma única estrutura HTML e evita páginas e scripts duplicados, sem exigir configuração especial de rotas no Vercel.

```text
Navegador
├── Interface HTML + CSS + JavaScript
├── IndexedDB (dados pessoais locais)
└── Service Worker (arquivos essenciais offline)
```

## Estrutura de pastas

```text
.
├── .github/workflows/ci.yml                         # validação automática
├── README.md
├── index.html                                       # aplicação e navegação
├── 404.html                                         # página para rota inexistente
├── favicon.svg
├── manifest.webmanifest                             # metadados PWA
├── service-worker.js                                # cache offline
├── robots.txt
└── assets/
    ├── css/
    │   ├── base.css                                 # tokens, tipografia e acessibilidade
    │   ├── layout.css                               # barra, menu e layout responsivo
    │   ├── components.css                           # botões, modais, formulários e toasts
    │   └── pages.css                                # telas dos módulos pessoais
    └── js/
        ├── core/
        │   ├── db.js                                # acesso reutilizável ao IndexedDB
        │   ├── storage.js                            # backup e importação
        │   ├── ui.js                                # modal, toast e erros de formulário
        │   └── utils.js
        ├── modules/
        │   ├── dashboard.js
        │   ├── tarefas.js
        │   ├── rotinas.js
        │   ├── compromissos.js
        │   ├── calendario.js
        │   ├── metas.js
        │   ├── notas.js
        │   └── perfil.js
        └── app.js                                   # rotas e fluxos da aplicação
```

## 🚀 Executar localmente

Não é preciso instalar dependências, banco de dados ou configurar credenciais.

### Com Live Server no VS Code

1. Abra este repositório no VS Code.
2. Clique em `index.html` com o botão direito e selecione **Open with Live Server**.
3. Se necessário, configure a extensão para usar a porta `5500`.
4. Abra a URL exibida, normalmente `http://localhost:5500`.

Também é possível servir a raiz deste repositório com qualquer servidor HTTP estático. Evite abrir o arquivo diretamente com `file://`: o Service Worker requer uma origem HTTP(S), embora a interface possa carregar.

## Backup e arquivos CSV

### Backup JSON

- Clique em **Exportar backup** no topo para baixar todos os dados em um único arquivo JSON.
- No menu lateral, use **Importar backup** para restaurar um arquivo exportado pelo AgendaFlow.
- A importação é validada e substitui os dados atuais somente após confirmação.

### Exportação CSV

- Em **Minhas Tarefas**, use **Exportar CSV** para baixar a lista filtrável de tarefas completa.
- Em **Meus Compromissos**, use **Exportar CSV** para baixar a agenda.
- Os arquivos podem ser abertos no Excel, LibreOffice Calc ou Google Sheets.

## PWA e funcionamento offline

O `service-worker.js` guarda no cache os HTML, CSS e JavaScript essenciais após a primeira abertura bem-sucedida. Assim, a aplicação pode abrir offline posteriormente e os registros persistem no IndexedDB local.

O modo offline não é uma sincronização em nuvem: novos dados só existem naquele navegador até que você exporte um backup.

## Publicar no Vercel

O projeto está preparado para hospedagem estática e não exige `vercel.json`.

1. Importe o repositório no painel do Vercel.
2. Em **Root Directory**, mantenha o diretório raiz do repositório (deixe o campo no padrão). Os arquivos estáticos estão na raiz.

   ```text
   .
   ```

3. Escolha o preset **Other**.
4. Não defina comando de build, diretório de saída ou variável de ambiente.
5. Faça o deploy.

Depois de receber um domínio público, caso queira criar um `sitemap.xml`, preencha-o com a URL real do deploy. Ele não é incluído agora para não publicar um endereço fictício.

## Qualidade e validação

O workflow em [`.github/workflows/ci.yml`](.github/workflows/ci.yml) executa `node --check` em todos os JavaScripts e confirma a presença dos arquivos estáticos essenciais a cada push e pull request.

## Limitações reais

- Os dados não são compartilhados automaticamente entre dispositivos.
- Limpar os dados do site ou do navegador pode apagar os registros locais.
- O cache offline passa a funcionar depois de uma primeira visita com conexão.
- Não há autenticação, colaboração, integração de calendário, lembretes do sistema ou sincronização em nuvem nesta versão.

## Licença e uso

Projeto para estudo e portfólio. Use dados fictícios em capturas de tela e demonstrações públicas, e mantenha claro para outras pessoas que os dados são armazenados localmente no navegador.
