package src.api;

import src.dao.ServicoDAO;
import src.model.Servico;

import java.sql.SQLException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

final class ServicoController extends ControllerSupport implements RecursoController {

    private final ServicoDAO servicoDAO = new ServicoDAO();

    @Override
    public ApiResponse listar() throws SQLException {
        List<Map<String, Object>> resposta = new ArrayList<>();
        for (Servico servico : servicoDAO.listarTodos()) {
            resposta.add(paraMapa(servico));
        }
        return new ApiResponse(200, resposta);
    }

    @Override
    public ApiResponse buscar(int id) throws SQLException {
        Servico servico = servicoDAO.buscarPorIdComRetorno(id);
        return servico == null ? naoEncontrado("Serviço") : new ApiResponse(200, paraMapa(servico));
    }

    @Override
    public ApiResponse criar(Map<String, String> dados) throws SQLException {
        Map<String, String> erros = new LinkedHashMap<>();
        Servico servico = montar(dados, erros);
        validar(servico, erros);
        if (!erros.isEmpty()) {
            return validacao(erros);
        }

        return sucesso(201, "Serviço salvo com sucesso.", paraMapa(servicoDAO.cadastrarComRetorno(servico)));
    }

    @Override
    public ApiResponse atualizar(int id, Map<String, String> dados) throws SQLException {
        if (servicoDAO.buscarPorIdComRetorno(id) == null) {
            return naoEncontrado("Serviço");
        }

        Map<String, String> erros = new LinkedHashMap<>();
        Servico servico = montar(dados, erros);
        servico.setId(id);
        validar(servico, erros);
        if (!erros.isEmpty()) {
            return validacao(erros);
        }

        return sucesso(200, "Serviço atualizado com sucesso.", paraMapa(servicoDAO.atualizarComRetorno(servico)));
    }

    @Override
    public ApiResponse excluir(int id) throws SQLException {
        return servicoDAO.excluirComRetorno(id)
                ? new ApiResponse(204, null)
                : naoEncontrado("Serviço");
    }

    private Servico montar(Map<String, String> dados, Map<String, String> erros) {
        Servico servico = new Servico();
        servico.setNome(texto(dados, "nome"));
        servico.setDescricao(texto(dados, "descricao"));
        servico.setCategoria(texto(dados, "categoria"));
        servico.setDuracao(inteiro(dados, "duracao", erros));
        servico.setValor(decimal(dados, "valor", erros));
        servico.setStatus(texto(dados, "status"));
        return servico;
    }

    private void validar(Servico servico, Map<String, String> erros) {
        obrigatorio(erros, "nome", servico.getNome(), "Informe o nome do serviço.");
        obrigatorio(erros, "descricao", servico.getDescricao(), "Informe a descrição.");
        obrigatorio(erros, "categoria", servico.getCategoria(), "Informe a categoria.");
        if (!"Ativo".equals(servico.getStatus()) && !"Inativo".equals(servico.getStatus())) {
            erros.put("status", "Selecione um status válido.");
        }
    }

    private Map<String, Object> paraMapa(Servico servico) {
        Map<String, Object> dados = new LinkedHashMap<>();
        dados.put("id", servico.getId());
        dados.put("nome", servico.getNome());
        dados.put("descricao", servico.getDescricao());
        dados.put("categoria", servico.getCategoria());
        dados.put("duracao", servico.getDuracao());
        dados.put("valor", servico.getValor());
        dados.put("status", servico.getStatus());
        return dados;
    }
}
