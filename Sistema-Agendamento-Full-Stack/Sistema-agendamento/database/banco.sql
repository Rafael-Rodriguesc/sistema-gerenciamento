-- BioClin: criacao e migracao nao destrutiva do banco de dados.
-- Este script nao remove o banco nem os registros existentes.

CREATE DATABASE IF NOT EXISTS BioClin
    CHARACTER SET utf8mb4
    COLLATE utf8mb4_unicode_ci;

USE BioClin;

CREATE TABLE IF NOT EXISTS usuarios (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    senha VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS pacientes (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    cpf VARCHAR(14) NOT NULL UNIQUE,
    data_nascimento DATE NULL,
    sexo VARCHAR(20) NULL,
    telefone VARCHAR(20),
    email VARCHAR(100),
    endereco VARCHAR(255),
    cidade VARCHAR(100) NULL,
    estado CHAR(2) NULL,
    cep VARCHAR(9) NULL,
    convenio VARCHAR(100) NULL,
    observacoes TEXT NULL
);

CREATE TABLE IF NOT EXISTS medicos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    especialidade VARCHAR(100) NOT NULL,
    crm VARCHAR(20) NOT NULL UNIQUE,
    telefone VARCHAR(20),
    email VARCHAR(100),
    horario_atendimento VARCHAR(255) NULL,
    valor_consulta DECIMAL(10,2) NULL,
    observacoes TEXT NULL
);

CREATE TABLE IF NOT EXISTS servicos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    nome VARCHAR(100) NOT NULL,
    descricao TEXT NULL,
    especialidade VARCHAR(100),
    categoria VARCHAR(100) NULL,
    duracao INT NOT NULL,
    valor DECIMAL(10,2) NOT NULL,
    status VARCHAR(15) NOT NULL DEFAULT 'Ativo'
);

CREATE TABLE IF NOT EXISTS agendamentos (
    id INT AUTO_INCREMENT PRIMARY KEY,
    paciente_id INT NOT NULL,
    medico_id INT NOT NULL,
    servico_id INT NOT NULL,
    data DATE NOT NULL,
    horario TIME NOT NULL,
    status VARCHAR(30) NOT NULL,
    observacoes TEXT NULL,
    CONSTRAINT fk_agendamento_paciente
        FOREIGN KEY (paciente_id) REFERENCES pacientes(id),
    CONSTRAINT fk_agendamento_medico
        FOREIGN KEY (medico_id) REFERENCES medicos(id),
    CONSTRAINT fk_agendamento_servico
        FOREIGN KEY (servico_id) REFERENCES servicos(id)
);

-- Em bases criadas pela versao anterior, adiciona somente as colunas ausentes.
DELIMITER $$

DROP PROCEDURE IF EXISTS adicionar_coluna_se_ausente$$

CREATE PROCEDURE adicionar_coluna_se_ausente(
    IN tabela_nome VARCHAR(64),
    IN coluna_nome VARCHAR(64),
    IN definicao_coluna VARCHAR(255)
)
BEGIN
    IF NOT EXISTS (
        SELECT 1
        FROM information_schema.columns
        WHERE table_schema = DATABASE()
          AND table_name = tabela_nome
          AND column_name = coluna_nome
    ) THEN
        SET @sql_migracao = CONCAT(
            'ALTER TABLE `', tabela_nome, '` ADD COLUMN `', coluna_nome, '` ', definicao_coluna
        );
        PREPARE instrucao_migracao FROM @sql_migracao;
        EXECUTE instrucao_migracao;
        DEALLOCATE PREPARE instrucao_migracao;
    END IF;
END$$

CALL adicionar_coluna_se_ausente('pacientes', 'data_nascimento', 'DATE NULL')$$
CALL adicionar_coluna_se_ausente('pacientes', 'sexo', 'VARCHAR(20) NULL')$$
CALL adicionar_coluna_se_ausente('pacientes', 'cidade', 'VARCHAR(100) NULL')$$
CALL adicionar_coluna_se_ausente('pacientes', 'estado', 'CHAR(2) NULL')$$
CALL adicionar_coluna_se_ausente('pacientes', 'cep', 'VARCHAR(9) NULL')$$
CALL adicionar_coluna_se_ausente('pacientes', 'convenio', 'VARCHAR(100) NULL')$$
CALL adicionar_coluna_se_ausente('pacientes', 'observacoes', 'TEXT NULL')$$

CALL adicionar_coluna_se_ausente('medicos', 'horario_atendimento', 'VARCHAR(255) NULL')$$
CALL adicionar_coluna_se_ausente('medicos', 'valor_consulta', 'DECIMAL(10,2) NULL')$$
CALL adicionar_coluna_se_ausente('medicos', 'observacoes', 'TEXT NULL')$$

CALL adicionar_coluna_se_ausente('servicos', 'descricao', 'TEXT NULL')$$
CALL adicionar_coluna_se_ausente('servicos', 'categoria', 'VARCHAR(100) NULL')$$
CALL adicionar_coluna_se_ausente('servicos', 'status', 'VARCHAR(15) NOT NULL DEFAULT ''Ativo''')$$

CALL adicionar_coluna_se_ausente('agendamentos', 'observacoes', 'TEXT NULL')$$

DROP PROCEDURE adicionar_coluna_se_ausente$$

DELIMITER ;
