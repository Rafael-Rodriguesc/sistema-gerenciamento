package src.dao;

import src.database.Conexao;
import src.model.Paciente;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.sql.Types;
import java.util.ArrayList;
import java.util.List;

public class PacienteDAO {

    public void cadastrar(Paciente paciente) {
        try {
            cadastrarComRetorno(paciente);
        } catch (SQLException e) {
            System.err.println("Erro ao cadastrar paciente: " + e.getMessage());
        }
    }

    public Paciente cadastrarComRetorno(Paciente paciente) throws SQLException {
        String sql = "INSERT INTO pacientes (nome, cpf, data_nascimento, sexo, telefone, email, endereco, cidade, estado, cep, convenio, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            preencherDados(stmt, paciente);
            stmt.executeUpdate();

            try (ResultSet chaves = stmt.getGeneratedKeys()) {
                if (chaves.next()) {
                    paciente.setId(chaves.getInt(1));
                }
            }
            return paciente;
        }
    }

    public List<Paciente> listar() {
        try {
            return listarTodos();
        } catch (SQLException e) {
            System.err.println("Erro ao listar pacientes: " + e.getMessage());
            return new ArrayList<>();
        }
    }

    public List<Paciente> listarTodos() throws SQLException {
        String sql = "SELECT * FROM pacientes ORDER BY nome";
        List<Paciente> pacientes = new ArrayList<>();

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {

            while (rs.next()) {
                pacientes.add(mapear(rs));
            }
        }
        return pacientes;
    }

    public Paciente buscarPorId(int id) {
        try {
            return buscarPorIdComRetorno(id);
        } catch (SQLException e) {
            System.err.println("Erro ao buscar paciente: " + e.getMessage());
            return null;
        }
    }

    public Paciente buscarPorIdComRetorno(int id) throws SQLException {
        String sql = "SELECT * FROM pacientes WHERE id = ?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            stmt.setInt(1, id);
            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next() ? mapear(rs) : null;
            }
        }
    }

    public boolean cpfExiste(String cpf) throws SQLException {
        return cpfExiste(cpf, null);
    }

    public boolean cpfExiste(String cpf, Integer idIgnorado) throws SQLException {
        String sql = idIgnorado == null
                ? "SELECT 1 FROM pacientes WHERE REPLACE(REPLACE(cpf, '.', ''), '-', '') = ? LIMIT 1"
                : "SELECT 1 FROM pacientes WHERE REPLACE(REPLACE(cpf, '.', ''), '-', '') = ? AND id <> ? LIMIT 1";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            stmt.setString(1, cpf.replaceAll("\\D", ""));
            if (idIgnorado != null) {
                stmt.setInt(2, idIgnorado);
            }

            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next();
            }
        }
    }

    public Paciente atualizarComRetorno(Paciente paciente) throws SQLException {
        String sql = "UPDATE pacientes SET nome=?, cpf=?, data_nascimento=?, sexo=?, telefone=?, email=?, endereco=?, cidade=?, estado=?, cep=?, convenio=?, observacoes=? WHERE id=?";

        try (Connection conexao = Conexao.getConnection();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            preencherDados(stmt, paciente);
            stmt.setInt(13, paciente.getId());
            return stmt.executeUpdate() == 0 ? null : paciente;
        }
    }

    public void atualizar(Paciente paciente) {
        try {
            atualizarComRetorno(paciente);
        } catch (SQLException e) {
            System.err.println("Erro ao atualizar paciente: " + e.getMessage());
        }
    }

    public boolean excluirComRetorno(int id) throws SQLException {
        String sql = "DELETE FROM pacientes WHERE id = ?";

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
            System.err.println("Erro ao excluir paciente: " + e.getMessage());
        }
    }

    private void preencherDados(PreparedStatement stmt, Paciente paciente) throws SQLException {
        stmt.setString(1, paciente.getNome());
        stmt.setString(2, paciente.getCpf());
        if (paciente.getDataNascimento() == null) {
            stmt.setNull(3, Types.DATE);
        } else {
            stmt.setDate(3, Date.valueOf(paciente.getDataNascimento()));
        }
        stmt.setString(4, paciente.getSexo());
        stmt.setString(5, paciente.getTelefone());
        stmt.setString(6, paciente.getEmail());
        stmt.setString(7, paciente.getEndereco());
        stmt.setString(8, paciente.getCidade());
        stmt.setString(9, paciente.getEstado());
        stmt.setString(10, paciente.getCep());
        stmt.setString(11, paciente.getConvenio());
        stmt.setString(12, paciente.getObservacoes());
    }

    private Paciente mapear(ResultSet rs) throws SQLException {
        Paciente paciente = new Paciente();
        paciente.setId(rs.getInt("id"));
        paciente.setNome(rs.getString("nome"));
        paciente.setCpf(rs.getString("cpf"));
        paciente.setTelefone(rs.getString("telefone"));
        paciente.setEmail(rs.getString("email"));
        paciente.setEndereco(rs.getString("endereco"));
        Date dataNascimento = rs.getDate("data_nascimento");
        if (dataNascimento != null) {
            paciente.setDataNascimento(dataNascimento.toLocalDate());
        }
        paciente.setSexo(rs.getString("sexo"));
        paciente.setCidade(rs.getString("cidade"));
        paciente.setEstado(rs.getString("estado"));
        paciente.setCep(rs.getString("cep"));
        paciente.setConvenio(rs.getString("convenio"));
        paciente.setObservacoes(rs.getString("observacoes"));
        return paciente;
    }
}
