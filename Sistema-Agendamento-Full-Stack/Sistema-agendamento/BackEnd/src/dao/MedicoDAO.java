package src.dao;
import src.database.Conexao;
import src.model.Medico;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;
public class MedicoDAO {
    
    // Cadastrar Médico

    public void cadastrar(Medico medico) {

        String sql = "INSERT INTO medicos(nome, especialidade, crm, telefone, email) VALUES (?, ?, ?, ?, ?)";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setString(1, medico.getNome());
            stmt.setString(2, medico.getEspecialidade());
            stmt.setString(3, medico.getCrm());
            stmt.setString(4, medico.getTelefone());
            stmt.setString(5, medico.getEmail());

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Médico cadastrado com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }

    // Listar Médicos

    public List<Medico> listar() {

        List<Medico> lista = new ArrayList<>();

        String sql = "SELECT * FROM medicos";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {

                Medico medico = new Medico();

                medico.setId(rs.getInt("id"));
                medico.setNome(rs.getString("nome"));
                medico.setEspecialidade(rs.getString("especialidade"));
                medico.setCrm(rs.getString("crm"));
                medico.setTelefone(rs.getString("telefone"));
                medico.setEmail(rs.getString("email"));

                lista.add(medico);

            }

            rs.close();
            stmt.close();
            conexao.close();

        } catch (SQLException e) {

            e.printStackTrace();

        }

        return lista;

    }

    // Buscar por ID

    public Medico buscarPorId(int id) {

        String sql = "SELECT * FROM medicos WHERE id = ?";

        Medico medico = null;

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setInt(1, id);

            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {

                medico = new Medico();

                medico.setId(rs.getInt("id"));
                medico.setNome(rs.getString("nome"));
                medico.setEspecialidade(rs.getString("especialidade"));
                medico.setCrm(rs.getString("crm"));
                medico.setTelefone(rs.getString("telefone"));
                medico.setEmail(rs.getString("email"));

            }

            rs.close();
            stmt.close();
            conexao.close();

        } catch (SQLException e) {

            e.printStackTrace();

        }

        return medico;

    }

    // Atualizar Médico

    public void atualizar(Medico medico) {

        String sql = "UPDATE medicos SET nome=?, especialidade=?, crm=?, telefone=?, email=? WHERE id=?";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setString(1, medico.getNome());
            stmt.setString(2, medico.getEspecialidade());
            stmt.setString(3, medico.getCrm());
            stmt.setString(4, medico.getTelefone());
            stmt.setString(5, medico.getEmail());
            stmt.setInt(6, medico.getId());

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Médico atualizado com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }

    // Excluir Médico

    public void excluir(int id) {

        String sql = "DELETE FROM medicos WHERE id=?";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setInt(1, id);

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Médico excluído com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }
}
