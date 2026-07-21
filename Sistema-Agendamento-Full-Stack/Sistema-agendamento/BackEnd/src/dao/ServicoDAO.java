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
            System.out.println("Servico cadastrado com sucesso!");
        } catch (SQLException e) {
            System.err.println("Erro ao cadastrar servico: " + e.getMessage());
        }
    }

    public Servico cadastrarComRetorno(Servico servico) throws SQLException {
        String sql = "INSERT INTO servicos (nome, descricao, especialidade, categoria, duracao, valor, status) VALUES (?, ?, ?, ?, ?, ?, ?)";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            preencherParametrosCadastro(stmt, servico);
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
        String sql = "SELECT * FROM servicos ORDER BY id DESC";
        List<Servico> lista = new ArrayList<>();

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {

            while (rs.next()) {
                lista.add(mapearServico(rs));
            }
        }

        return lista;
    }

    public void atualizar(Servico servico) {
        String sql = "UPDATE servicos SET nome=?, descricao=?, especialidade=?, categoria=?, duracao=?, valor=?, status=? WHERE id=?";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            preencherParametrosCadastro(stmt, servico);
            stmt.setInt(8, servico.getId());
            stmt.executeUpdate();

            System.out.println("Servico atualizado com sucesso!");
        } catch (SQLException e) {
            System.err.println("Erro ao atualizar servico: " + e.getMessage());
        }
    }

    public void excluir(int id) {
        String sql = "DELETE FROM servicos WHERE id=?";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            stmt.setInt(1, id);
            stmt.executeUpdate();

            System.out.println("Servico removido com sucesso!");
        } catch (SQLException e) {
            System.err.println("Erro ao excluir servico: " + e.getMessage());
        }
    }

    private void preencherParametrosCadastro(PreparedStatement stmt, Servico servico) throws SQLException {
        stmt.setString(1, servico.getNome());
        stmt.setString(2, servico.getDescricao());
        stmt.setString(3, servico.getCategoria());
        stmt.setString(4, servico.getCategoria());
        stmt.setInt(5, servico.getDuracao());
        stmt.setDouble(6, servico.getValor());
        stmt.setString(7, servico.getStatus());
    }

    private Servico mapearServico(ResultSet rs) throws SQLException {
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

    private Connection abrirConexao() throws SQLException {
        Connection conexao = Conexao.getConnection();

        if (conexao == null) {
            throw new SQLException("Nao foi possivel conectar ao banco BioClin.");
        }

        return conexao;
    }
}
