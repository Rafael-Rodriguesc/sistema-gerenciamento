package src.dao;

import src.database.Conexao;
import src.model.Servico;

import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

public class ServicoDAO {

    public void cadastrar(Servico servico) {
        try {
            cadastrarComRetorno(servico);
        } catch (SQLException e) {
            System.err.println("Erro ao cadastrar servico: " + e.getMessage());
        }
    }

    public Servico cadastrarComRetorno(Servico servico) throws SQLException {
        String sql = "INSERT INTO servicos (nome, descricao, especialidade, categoria, duracao, valor, status) VALUES (?, ?, ?, ?, ?, ?, ?)";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {
            preencherDados(stmt, servico);
            stmt.executeUpdate();
            try (ResultSet chaves = stmt.getGeneratedKeys()) {
                if (chaves.next()) {
                    servico.setId(chaves.getInt(1));
                }
            }
            return servico;
        }
    }

    public List<Servico> listar() {
        try {
            return listarTodos();
        } catch (SQLException e) {
            System.err.println("Erro ao listar servicos: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    public List<Servico> listarTodos() throws SQLException {
        String sql = "SELECT * FROM servicos ORDER BY nome";
        List<Servico> servicos = new ArrayList<>();

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {
            while (rs.next()) {
                servicos.add(mapear(rs));
            }
        }
        return servicos;
    }

    public Servico buscarPorIdComRetorno(int id) throws SQLException {
        String sql = "SELECT * FROM servicos WHERE id = ?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        }
    }

    public Servico atualizarComRetorno(Servico servico) throws SQLException {
        String sql = "UPDATE servicos SET nome=?, descricao=?, especialidade=?, categoria=?, duracao=?, valor=?, status=? WHERE id=?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {
            preencherDados(stmt, servico);
            stmt.setInt(8, servico.getId());
            return stmt.executeUpdate() == 0 ? null : servico;
        }
    }

    public void atualizar(Servico servico) {
        try {
            atualizarComRetorno(servico);
        } catch (SQLException e) {
            System.err.println("Erro ao atualizar servico: " + e.getMessage());
        }
    }

    public boolean excluirComRetorno(int id) throws SQLException {
        String sql = "DELETE FROM servicos WHERE id = ?";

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
            System.err.println("Erro ao excluir servico: " + e.getMessage());
        }
    }

    private void preencherDados(PreparedStatement stmt, Servico servico) throws SQLException {
        stmt.setString(1, servico.getNome());
        stmt.setString(2, servico.getDescricao());
        stmt.setString(3, servico.getCategoria());
        stmt.setString(4, servico.getCategoria());
        stmt.setInt(5, servico.getDuracao());
        stmt.setDouble(6, servico.getValor());
        stmt.setString(7, servico.getStatus());
    }

    private Servico mapear(ResultSet rs) throws SQLException {
        Servico servico = new Servico();
        servico.setId(rs.getInt("id"));
        servico.setNome(rs.getString("nome"));
        servico.setDescricao(rs.getString("descricao"));
        String categoria = rs.getString("categoria");
        servico.setCategoria(categoria != null ? categoria : rs.getString("especialidade"));
        servico.setDuracao(rs.getInt("duracao"));
        servico.setValor(rs.getDouble("valor"));
        servico.setStatus(rs.getString("status"));
        return servico;
    }
}
