package src.dao;

import src.database.Conexao;
import src.model.Agendamento;
import src.model.Medico;
import src.model.Paciente;
import src.model.Servico;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Time;
import java.util.ArrayList;
import java.util.List;

public class AgendamentoDAO {

    public void cadastrar(Agendamento agendamento) {
        try {
            cadastrarComRetorno(agendamento);
        } catch (SQLException e) {
            System.err.println("Erro ao cadastrar agendamento: " + e.getMessage());
        }
    }

    public Agendamento cadastrarComRetorno(Agendamento agendamento) throws SQLException {
        String sql = "INSERT INTO agendamentos (paciente_id, medico_id, servico_id, data, horario, status, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?)";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            preencherDados(stmt, agendamento);
            stmt.executeUpdate();
            try (ResultSet chaves = stmt.getGeneratedKeys()) {
                if (chaves.next()) {
                    agendamento.setId(chaves.getInt(1));
                }
            }
            return buscarPorIdComRetorno(agendamento.getId());
        }
    }

    public List<Agendamento> listar() {
        try {
            return listarTodos();
        } catch (SQLException e) {
            System.err.println("Erro ao listar agendamentos: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    public List<Agendamento> listarTodos() throws SQLException {
        String sql = "SELECT a.id AS agendamento_id, a.paciente_id, a.medico_id, a.servico_id, a.data, a.horario, a.status, a.observacoes, p.nome AS paciente_nome, m.nome AS medico_nome, m.especialidade AS medico_especialidade, s.nome AS servico_nome FROM agendamentos a INNER JOIN pacientes p ON p.id = a.paciente_id INNER JOIN medicos m ON m.id = a.medico_id INNER JOIN servicos s ON s.id = a.servico_id ORDER BY a.data, a.horario";
        List<Agendamento> agendamentos = new ArrayList<>();

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                agendamentos.add(mapear(rs));
            }
        }
        return agendamentos;
    }

    public Agendamento buscarPorId(int id) {
        try {
            return buscarPorIdComRetorno(id);
        } catch (SQLException e) {
            System.err.println("Erro ao buscar agendamento: " + e.getMessage());
            return null;
        }
    }

    public Agendamento buscarPorIdComRetorno(int id) throws SQLException {
        String sql = "SELECT a.id AS agendamento_id, a.paciente_id, a.medico_id, a.servico_id, a.data, a.horario, a.status, a.observacoes, p.nome AS paciente_nome, m.nome AS medico_nome, m.especialidade AS medico_especialidade, s.nome AS servico_nome FROM agendamentos a INNER JOIN pacientes p ON p.id = a.paciente_id INNER JOIN medicos m ON m.id = a.medico_id INNER JOIN servicos s ON s.id = a.servico_id WHERE a.id = ?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        }
    }

    public boolean horarioMedicoOcupado(int medicoId, java.time.LocalDate data, java.time.LocalTime horario, Integer idIgnorado) throws SQLException {
        String sql = idIgnorado == null
                ? "SELECT 1 FROM agendamentos WHERE medico_id = ? AND data = ? AND horario = ? AND status <> 'Cancelado' LIMIT 1"
                : "SELECT 1 FROM agendamentos WHERE medico_id = ? AND data = ? AND horario = ? AND status <> 'Cancelado' AND id <> ? LIMIT 1";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            stmt.setInt(1, medicoId);
            stmt.setDate(2, Date.valueOf(data));
            stmt.setTime(3, Time.valueOf(horario));
            if (idIgnorado != null) {
                stmt.setInt(4, idIgnorado);
            }
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next();
            }
        }
    }

    public Agendamento atualizarComRetorno(Agendamento agendamento) throws SQLException {
        String sql = "UPDATE agendamentos SET paciente_id=?, medico_id=?, servico_id=?, data=?, horario=?, status=?, observacoes=? WHERE id=?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            preencherDados(stmt, agendamento);
            stmt.setInt(8, agendamento.getId());
            if (stmt.executeUpdate() == 0) {
                return null;
            }
        }

        return buscarPorIdComRetorno(agendamento.getId());
    }

    public void atualizarStatus(int id, String status) {
        String sql = "UPDATE agendamentos SET status = ? WHERE id = ?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            stmt.setString(1, status);
            stmt.setInt(2, id);
            stmt.executeUpdate();
        } catch (SQLException e) {
            System.err.println("Erro ao atualizar status do agendamento: " + e.getMessage());
        }
    }

    public boolean excluirComRetorno(int id) throws SQLException {
        String sql = "DELETE FROM agendamentos WHERE id = ?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            stmt.setInt(1, id);
            return stmt.executeUpdate() > 0;
        }
    }

    public void excluir(int id) {
        try {
            excluirComRetorno(id);
        } catch (SQLException e) {
            System.err.println("Erro ao excluir agendamento: " + e.getMessage());
        }
    }

    private void preencherDados(PreparedStatement stmt, Agendamento agendamento) throws SQLException {
        stmt.setInt(1, agendamento.getPaciente().getId());
        stmt.setInt(2, agendamento.getMedico().getId());
        stmt.setInt(3, agendamento.getServico().getId());
        stmt.setDate(4, Date.valueOf(agendamento.getData()));
        stmt.setTime(5, Time.valueOf(agendamento.getHorario()));
        stmt.setString(6, agendamento.getStatus());
        stmt.setString(7, agendamento.getObservacoes());
    }

    private Agendamento mapear(ResultSet rs) throws SQLException {
        Paciente paciente = new Paciente();
        paciente.setId(rs.getInt("paciente_id"));
        paciente.setNome(rs.getString("paciente_nome"));

        Medico medico = new Medico();
        medico.setId(rs.getInt("medico_id"));
        medico.setNome(rs.getString("medico_nome"));
        medico.setEspecialidade(rs.getString("medico_especialidade"));

        Servico servico = new Servico();
        servico.setId(rs.getInt("servico_id"));
        servico.setNome(rs.getString("servico_nome"));

        Agendamento agendamento = new Agendamento();
        agendamento.setId(rs.getInt("agendamento_id"));
        agendamento.setPaciente(paciente);
        agendamento.setMedico(medico);
        agendamento.setServico(servico);
        agendamento.setData(rs.getDate("data").toLocalDate());
        agendamento.setHorario(rs.getTime("horario").toLocalTime());
        agendamento.setStatus(rs.getString("status"));
        agendamento.setObservacoes(rs.getString("observacoes"));
        return agendamento;
    }
}
