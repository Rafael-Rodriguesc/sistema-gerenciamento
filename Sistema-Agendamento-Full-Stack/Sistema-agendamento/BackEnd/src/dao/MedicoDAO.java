package src.dao;

import src.database.Conexao;
import src.model.Medico;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

public class MedicoDAO {

    public void cadastrar(Medico medico) {
        try {
            cadastrarComRetorno(medico);
        } catch (SQLException e) {
            System.err.println("Erro ao cadastrar medico: " + e.getMessage());
        }
    }

    public Medico cadastrarComRetorno(Medico medico) throws SQLException {
        String sql = "INSERT INTO medicos (nome, especialidade, crm, telefone, email, horario_atendimento, valor_consulta, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            preencherDados(stmt, medico);
            stmt.executeUpdate();
            try (ResultSet chaves = stmt.getGeneratedKeys()) {
                if (chaves.next()) {
                    medico.setId(chaves.getInt(1));
                }
            }
            return medico;
        }
    }

    public List<Medico> listar() {
        try {
            return listarTodos();
        } catch (SQLException e) {
            System.err.println("Erro ao listar medicos: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    public List<Medico> listarTodos() throws SQLException {
        String sql = "SELECT * FROM medicos ORDER BY nome";
        List<Medico> medicos = new ArrayList<>();

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                medicos.add(mapear(rs));
            }
        }
        return medicos;
    }

    public Medico buscarPorId(int id) {
        try {
            return buscarPorIdComRetorno(id);
        } catch (SQLException e) {
            System.err.println("Erro ao buscar medico: " + e.getMessage());
            return null;
        }
    }

    public Medico buscarPorIdComRetorno(int id) throws SQLException {
        String sql = "SELECT * FROM medicos WHERE id = ?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        }
    }

    public boolean crmExiste(String crm) throws SQLException {
        return crmExiste(crm, null);
    }

    public boolean crmExiste(String crm, Integer idIgnorado) throws SQLException {
        String sql = idIgnorado == null
                ? "SELECT 1 FROM medicos WHERE crm = ? LIMIT 1"
                : "SELECT 1 FROM medicos WHERE crm = ? AND id <> ? LIMIT 1";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            stmt.setString(1, crm.trim());
            if (idIgnorado != null) {
                stmt.setInt(2, idIgnorado);
            }
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next();
            }
        }
    }

    public Medico atualizarComRetorno(Medico medico) throws SQLException {
        String sql = "UPDATE medicos SET nome=?, especialidade=?, crm=?, telefone=?, email=?, horario_atendimento=?, valor_consulta=?, observacoes=? WHERE id=?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            preencherDados(stmt, medico);
            stmt.setInt(9, medico.getId());
            return stmt.executeUpdate() == 0 ? null : medico;
        }
    }

    public void atualizar(Medico medico) {
        try {
            atualizarComRetorno(medico);
        } catch (SQLException e) {
            System.err.println("Erro ao atualizar medico: " + e.getMessage());
        }
    }

    public boolean excluirComRetorno(int id) throws SQLException {
        String sql = "DELETE FROM medicos WHERE id = ?";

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
            System.err.println("Erro ao excluir medico: " + e.getMessage());
        }
    }

    private void preencherDados(PreparedStatement stmt, Medico medico) throws SQLException {
        stmt.setString(1, medico.getNome());
        stmt.setString(2, medico.getEspecialidade());
        stmt.setString(3, medico.getCrm());
        stmt.setString(4, medico.getTelefone());
        stmt.setString(5, medico.getEmail());
        stmt.setString(6, medico.getHorarioAtendimento());
        stmt.setDouble(7, medico.getValorConsulta());
        stmt.setString(8, medico.getObservacoes());
    }

    private Medico mapear(ResultSet rs) throws SQLException {
        Medico medico = new Medico();
        medico.setId(rs.getInt("id"));
        medico.setNome(rs.getString("nome"));
        medico.setEspecialidade(rs.getString("especialidade"));
        medico.setCrm(rs.getString("crm"));
        medico.setTelefone(rs.getString("telefone"));
        medico.setEmail(rs.getString("email"));
        medico.setHorarioAtendimento(rs.getString("horario_atendimento"));
        medico.setValorConsulta(rs.getDouble("valor_consulta"));
        medico.setObservacoes(rs.getString("observacoes"));
        return medico;
    }
}
