package src.dao;

import src.database.Conexao;
import src.model.Paciente;

import java.sql.Connection;
import java.sql.Date;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.sql.Statement;
import java.util.ArrayList;
import java.util.List;

public class PacienteDAO {

    public void cadastrar(Paciente paciente) {
        try {
            cadastrarComRetorno(paciente);
            System.out.println("Paciente cadastrado com sucesso!");
        } catch (SQLException e) {
            System.err.println("Erro ao cadastrar paciente: " + e.getMessage());
        }
    }

    public Paciente cadastrarComRetorno(Paciente paciente) throws SQLException {
        String sql = "INSERT INTO pacientes (nome, cpf, data_nascimento, sexo, telefone, email, endereco, cidade, estado, cep, convenio, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql, Statement.RETURN_GENERATED_KEYS)) {

            preencherParametrosCadastro(stmt, paciente);
            stmt.executeUpdate();

            try (ResultSet chaves = stmt.getGeneratedKeys()) {
                if (chaves.next()) {
                    paciente.setId(chaves.getInt(1));
                }
            }

            return paciente;
        }
    }

    public boolean cpfExiste(String cpf) throws SQLException {
        String sql = "SELECT 1 FROM pacientes WHERE REPLACE(REPLACE(cpf, '.', ''), '-', '') = ? LIMIT 1";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            stmt.setString(1, cpf.replaceAll("\\D", ""));

            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next();
            }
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
        String sql = "SELECT * FROM pacientes ORDER BY id DESC";
        List<Paciente> lista = new ArrayList<>();

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql);
             ResultSet rs = stmt.executeQuery()) {

            while (rs.next()) {
                lista.add(mapearPaciente(rs));
            }
        }

        return lista;
    }

    public Paciente buscarPorId(int id) {
        String sql = "SELECT * FROM pacientes WHERE id = ?";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            stmt.setInt(1, id);

            try (ResultSet rs = stmt.executeQuery()) {
                return rs.next() ? mapearPaciente(rs) : null;
            }
        } catch (SQLException e) {
            System.err.println("Erro ao buscar paciente: " + e.getMessage());
            return null;
        }
    }

    public void atualizar(Paciente paciente) {
        String sql = "UPDATE pacientes SET nome=?, cpf=?, data_nascimento=?, sexo=?, telefone=?, email=?, endereco=?, cidade=?, estado=?, cep=?, convenio=?, observacoes=? WHERE id=?";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            preencherParametrosCadastro(stmt, paciente);
            stmt.setInt(13, paciente.getId());
            stmt.executeUpdate();

            System.out.println("Paciente atualizado com sucesso!");
        } catch (SQLException e) {
            System.err.println("Erro ao atualizar paciente: " + e.getMessage());
        }
    }

    public void excluir(int id) {
        String sql = "DELETE FROM pacientes WHERE id=?";

        try (Connection conexao = abrirConexao();
             PreparedStatement stmt = conexao.prepareStatement(sql)) {

            stmt.setInt(1, id);
            stmt.executeUpdate();

            System.out.println("Paciente excluido com sucesso!");
        } catch (SQLException e) {
            System.err.println("Erro ao excluir paciente: " + e.getMessage());
        }
    }

    private void preencherParametrosCadastro(PreparedStatement stmt, Paciente paciente) throws SQLException {
        stmt.setString(1, paciente.getNome());
        stmt.setString(2, paciente.getCpf());

        if (paciente.getDataNascimento() == null) {
            stmt.setNull(3, java.sql.Types.DATE);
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

    private Paciente mapearPaciente(ResultSet rs) throws SQLException {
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

    private Connection abrirConexao() throws SQLException {
        Connection conexao = Conexao.getConnection();

        if (conexao == null) {
            throw new SQLException("Nao foi possivel conectar ao banco BioClin.");
        }

        return conexao;
    }
}
