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

## Uso em portfólio

> **Nota de segurança:** as telas de login e perfil funcionam somente em modo demonstração. Não existe endpoint de autenticação, sessão de usuário ou persistência de perfil; elas não devem ser usadas como controle de acesso.

Projeto destinado a estudo e portfólio. Para uso real, implemente autenticação, autorização, auditoria, HTTPS, backups monitorados e uma estratégia de migrações adequada ao ambiente.
