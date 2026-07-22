package src.api;

import src.dao.MedicoDAO;
import src.model.Medico;
import src.util.Validacoes;

import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

final class MedicoController extends ControllerSupport implements RecursoController {

    private final MedicoDAO medicoDAO = new MedicoDAO();

    @Override
    public ApiResponse listar() throws SQLException {
        List<Map<String, Object>> resposta = new ArrayList<>();
        for (Medico medico : medicoDAO.listarTodos()) {
            resposta.add(paraMapa(medico));
        }
        return new ApiResponse(200, resposta);
    }

    @Override
    public ApiResponse buscar(int id) throws SQLException {
        Medico medico = medicoDAO.buscarPorIdComRetorno(id);
        return medico == null ? naoEncontrado("Médico") : new ApiResponse(200, paraMapa(medico));
    }

    @Override
    public ApiResponse criar(Map<String, String> dados) throws SQLException {
        Map<String, String> erros = new LinkedHashMap<>();
        Medico medico = montar(dados, erros);
        validar(medico, erros);

        if (erros.isEmpty() && medicoDAO.crmExiste(medico.getCrm())) {
            erros.put("crm", "CRM já cadastrado.");
        }
        if (!erros.isEmpty()) {
            return validacao(erros);
        }

        return sucesso(201, "Médico salvo com sucesso.", paraMapa(medicoDAO.cadastrarComRetorno(medico)));
    }

    @Override
    public ApiResponse atualizar(int id, Map<String, String> dados) throws SQLException {
        if (medicoDAO.buscarPorIdComRetorno(id) == null) {
            return naoEncontrado("Médico");
        }

        Map<String, String> erros = new LinkedHashMap<>();
        Medico medico = montar(dados, erros);
        medico.setId(id);
        validar(medico, erros);

        if (erros.isEmpty() && medicoDAO.crmExiste(medico.getCrm(), id)) {
            erros.put("crm", "CRM já cadastrado.");
        }
        if (!erros.isEmpty()) {
            return validacao(erros);
        }

        return sucesso(200, "Médico atualizado com sucesso.", paraMapa(medicoDAO.atualizarComRetorno(medico)));
    }

    @Override
    public ApiResponse excluir(int id) throws SQLException {
        return medicoDAO.excluirComRetorno(id)
                ? new ApiResponse(204, null)
                : naoEncontrado("Médico");
    }

    private Medico montar(Map<String, String> dados, Map<String, String> erros) {
        Medico medico = new Medico();
        medico.setNome(texto(dados, "nome"));
        medico.setCrm(texto(dados, "crm"));
        medico.setEspecialidade(texto(dados, "especialidade"));
        medico.setTelefone(texto(dados, "telefone"));
        medico.setEmail(texto(dados, "email"));
        medico.setHorarioAtendimento(texto(dados, "horarioAtendimento"));
        medico.setValorConsulta(decimal(dados, "valorConsulta", erros));
        medico.setObservacoes(texto(dados, "observacoes"));
        return medico;
    }

    private void validar(Medico medico, Map<String, String> erros) {
        obrigatorio(erros, "nome", medico.getNome(), "Informe o nome.");
        obrigatorio(erros, "crm", medico.getCrm(), "Informe o CRM.");
        obrigatorio(erros, "especialidade", medico.getEspecialidade(), "Informe a especialidade.");
        obrigatorio(erros, "telefone", medico.getTelefone(), "Informe o telefone.");
        obrigatorio(erros, "email", medico.getEmail(), "Informe o email.");
        obrigatorio(erros, "horarioAtendimento", medico.getHorarioAtendimento(), "Informe o horário de atendimento.");

        if (!Validacoes.validarTelefone(medico.getTelefone())) {
            erros.put("telefone", "Informe um telefone válido com DDD.");
        }
        if (!Validacoes.validarEmail(medico.getEmail())) {
            erros.put("email", "Informe um email válido.");
        }
    }

    private Map<String, Object> paraMapa(Medico medico) {
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("id", medico.getId());
        dados.put("nome", medico.getNome());
        dados.put("crm", medico.getCrm());
        dados.put("especialidade", medico.getEspecialidade());
        dados.put("telefone", medico.getTelefone());
        dados.put("email", medico.getEmail());
        dados.put("horarioAtendimento", medico.getHorarioAtendimento());
        dados.put("valorConsulta", medico.getValorConsulta());
        dados.put("observacoes", medico.getObservacoes());
        return dados;
    }
}
