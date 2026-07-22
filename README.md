# ✦ AgendaFlow

O **AgendaFlow** é uma aplicação estática de gerenciamento de agenda para profissionais autônomos e pequenos negócios. Ele organiza clientes, profissionais, serviços e compromissos diretamente no navegador, sem cadastro, API, servidor ou banco de dados externo.

> Seus dados permanecem no dispositivo em que você está usando o AgendaFlow.

## O que você encontra aqui

- Cadastro, edição, busca e exclusão de clientes, profissionais e serviços.
- Agendamentos com status **Agendado**, **Confirmado**, **Concluído** e **Cancelado**.
- Bloqueio de datas passadas e de conflito de horário para o mesmo profissional.
- Dashboard com o resumo do dia e próximos compromissos.
- Modais responsivos, confirmação antes de exclusões e mensagens claras de sucesso ou erro.
- Persistência real no navegador com **IndexedDB**.
- Exportação de todos os dados em JSON, importação validada de backup e exportação dos agendamentos em CSV.
- PWA com cache dos arquivos principais para uso offline após a primeira visita.
- Modo claro/escuro e navegação adaptada para celular, tablet e desktop.

## Tecnologias

- HTML5
- CSS3 responsivo, sem dependências externas
- JavaScript puro (ES6+)
- IndexedDB para persistência local
- Service Worker e Web App Manifest para PWA
- Vercel para hospedagem estática

Não há Java, MySQL, Docker, API REST, variáveis de ambiente nem credenciais neste projeto.

## Como os dados funcionam

O AgendaFlow usa o **IndexedDB**, um banco de dados do próprio navegador. Isso significa que os registros continuam disponíveis depois de fechar ou atualizar a página, desde que você use o mesmo navegador e não limpe os dados do site.

Como os dados são locais, eles não são compartilhados automaticamente entre computadores, navegadores ou perfis do sistema. Use o backup JSON regularmente.

## Executar localmente

### Opção 1 — Live Server no VS Code

1. Abra a pasta do projeto no VS Code.
2. Abra a pasta `Sistema-Agendamento-Full-Stack/Sistema-agendamento/FrontEnd`.
3. Clique com o botão direito em `index.html` e escolha **Open with Live Server**.

O AgendaFlow abre normalmente em uma URL como `http://localhost:5500`.

### Opção 2 — Qualquer servidor estático

Publique a pasta `FrontEnd` em qualquer servidor de arquivos estáticos. Não é necessário configurar backend, banco ou variáveis de ambiente.

## Backup e exportação

### Exportar todos os dados

Clique em **Exportar backup** no topo do aplicativo. Um arquivo JSON será baixado com clientes, profissionais, serviços e agendamentos.

### Importar um backup

1. No menu lateral, clique em **Importar backup**.
2. Escolha um arquivo JSON exportado pelo AgendaFlow.
3. Leia a confirmação: a importação substitui os dados locais atuais.

O arquivo é validado antes da importação, incluindo as relações entre agendamentos, clientes, profissionais e serviços.

### Exportar agendamentos em CSV

Na tela **Agendamentos**, clique em **Exportar CSV**. O arquivo pode ser aberto no Excel, LibreOffice Calc ou Google Sheets.

## Dados de demonstração

O AgendaFlow começa vazio. Se quiser explorar a interface, use **Adicionar demonstração** no menu lateral. Os registros criados são identificados como demonstração e só são adicionados após confirmação.

## Publicar no Vercel

O projeto é totalmente estático e está pronto para o Vercel.

1. Importe o repositório no painel do Vercel.
2. Selecione o diretório raiz:

   ```text
   Sistema-Agendamento-Full-Stack/Sistema-agendamento/FrontEnd
   ```

3. Escolha o preset **Other**.
4. Não defina comando de build, diretório de saída nem variável de ambiente.
5. Faça o deploy.

Não é necessário criar `vercel.json`: o Vercel serve diretamente `index.html`, `404.html`, CSS, JavaScript e os arquivos PWA da pasta `FrontEnd`.

## Estrutura de pastas

```text
Sistema-Agendamento-Full-Stack/
└── Sistema-agendamento/
    └── FrontEnd/
        ├── index.html             # Aplicação principal
        ├── 404.html               # Página estática para rotas inexistentes
        ├── manifest.webmanifest   # Metadados da PWA
        ├── sw.js                  # Cache offline
        ├── favicon.svg
        ├── robots.txt
        ├── scripts/
        │   ├── db.js              # Camada reutilizável do IndexedDB
        │   ├── app.js             # Interface, validações e fluxos
        │   └── pwa.js             # Registro do service worker
        └── styles/
            └── app.css            # Identidade visual responsiva
```

## Checklist de qualidade

- [x] Não depende de localhost, API ou banco externo.
- [x] Não envia dados a serviços externos.
- [x] Valida campos obrigatórios, e-mail, telefone, data e conflitos de horário.
- [x] Mantém dados no IndexedDB após atualizar a página.
- [x] Permite backup JSON e exportação CSV.
- [x] Possui interface responsiva, modo escuro e foco visível para navegação por teclado.
- [x] Pode ser hospedado somente no Vercel.

## Limitações importantes

- Limpar os dados do navegador pode apagar os registros locais.
- O modo offline funciona depois que a aplicação é aberta ao menos uma vez com internet.
- Não há autenticação, colaboração em equipe ou sincronização entre dispositivos nesta versão.

## Screenshots

As capturas de tela podem ser adicionadas a este README quando o projeto estiver publicado. Prefira imagens da própria interface e não inclua dados pessoais reais.

## Licença e uso

Projeto destinado a estudo e portfólio. Você pode usar esta base como referência, mantendo os avisos sobre persistência local e sem usar dados pessoais reais em demonstrações.

Sugestão de novo nome para o repositório remoto: **`agendaflow`**.
