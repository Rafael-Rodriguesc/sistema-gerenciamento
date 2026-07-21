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
import java.sql.Time;
import java.util.ArrayList;
import java.util.List;
public class AgendamentoDAO {
    // Cadastrar Agendamento

    public void cadastrar(Agendamento agendamento) {

        String sql = "INSERT INTO agendamentos " +
                "(paciente_id, medico_id, servico_id, data, horario, status) " +
                "VALUES (?, ?, ?, ?, ?, ?)";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setInt(1, agendamento.getPaciente().getId());
            stmt.setInt(2, agendamento.getMedico().getId());
            stmt.setInt(3, agendamento.getServico().getId());

            stmt.setDate(4, Date.valueOf(agendamento.getData()));
            stmt.setTime(5, Time.valueOf(agendamento.getHorario()));

            stmt.setString(6, agendamento.getStatus());

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Agendamento cadastrado com sucesso!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }

    // Listar Agendamentos

    public List<Agendamento> listar() {

        List<Agendamento> lista = new ArrayList<>();

        String sql =
                "SELECT * FROM agendamentos " +
                "INNER JOIN pacientes ON pacientes.id = agendamentos.paciente_id " +
                "INNER JOIN medicos ON medicos.id = agendamentos.medico_id " +
                "INNER JOIN servicos ON servicos.id = agendamentos.servico_id";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            ResultSet rs = stmt.executeQuery();

            while (rs.next()) {

                Paciente paciente = new Paciente();

                paciente.setId(rs.getInt("paciente_id"));
                paciente.setNome(rs.getString("pacientes.nome"));

                Medico medico = new Medico();

                medico.setId(rs.getInt("medico_id"));
                medico.setNome(rs.getString("medicos.nome"));

                Servico servico = new Servico();

                servico.setId(rs.getInt("servico_id"));
                servico.setNome(rs.getString("servicos.nome"));

                Agendamento agendamento = new Agendamento();

                agendamento.setId(rs.getInt("agendamentos.id"));
                agendamento.setPaciente(paciente);
                agendamento.setMedico(medico);
                agendamento.setServico(servico);

                agendamento.setData(
                        rs.getDate("data").toLocalDate()
                );

                agendamento.setHorario(
                        rs.getTime("horario").toLocalTime()
                );

                agendamento.setStatus(
                        rs.getString("status")
                );

                lista.add(agendamento);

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

    public Agendamento buscarPorId(int id) {

        List<Agendamento> lista = listar();

        for (Agendamento agendamento : lista) {

            if (agendamento.getId() == id) {

                return agendamento;

            }

        }

        return null;

    }

    // Atualizar Status

    public void atualizarStatus(int id, String status) {

        String sql =
                "UPDATE agendamentos SET status=? WHERE id=?";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt =
                    conexao.prepareStatement(sql);

            stmt.setString(1, status);

            stmt.setInt(2, id);

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Status atualizado!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }

    // Excluir Agendamento

    public void excluir(int id) {

        String sql =
                "DELETE FROM agendamentos WHERE id=?";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt =
                    conexao.prepareStatement(sql);

            stmt.setInt(1, id);

            stmt.executeUpdate();

            stmt.close();
            conexao.close();

            System.out.println("Agendamento removido!");

        } catch (SQLException e) {

            e.printStackTrace();

        }

    }
}
