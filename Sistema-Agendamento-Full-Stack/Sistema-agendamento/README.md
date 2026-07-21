## Status do Projeto

🚧 Em desenvolvimento.

Este projeto está sendo desenvolvido como parte dos meus estudos em Desenvolvimento Full Stack e continuará recebendo novas funcionalidades, melhorias de interface e integração entre front-end e back-end.
---

# BioClin - Sistema de Agendamento Médico

Sistema de agendamento médico sendo desenvolvido em **Java**, utilizando **JDBC** e **MySQL**, com interface em **HTML, CSS e JavaScript**.

O objetivo do projeto é permitir o gerenciamento de pacientes, médicos, serviços e agendamentos de forma simples e organizada.

---

## Sobre o projeto

O BioClin foi esta sendo desenvolvido como projeto pessoal com o intuito de aplicar conceitos de Programação Orientada a Objetos (POO), banco de dados relacionais e integração entre Java e MySQL.

O sistema permite o cadastro de pacientes, médicos e serviços, além do gerenciamento completo dos agendamentos.

---

## Tecnologias utilizadas

### Back-end

- Java
- JDBC
- MySQL

### Front-end

- HTML5
- CSS3
- JavaScript

### Ferramentas

- Visual Studio Code
- Eclipse IDE
- MySQL Workbench
- Git
- GitHub

---


#  Banco de Dados

O projeto utiliza MySQL.

O banco possui as seguintes tabelas:

- usuarios
- pacientes
- medicos
- servicos
- agendamentos

---

#  Como executar

## 1. Clonar o repositório

```bash
git clone https://github.com/SEU-USUARIO/Sistema-agendamento.git
```

---

## 2. Criar o banco de dados

Execute o arquivo

```
database/banco.sql
```

Esse arquivo cria:

- Banco de dados
- Tabelas
- Relacionamentos
- Colunas de cadastro adicionadas nas versoes mais recentes, sem apagar dados existentes

---

## 3. Inserir os dados iniciais

Após criar o banco execute:

```
database/inserts.sql
```

Serão inseridos:

- Usuário administrador
- Pacientes
- Médicos
- Serviços
- Agendamentos de exemplo

---

## 4. Configurar a conexão

Abra o arquivo

```
BackEnd/src/database/Conexao.java
```

Configure:

```java
private static final String URL = "...";
private static final String USER = "...";
private static final String PASSWORD = "...";
```

## 5. Iniciar a API de cadastros

O front-end utiliza uma API Java local para cadastrar pacientes, medicos e servicos sem recarregar a pagina.

1. Baixe o MySQL Connector/J e deixe o arquivo `.jar` em uma pasta conhecida.
2. Configure o usuario e a senha do MySQL em `BackEnd/src/database/Conexao.java`.
3. No PowerShell, dentro da pasta do projeto, execute:

```powershell
$arquivosJava = Get-ChildItem BackEnd -Recurse -Filter *.java | Select-Object -ExpandProperty FullName
javac --add-modules jdk.httpserver -encoding UTF-8 -d out $arquivosJava
java --add-modules jdk.httpserver -cp "out;C:\caminho\mysql-connector-j.jar" Main
```

A API inicia em `http://localhost:8080` com os endpoints abaixo:

- `GET` e `POST /pacientes`
- `GET` e `POST /medicos`
- `GET` e `POST /servicos`

As telas de Pacientes, Medicos e Servicos podem continuar sendo abertas normalmente pelo VS Code. Quando a API estiver ativa, elas carregam os registros do banco e salvam os novos cadastros automaticamente.

---



#  Conceitos aplicados

Durante o desenvolvimento foram utilizados conceitos como:

- Programação Orientada a Objetos
- Encapsulamento
- CRUD
- DAO (Data Access Object)
- JDBC
- Relacionamento entre tabelas
- SQL
- HTML
- CSS
- JavaScript
- Organização em camadas

---

#  Objetivo do projeto

Este projeto foi desenvolvido para fins de estudo e prática dos conteúdos aprendidos durante a graduação em Ciência da Computação, servindo como portfólio para demonstrar conhecimentos em desenvolvimento Full Stack com Java e MySQL.
