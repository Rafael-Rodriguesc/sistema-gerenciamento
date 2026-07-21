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
            System.out.println("Medico cadastrado com sucesso!");
        } catch (SQLException e) {
            System.err.println("Erro ao cadastrar medico: " + e.getMessage());
        }
    }

    public Medico cadastrarComRetorno(Medico medico) throws SQLException {
        String sql = "INSERT INTO medicos (nome, especialidade, crm, telefone, email, horario_atendimento, valor_consulta, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            preencherParametrosCadastro(stmt, medico);
            stmt.executeUpdate();

            try (ResultSet chaves = stmt.getGeneratedKeys()) {
                if (chaves.next()) {
                    medico.setId(chaves.getInt(1));
                }
            }

            return medico;
        }
    }

    public boolean crmExiste(String crm) throws SQLException {
        String sql = "SELECT 1 FROM medicos WHERE crm = ? LIMIT 1";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            stmt.setString(1, crm.trim());

            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next();
            }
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
        String sql = "SELECT * FROM medicos ORDER BY id DESC";
        List<Medico> lista = new ArrayList<>();

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {

            while (rs.next()) {
                lista.add(mapearMedico(rs));
            }
        }

        return lista;
    }

    public Medico buscarPorId(int id) {
        String sql = "SELECT * FROM medicos WHERE id = ?";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            stmt.setInt(1, id);

            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next() ? mapearMedico(rs) : null;
            }
        } catch (SQLException e) {
            System.err.println("Erro ao buscar medico: " + e.getMessage());
            return null;
        }
    }

    public void atualizar(Medico medico) {
        String sql = "UPDATE medicos SET nome=?, especialidade=?, crm=?, telefone=?, email=?, horario_atendimento=?, valor_consulta=?, observacoes=? WHERE id=?";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            preencherParametrosCadastro(stmt, medico);
            stmt.setInt(9, medico.getId());
            stmt.executeUpdate();

            System.out.println("Medico atualizado com sucesso!");
        } catch (SQLException e) {
            System.err.println("Erro ao atualizar medico: " + e.getMessage());
        }
    }

    public void excluir(int id) {
        String sql = "DELETE FROM medicos WHERE id=?";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            stmt.setInt(1, id);
            stmt.executeUpdate();

            System.out.println("Medico excluido com sucesso!");
        } catch (SQLException e) {
            System.err.println("Erro ao excluir medico: " + e.getMessage());
        }
    }

    private void preencherParametrosCadastro(PreparedStatement stmt, Medico medico) throws SQLException {
        stmt.setString(1, medico.getNome());
        stmt.setString(2, medico.getEspecialidade());
        stmt.setString(3, medico.getCrm());
        stmt.setString(4, medico.getTelefone());
        stmt.setString(5, medico.getEmail());
        stmt.setString(6, medico.getHorarioAtendimento());
        stmt.setDouble(7, medico.getValorConsulta());
        stmt.setString(8, medico.getObservacoes());
    }

    private Medico mapearMedico(ResultSet rs) throws SQLException {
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

    private Connection abrirConexao() throws SQLException {
        Connection conexao = Conexao.getConnection();

        if (conexao == null) {
            throw new SQLException("Nao foi possivel conectar ao banco BioClin.");
        }

        return conexao;
    }
}
