-- Banco de Dados
-- Remove o banco caso já exista
DROP DATABASE IF EXISTS BioClin;

-- Cria o banco
CREATE DATABASE BioClin;

-- Seleciona o banco
USE BioClin;

-- TABELA USUÁRIOS

CREATE TABLE usuarios (

    id INT AUTO_INCREMENT PRIMARY KEY,

    nome VARCHAR(100) NOT NULL,

    email VARCHAR(100) NOT NULL UNIQUE,

    telefone VARCHAR(20),

    senha VARCHAR(255) NOT NULL

);

-- TABELA PACIENTES

CREATE TABLE pacientes (

    id INT AUTO_INCREMENT PRIMARY KEY,

    nome VARCHAR(100) NOT NULL,

    cpf VARCHAR(14) NOT NULL UNIQUE,

    telefone VARCHAR(20),

    email VARCHAR(100),

    endereco VARCHAR(255)

);

-- tabela médicos

CREATE TABLE medicos (

    id INT AUTO_INCREMENT PRIMARY KEY,

    nome VARCHAR(100) NOT NULL,

    especialidade VARCHAR(100) NOT NULL,

    crm VARCHAR(20) NOT NULL UNIQUE,

    telefone VARCHAR(20),

    email VARCHAR(100)

);

-- tabela serviços

CREATE TABLE servicos (

    id INT AUTO_INCREMENT PRIMARY KEY,

    nome VARCHAR(100) NOT NULL,

    especialidade VARCHAR(100),

    duracao INT NOT NULL,

    valor DECIMAL(10,2) NOT NULL

);

-- tabela agendamentos

CREATE TABLE agendamentos (

    id INT AUTO_INCREMENT PRIMARY KEY,

    paciente_id INT NOT NULL,

    medico_id INT NOT NULL,

    servico_id INT NOT NULL,

    data DATE NOT NULL,

    horario TIME NOT NULL,

    status VARCHAR(30) NOT NULL,

    CONSTRAINT fk_agendamento_paciente
        FOREIGN KEY (paciente_id)
        REFERENCES pacientes(id),

    CONSTRAINT fk_agendamento_medico
        FOREIGN KEY (medico_id)
        REFERENCES medicos(id),

    CONSTRAINT fk_agendamento_servico
        FOREIGN KEY (servico_id)
        REFERENCES servicos(id)

);

