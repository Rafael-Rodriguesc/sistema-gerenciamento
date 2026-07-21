package src.dao;
import src.database.Conexao;
import src.model.Servico;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
public class ServicoDAO {
    // Cadastrar Serviço

    public void cadastrar(Servico servico) {

        String sql = "INSERT INTO servicos(nome, especialidade, duracao, valor) VALUES (?, ?, ?, ?)";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setString(1, servico.getNome());
            stmt.setString(2, servico.getEspecialidade());
            stmt.setInt(3, servico.getDuracao());
            stmt.setDouble(4, servico.getValor());

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Serviço cadastrado com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }

    // Listar Serviços

    public List<Servico> listar() {

        List<Servico> lista = new ArrayList<>();

        String sql = "SELECT * FROM servicos";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {

                Servico servico = new Servico();

                servico.setId(rs.getInt("id"));
                servico.setNome(rs.getString("nome"));
                servico.setEspecialidade(rs.getString("especialidade"));
                servico.setDuracao(rs.getInt("duracao"));
                servico.setValor(rs.getDouble("valor"));

                lista.add(servico);

            }

            rs.close();
            stmt.close();
            conexao.close();

        } catch (SQLException e) {

            e.printStackTrace();

        }

        return lista;

    }

    // Atualizar Serviço

    public void atualizar(Servico servico) {

        String sql = "UPDATE servicos SET nome=?, especialidade=?, duracao=?, valor=? WHERE id=?";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setString(1, servico.getNome());
            stmt.setString(2, servico.getEspecialidade());
            stmt.setInt(3, servico.getDuracao());
            stmt.setDouble(4, servico.getValor());
            stmt.setInt(5, servico.getId());

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Serviço atualizado com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }

    // Excluir Serviço

    public void excluir(int id) {

        String sql = "DELETE FROM servicos WHERE id=?";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setInt(1, id);

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Serviço removido com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }
}
