USE BioClin;

-- Dados estritamente ficticios para demonstracao local.
-- Nao ha usuario ou senha padrao neste arquivo.
-- Crie contas locais com credenciais proprias e nunca publique senhas.

-- pacientes

INSERT INTO pacientes (nome, cpf, telefone, email, endereco)
VALUES
('Maria Oliveira', '123.456.789-00', '(11)99999-1111', 'maria@email.com', 'Rua das Flores, 100'),
('João Santos', '987.654.321-00', '(11)98888-2222', 'joao@email.com', 'Av. Paulista, 500');

-- medicos

INSERT INTO medicos (nome, especialidade, crm, telefone, email)
VALUES
('Dr. Carlos Silva', 'Clínica Geral', 'CRM-SP12345', '(11)97777-3333', 'carlos@clinica.com'),
('Dra. Ana Costa', 'Pediatria', 'CRM-SP54321', '(11)96666-4444', 'ana@clinica.com');

-- servicos

INSERT INTO servicos (nome, especialidade, duracao, valor)
VALUES
('Consulta Clínica Geral', 'Clínica Geral', 30, 180.00),
('Consulta Pediatria', 'Pediatria', 30, 200.00);

-- agendamentos

INSERT INTO agendamentos
(paciente_id, medico_id, servico_id, data, horario, status)
VALUES
(1, 1, 1, '2026-07-21', '08:30:00', 'Agendado'),
(2, 2, 2, '2026-07-22', '10:00:00', 'Concluído');
