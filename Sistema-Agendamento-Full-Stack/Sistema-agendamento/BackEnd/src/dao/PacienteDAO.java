package src.dao;
import src.database.Conexao;
import src.model.Paciente;

import java.sql.*;
import java.util.ArrayList;
import java.util.List;

public class PacienteDAO {
    // Cadastrar Paciente

    public void cadastrar(Paciente paciente) {

        String sql = "INSERT INTO pacientes(nome, cpf, telefone, email, endereco) VALUES (?, ?, ?, ?, ?)";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setString(1, paciente.getNome());
            stmt.setString(2, paciente.getCpf());
            stmt.setString(3, paciente.getTelefone());
            stmt.setString(4, paciente.getEmail());
            stmt.setString(5, paciente.getEndereco());

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Paciente cadastrado com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }

    // Listar Pacientes

    public List<Paciente> listar() {

        List<Paciente> lista = new ArrayList<>();

        String sql = "SELECT * FROM pacientes";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {

                Paciente paciente = new Paciente();

                paciente.setId(rs.getInt("id"));
                paciente.setNome(rs.getString("nome"));
                paciente.setCpf(rs.getString("cpf"));
                paciente.setTelefone(rs.getString("telefone"));
                paciente.setEmail(rs.getString("email"));
                paciente.setEndereco(rs.getString("endereco"));

                lista.add(paciente);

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

    public Paciente buscarPorId(int id) {

        String sql = "SELECT * FROM pacientes WHERE id = ?";

        Paciente paciente = null;

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setInt(1, id);

            ResultSet rs = stmt.executeQuery();

            if (rs.next()) {

                paciente = new Paciente();

                paciente.setId(rs.getInt("id"));
                paciente.setNome(rs.getString("nome"));
                paciente.setCpf(rs.getString("cpf"));
                paciente.setTelefone(rs.getString("telefone"));
                paciente.setEmail(rs.getString("email"));
                paciente.setEndereco(rs.getString("endereco"));

            }

            rs.close();
            stmt.close();
            conexao.close();

        } catch (SQLException e) {

            e.printStackTrace();

        }

        return paciente;

    }

    // Atualizar Paciente

    public void atualizar(Paciente paciente) {

        String sql = "UPDATE pacientes SET nome=?, cpf=?, telefone=?, email=?, endereco=? WHERE id=?";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setString(1, paciente.getNome());
            stmt.setString(2, paciente.getCpf());
            stmt.setString(3, paciente.getTelefone());
            stmt.setString(4, paciente.getEmail());
            stmt.setString(5, paciente.getEndereco());
            stmt.setInt(6, paciente.getId());

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Paciente atualizado com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }

    // Excluir Paciente

    public void excluir(int id) {

        String sql = "DELETE FROM pacientes WHERE id=?";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setInt(1, id);

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Paciente excluído com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }
}
