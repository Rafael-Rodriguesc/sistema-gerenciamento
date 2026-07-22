package src.api;

import src.dao.AgendamentoDAO;
import src.model.Agendamento;
import src.model.Medico;
import src.model.Paciente;
import src.model.Servico;

import java.sql.SQLException;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

final class AgendamentoController extends ControllerSupport implements RecursoController {

    private final AgendamentoDAO agendamentoDAO = new AgendamentoDAO();
    private final AgendamentoService agendamentoService = new AgendamentoService();

    @Override
    public ApiResponse listar() throws SQLException {
        List<Map<String, Object>> resposta = new ArrayList<>();
        for (Agendamento agendamento : agendamentoDAO.listarTodos()) {
            resposta.add(paraMapa(agendamento));
        }
        return new ApiResponse(200, resposta);
    }

    @Override
    public ApiResponse buscar(int id) throws SQLException {
        Agendamento agendamento = agendamentoDAO.buscarPorIdComRetorno(id);
        return agendamento == null ? naoEncontrado("Agendamento") : new ApiResponse(200, paraMapa(agendamento));
    }

    @Override
    public ApiResponse criar(Map<String, String> dados) throws SQLException {
        Map<String, String> erros = new LinkedHashMap<>();
        Agendamento agendamento = montar(dados, erros);
        erros.putAll(agendamentoService.validar(agendamento, null));
        if (!erros.isEmpty()) {
            return validacao(erros);
        }

        return sucesso(201, "Agendamento salvo com sucesso.", paraMapa(agendamentoDAO.cadastrarComRetorno(agendamento)));
    }

    @Override
    public ApiResponse atualizar(int id, Map<String, String> dados) throws SQLException {
        if (agendamentoDAO.buscarPorIdComRetorno(id) == null) {
            return naoEncontrado("Agendamento");
        }

        Map<String, String> erros = new LinkedHashMap<>();
        Agendamento agendamento = montar(dados, erros);
        agendamento.setId(id);
        erros.putAll(agendamentoService.validar(agendamento, id));
        if (!erros.isEmpty()) {
            return validacao(erros);
        }

        return sucesso(200, "Agendamento atualizado com sucesso.", paraMapa(agendamentoDAO.atualizarComRetorno(agendamento)));
    }

    @Override
    public ApiResponse excluir(int id) throws SQLException {
        return agendamentoDAO.excluirComRetorno(id)
                ? new ApiResponse(204, null)
                : naoEncontrado("Agendamento");
    }

    private Agendamento montar(Map<String, String> dados, Map<String, String> erros) {
        Paciente paciente = new Paciente();
        paciente.setId(inteiro(dados, "pacienteId", erros));
        Medico medico = new Medico();
        medico.setId(inteiro(dados, "medicoId", erros));
        Servico servico = new Servico();
        servico.setId(inteiro(dados, "servicoId", erros));

        LocalDate dataAgendamento = data(dados, "data", erros);
        LocalTime horarioAgendamento = horario(dados, "horario", erros);

        Agendamento agendamento = new Agendamento();
        agendamento.setPaciente(paciente);
        agendamento.setMedico(medico);
        agendamento.setServico(servico);
        agendamento.setData(dataAgendamento);
        agendamento.setHorario(horarioAgendamento);
        agendamento.setStatus(texto(dados, "status"));
        agendamento.setObservacoes(texto(dados, "observacoes"));
        return agendamento;
    }

    private Map<String, Object> paraMapa(Agendamento agendamento) {
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("id", agendamento.getId());
        dados.put("pacienteId", agendamento.getPaciente().getId());
        dados.put("pacienteNome", agendamento.getPaciente().getNome());
        dados.put("medicoId", agendamento.getMedico().getId());
        dados.put("medicoNome", agendamento.getMedico().getNome());
        dados.put("especialidade", agendamento.getMedico().getEspecialidade());
        dados.put("servicoId", agendamento.getServico().getId());
        dados.put("servicoNome", agendamento.getServico().getNome());
        dados.put("data", agendamento.getData().toString());
        dados.put("horario", agendamento.getHorario().toString());
        dados.put("status", agendamento.getStatus());
        dados.put("observacoes", agendamento.getObservacoes());
        return dados;
    }
}
