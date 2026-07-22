# 🏥 BioClin

O **BioClin** é um sistema de gestão clínica para portfólio. Ele permite administrar pacientes, médicos, serviços e agendamentos por uma interface web responsiva integrada a uma API REST Java e ao MySQL.

## ✨ Funcionalidades

- Cadastro, edição, listagem e exclusão de pacientes, médicos, serviços e agendamentos.
- Modais responsivos, validação visual e mensagens de sucesso ou erro.
- Validação de CPF, CRM, e-mail, telefone, datas e conflito de horário médico.
- Atualização automática das tabelas, sem recarregar a página.
- API REST com JSON, validações de entrada, PreparedStatement e MySQL.

## 🛠️ Tecnologias

- Frontend: HTML5, CSS3 e JavaScript puro.
- API: Java 17, HttpServer do JDK e JDBC.
- Banco: MySQL com MySQL Connector/J.
- Build: Maven e Maven Shade Plugin.
- Opcional: Docker e GitHub Actions.

> A arquitetura atual usa Java/JDBC, e não Spring Boot. Ela foi preservada intencionalmente.

## Arquitetura

~~~
Frontend (Live Server :5500)
          │ fetch / JSON
          ▼
API Java (porta 8080)
          │ JDBC + PreparedStatement
          ▼
MySQL (BioClin)
~~~

O frontend contém as telas, modais e toasts. A API contém os controllers, modelos e DAOs. Os DAOs executam consultas parametrizadas e o MySQL persiste os cadastros e agendamentos.

## Estrutura de pastas

~~~
Sistema-Agendamento/
├── .github/workflows/ci.yml
├── .gitignore
├── README.md
└── Sistema-Agendamento-Full-Stack/
    └── Sistema-agendamento/
        ├── BackEnd/
        │   ├── Main.java
        │   ├── iniciar-api.ps1
        │   └── src/
        │       ├── api/          # servidor e controllers REST
        │       ├── dao/          # JDBC e acesso a dados
        │       ├── database/     # conexão MySQL
        │       └── model/        # entidades
        ├── FrontEnd/
        │   ├── CSS/
        │   ├── HTML/
        │   └── JavaScript/
        ├── database/
        │   ├── banco.sql         # schema e migração não destrutiva
        │   └── inserts.sql       # dados fictícios opcionais
        ├── .env.example
        ├── Dockerfile
        └── pom.xml
~~~

## Pré-requisitos

- Git, JDK 17+, Maven 3.9+, MySQL 8+ e Node.js 20+.
- VS Code com Live Server (ou outro servidor estático).
- Docker Desktop, somente para executar a API em contêiner.

## 🚀 Execução local

### 1. Clone o repositório

Substitua os valores entre sinais de menor e maior pelos dados reais do seu repositório:

~~~bash
git clone <URL_DO_SEU_REPOSITORIO>
cd <PASTA_DO_REPOSITORIO>/Sistema-Agendamento-Full-Stack/Sistema-agendamento
~~~

### 2. Crie ou atualize o banco

No MySQL Workbench, abra e execute [banco.sql](Sistema-Agendamento-Full-Stack/Sistema-agendamento/database/banco.sql). Ele cria apenas tabelas e colunas ausentes; não executa DROP TABLE, TRUNCATE nem remove dados existentes.

Pelo PowerShell:

~~~powershell
Get-Content -Raw database\banco.sql | mysql -u SEU_USUARIO -p
~~~

No macOS ou Linux:

~~~bash
mysql -u SEU_USUARIO -p < database/banco.sql
~~~

[inserts.sql](Sistema-Agendamento-Full-Stack/Sistema-agendamento/database/inserts.sql) contém somente dados fictícios e é opcional.

### 3. Configure o acesso ao MySQL com segurança

Copie o modelo de ambiente, sem editar ou versionar o arquivo de exemplo:

~~~powershell
Copy-Item .env.example .env
~~~

~~~bash
cp .env.example .env
~~~

O arquivo .env é ignorado pelo Git. No Windows, a forma recomendada de iniciar a API pede a senha no terminal e não a salva em arquivo:

~~~powershell
.\BackEnd\iniciar-api.ps1 -DbUrl "jdbc:mysql://localhost:3306/BioClin" -DbUser "SEU_USUARIO"
~~~

Se a política do PowerShell bloquear o script:

~~~powershell
Set-ExecutionPolicy -Scope Process Bypass
.\BackEnd\iniciar-api.ps1 -DbUrl "jdbc:mysql://localhost:3306/BioClin" -DbUser "SEU_USUARIO"
~~~

A alteração acima vale apenas para a janela atual. A API reconhece:

| Variável | Uso |
| --- | --- |
| BIOCLIN_DB_URL | URL JDBC do MySQL |
| BIOCLIN_DB_USER | Usuário do banco |
| BIOCLIN_DB_PASSWORD | Senha do banco |
| BIOCLIN_API_PORT | Porta da API; padrão 8080 |
| BIOCLIN_CORS_ORIGINS | Origens permitidas, separadas por vírgula |

### 4. Inicie a API

O script anterior compila com Maven e inicia a API. Para uma execução manual, defina as variáveis anteriores de forma segura no seu terminal ou gerenciador de segredos e execute:

~~~powershell
mvn clean package
java --add-modules jdk.httpserver -jar target\bioclin-api.jar
~~~

A API responde em http://localhost:8080.

### 5. Abra o frontend na porta 5500

No VS Code, abra FrontEnd/HTML/index.html usando **Open with Live Server**. Configure o Live Server na porta 5500:

