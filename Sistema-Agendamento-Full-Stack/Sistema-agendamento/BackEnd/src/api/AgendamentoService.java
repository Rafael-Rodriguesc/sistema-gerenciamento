package src.api;

import src.dao.AgendamentoDAO;
import src.dao.MedicoDAO;
import src.dao.PacienteDAO;
import src.dao.ServicoDAO;
import src.model.Agendamento;

import java.sql.SQLException;
import java.time.LocalDate;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

final class AgendamentoService {

    private static final List<String> STATUS_VALIDOS = Arrays.asList("Agendado", "Confirmado", "Concluído", "Cancelado");

    private final PacienteDAO pacienteDAO = new PacienteDAO();
    private final MedicoDAO medicoDAO = new MedicoDAO();
    private final ServicoDAO servicoDAO = new ServicoDAO();
    private final AgendamentoDAO agendamentoDAO = new AgendamentoDAO();

    Map<String, String> validar(Agendamento agendamento, Integer idIgnorado) throws SQLException {
        Map<String, String> erros = new LinkedHashMap<>();

        if (agendamento.getPaciente() == null || agendamento.getPaciente().getId() <= 0
                || pacienteDAO.buscarPorIdComRetorno(agendamento.getPaciente().getId()) == null) {
            erros.put("pacienteId", "Selecione um paciente existente.");
        }

        if (agendamento.getMedico() == null || agendamento.getMedico().getId() <= 0
                || medicoDAO.buscarPorIdComRetorno(agendamento.getMedico().getId()) == null) {
            erros.put("medicoId", "Selecione um médico existente.");
        }

        if (agendamento.getServico() == null || agendamento.getServico().getId() <= 0
                || servicoDAO.buscarPorIdComRetorno(agendamento.getServico().getId()) == null) {
            erros.put("servicoId", "Selecione um serviço existente.");
        }

        if (agendamento.getData() == null) {
            erros.put("data", "Informe a data do agendamento.");
        } else if (agendamento.getData().isBefore(LocalDate.now())) {
            erros.put("data", "Não é permitido agendar em uma data passada.");
        }

        if (agendamento.getHorario() == null) {
            erros.put("horario", "Informe o horário do agendamento.");
        }

        if (!STATUS_VALIDOS.contains(agendamento.getStatus())) {
            erros.put("status", "Selecione um status válido.");
        }

        if (erros.isEmpty() && agendamentoDAO.horarioMedicoOcupado(
                agendamento.getMedico().getId(), agendamento.getData(), agendamento.getHorario(), idIgnorado)) {
            erros.put("horario", "Este médico já possui um agendamento nesse horário.");
        }

        return erros;
    }
}
