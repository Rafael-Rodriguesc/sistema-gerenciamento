package src.api;

import src.dao.PacienteDAO;
import src.model.Paciente;
import src.util.Validacoes;

import java.sql.SQLException;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

final class PacienteController extends ControllerSupport implements RecursoController {

    private final PacienteDAO pacienteDAO = new PacienteDAO();

    @Override
    public ApiResponse listar() throws SQLException {
        List<Map<String, Object>> resposta = new ArrayList<>();
        for (Paciente paciente : pacienteDAO.listarTodos()) {
            resposta.add(paraMapa(paciente));
        }
        return new ApiResponse(200, resposta);
    }

    @Override
    public ApiResponse buscar(int id) throws SQLException {
        Paciente paciente = pacienteDAO.buscarPorIdComRetorno(id);
        return paciente == null ? naoEncontrado("Paciente") : new ApiResponse(200, paraMapa(paciente));
    }

    @Override
    public ApiResponse criar(Map<String, String> dados) throws SQLException {
        Map<String, String> erros = new LinkedHashMap<>();
        Paciente paciente = montar(dados, erros);
        validar(paciente, erros);

        if (erros.isEmpty() && pacienteDAO.cpfExiste(paciente.getCpf())) {
            erros.put("cpf", "CPF já cadastrado.");
        }
        if (!erros.isEmpty()) {
            return validacao(erros);
        }

        return sucesso(201, "Paciente salvo com sucesso.", paraMapa(pacienteDAO.cadastrarComRetorno(paciente)));
    }

    @Override
    public ApiResponse atualizar(int id, Map<String, String> dados) throws SQLException {
        if (pacienteDAO.buscarPorIdComRetorno(id) == null) {
            return naoEncontrado("Paciente");
        }

        Map<String, String> erros = new LinkedHashMap<>();
        Paciente paciente = montar(dados, erros);
        paciente.setId(id);
        validar(paciente, erros);

        if (erros.isEmpty() && pacienteDAO.cpfExiste(paciente.getCpf(), id)) {
            erros.put("cpf", "CPF já cadastrado.");
        }
        if (!erros.isEmpty()) {
            return validacao(erros);
        }

        return sucesso(200, "Paciente atualizado com sucesso.", paraMapa(pacienteDAO.atualizarComRetorno(paciente)));
    }

    @Override
    public ApiResponse excluir(int id) throws SQLException {
        return pacienteDAO.excluirComRetorno(id)
                ? new ApiResponse(204, null)
                : naoEncontrado("Paciente");
    }

    private Paciente montar(Map<String, String> dados, Map<String, String> erros) {
        Paciente paciente = new Paciente();
        paciente.setNome(texto(dados, "nome"));
        paciente.setCpf(texto(dados, "cpf"));
        LocalDate dataNascimento = data(dados, "dataNascimento", erros);
        paciente.setDataNascimento(dataNascimento);
        paciente.setSexo(texto(dados, "sexo"));
        paciente.setTelefone(texto(dados, "telefone"));
        paciente.setEmail(texto(dados, "email"));
        paciente.setEndereco(texto(dados, "endereco"));
        paciente.setCidade(texto(dados, "cidade"));
        paciente.setEstado(texto(dados, "estado"));
        paciente.setCep(texto(dados, "cep"));
        paciente.setConvenio(texto(dados, "convenio"));
        paciente.setObservacoes(texto(dados, "observacoes"));
        return paciente;
    }

    private void validar(Paciente paciente, Map<String, String> erros) {
        obrigatorio(erros, "nome", paciente.getNome(), "Informe o nome completo.");
        obrigatorio(erros, "sexo", paciente.getSexo(), "Selecione o sexo.");
        obrigatorio(erros, "telefone", paciente.getTelefone(), "Informe o telefone.");
        obrigatorio(erros, "email", paciente.getEmail(), "Informe o email.");
        obrigatorio(erros, "endereco", paciente.getEndereco(), "Informe o endereço.");
        obrigatorio(erros, "cidade", paciente.getCidade(), "Informe a cidade.");
        obrigatorio(erros, "estado", paciente.getEstado(), "Selecione o estado.");
        obrigatorio(erros, "cep", paciente.getCep(), "Informe o CEP.");
        obrigatorio(erros, "convenio", paciente.getConvenio(), "Informe o convênio.");

        if (!Validacoes.validarCPF(paciente.getCpf())) {
            erros.put("cpf", "Informe um CPF válido.");
        }
        if (!Validacoes.validarTelefone(paciente.getTelefone())) {
            erros.put("telefone", "Informe um telefone válido com DDD.");
        }
        if (!Validacoes.validarEmail(paciente.getEmail())) {
            erros.put("email", "Informe um email válido.");
        }
        if (!paciente.getCep().replaceAll("\\D", "").matches("\\d{8}")) {
            erros.put("cep", "Informe um CEP válido.");
        }
    }

    private Map<String, Object> paraMapa(Paciente paciente) {
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("id", paciente.getId());
        dados.put("nome", paciente.getNome());
        dados.put("cpf", paciente.getCpf());
        dados.put("dataNascimento", paciente.getDataNascimento() == null ? null : paciente.getDataNascimento().toString());
        dados.put("sexo", paciente.getSexo());
        dados.put("telefone", paciente.getTelefone());
        dados.put("email", paciente.getEmail());
        dados.put("endereco", paciente.getEndereco());
        dados.put("cidade", paciente.getCidade());
        dados.put("estado", paciente.getEstado());
        dados.put("cep", paciente.getCep());
        dados.put("convenio", paciente.getConvenio());
        dados.put("observacoes", paciente.getObservacoes());
        return dados;
    }
}