~~~json
{
  "liveServer.settings.port": 5500
}
~~~

O endereço local será normalmente http://localhost:5500/FrontEnd/HTML/index.html ou http://127.0.0.1:5500/FrontEnd/HTML/index.html.

## Como testar a API

Com o MySQL e a API ativos, execute em outro PowerShell:

~~~powershell
Invoke-RestMethod http://localhost:8080/api/pacientes
Invoke-RestMethod http://localhost:8080/api/medicos
Invoke-RestMethod http://localhost:8080/api/servicos
Invoke-RestMethod http://localhost:8080/api/agendamentos
~~~

Cada comando deve devolver uma lista JSON, que pode estar vazia. Depois, crie um cadastro pelo frontend e confirme que a tabela é atualizada sem recarregar a página.

## Endpoints REST

| Recurso | Endpoints |
| --- | --- |
| Pacientes | GET, POST /api/pacientes · PUT, DELETE /api/pacientes/{id} |
| Médicos | GET, POST /api/medicos · PUT, DELETE /api/medicos/{id} |
| Serviços | GET, POST /api/servicos · PUT, DELETE /api/servicos/{id} |
| Agendamentos | GET, POST /api/agendamentos · PUT, DELETE /api/agendamentos/{id} |

Criações usam JSON com Content-Type: application/json. A API retorna 201 Created para cadastros e 400 Bad Request para erros de validação, incluindo mensagens claras para duplicidade e conflito de horário.

## CORS e URL da API

Por padrão, a API aceita somente:

- http://localhost:5500
- http://127.0.0.1:5500

Para outra origem, defina BIOCLIN_CORS_ORIGINS com cada origem autorizada. Não use * em produção.

A URL do frontend é centralizada em [config.js](Sistema-Agendamento-Full-Stack/Sistema-agendamento/FrontEnd/JavaScript/config.js). Em deploy, defina window.BIOCLIN_API_URL antes dos scripts da aplicação com a URL real da API. O padrão local é http://localhost:8080/api.

## 🐳 Docker

Há um Dockerfile para a API. No diretório Sistema-agendamento, crie seu .env local e execute:

~~~bash
docker build -t bioclin-api .
docker run --rm --env-file .env -p 8080:8080 bioclin-api
~~~

Quando o MySQL estiver na máquina Windows ou macOS, a URL JDBC no contêiner normalmente usa host.docker.internal no lugar de localhost. Em Linux, ajuste a rede conforme o ambiente. O banco não é incluído na imagem.

## Futuro deploy

Publique frontend e API em origens HTTPS separadas, mantenha o MySQL em rede privada, configure BIOCLIN_CORS_ORIGINS com a origem final do frontend e forneça BIOCLIN_DB_* pelo gerenciador de segredos da hospedagem. Atualize window.BIOCLIN_API_URL para a URL final da API. Este repositório não possui domínio, conta de hospedagem ou URL pública configurados.

## 🔐 Segurança e GitHub

- [.gitignore](.gitignore) ignora .env, senhas, tokens, certificados, logs, classes, JARs e diretórios de build.
- [.env.example](Sistema-Agendamento-Full-Stack/Sistema-agendamento/.env.example) possui apenas nomes de variáveis e valores vazios.
- O MySQL Connector/J é resolvido pelo Maven; não copie nem versione JARs manualmente.
- Versione database/banco.sql, pois ele instala o schema. Não versione backups, dumps de produção ou dados privados.
- Para produção, use variáveis de ambiente ou um gerenciador de segredos; nunca coloque credenciais em código, README ou Git.

## 🧪 Verificações antes do commit

No diretório Sistema-agendamento:

~~~powershell
mvn clean package
Get-ChildItem FrontEnd\JavaScript -Filter *.js | ForEach-Object { node --check $_.FullName }
git diff --check
~~~

O workflow [ci.yml](.github/workflows/ci.yml) executa a compilação Maven, a checagem dos JavaScripts e a validação das referências HTML no GitHub Actions.

## ❗ Problemas comuns

| Situação | Solução |
| --- | --- |
| API indisponível | Confirme que a API está ativa, que a porta é 8080 e que /api/pacientes responde. |
| Driver MySQL não encontrado | Execute mvn clean package com acesso ao repositório Maven; o Connector/J está no pom.xml. |
| Erro de senha | Confirme usuário, senha, host, porta e banco no MySQL; reinicie a API após corrigir as variáveis. |
| Erro CORS | Use localhost:5500 ou 127.0.0.1:5500, ou adicione a origem exata em BIOCLIN_CORS_ORIGINS. |
| Porta 8080 ocupada | Encerre o processo que usa a porta ou altere BIOCLIN_API_PORT e a configuração do frontend. |
| Live Server fora da 5500 | Ajuste liveServer.settings.port para 5500 ou permita a nova origem no CORS. |

## Como parar a API

- Localmente: pressione Ctrl + C no terminal da API.
- Com Docker: pressione Ctrl + C no terminal do docker run ou execute docker stop <ID_DO_CONTAINER>.

## Uso em portfólio

> **Nota de segurança:** as telas de login e perfil funcionam somente em modo demonstração. Não existe endpoint de autenticação, sessão de usuário ou persistência de perfil; elas não devem ser usadas como controle de acesso.

Projeto destinado a estudo e portfólio. Para uso real, implemente autenticação, autorização, auditoria, HTTPS, backups monitorados e uma estratégia de migrações adequada ao ambiente.
