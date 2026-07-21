package src.api;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;
import src.dao.MedicoDAO;
import src.dao.PacienteDAO;
import src.dao.ServicoDAO;
import src.model.Medico;
import src.model.Paciente;
import src.model.Servico;
import src.util.Validacoes;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

public class ApiServer {

    private static final int PORTA = 8080;

    private final PacienteDAO pacienteDAO = new PacienteDAO();
    private final MedicoDAO medicoDAO = new MedicoDAO();
    private final ServicoDAO servicoDAO = new ServicoDAO();

    public static void iniciar() throws IOException {
        ApiServer api = new ApiServer();
        HttpServer servidor = HttpServer.create(new InetSocketAddress(PORTA), 0);

        servidor.createContext("/pacientes", api::atenderPacientes);
        servidor.createContext("/medicos", api::atenderMedicos);
        servidor.createContext("/servicos", api::atenderServicos);
        servidor.setExecutor(null);
        servidor.start();

        System.out.println("API BioClin disponivel em http://localhost:" + PORTA);
    }

    private void atenderPacientes(HttpExchange troca) throws IOException {
        if (responderPreflight(troca)) {
            return;
        }

        if ("GET".equals(troca.getRequestMethod())) {
            try {
                List<Map<String, Object>> resposta = new ArrayList<>();
                for (Paciente paciente : pacienteDAO.listarTodos()) {
                    resposta.add(paraMapa(paciente));
                }
                responderJson(troca, 200, resposta);
            } catch (SQLException e) {
                responderErroInterno(troca, e);
            }
            return;
        }

        if (!"POST".equals(troca.getRequestMethod())) {
            responderMetodoNaoPermitido(troca);
            return;
        }

        try {
            Map<String, String> dados = JsonUtil.lerObjeto(lerCorpo(troca));
            Paciente paciente = criarPaciente(dados);
            Map<String, String> erros = validarPaciente(paciente);

            if (erros.isEmpty() && pacienteDAO.cpfExiste(paciente.getCpf())) {
                erros.put("cpf", "Ja existe um paciente cadastrado com este CPF.");
            }

            if (!erros.isEmpty()) {
                responderValidacao(troca, erros);
                return;
            }

            Paciente cadastrado = pacienteDAO.cadastrarComRetorno(paciente);
            Map<String, Object> resposta = new LinkedHashMap<>();
            resposta.put("message", "Paciente cadastrado com sucesso.");
            resposta.put("data", paraMapa(cadastrado));
            responderJson(troca, 201, resposta);
        } catch (IllegalArgumentException e) {
            responderJson(troca, 400, mensagem(e.getMessage()));
        } catch (SQLException e) {
            responderErroCadastro(troca, e, "cpf", "Nao foi possivel cadastrar o paciente.");
        }
    }

    private void atenderMedicos(HttpExchange troca) throws IOException {
        if (responderPreflight(troca)) {
            return;
        }

        if ("GET".equals(troca.getRequestMethod())) {
            try {
                List<Map<String, Object>> resposta = new ArrayList<>();
                for (Medico medico : medicoDAO.listarTodos()) {
                    resposta.add(paraMapa(medico));
                }
                responderJson(troca, 200, resposta);
            } catch (SQLException e) {
                responderErroInterno(troca, e);
            }
            return;
        }

        if (!"POST".equals(troca.getRequestMethod())) {
            responderMetodoNaoPermitido(troca);
            return;
        }

        try {
            Map<String, String> dados = JsonUtil.lerObjeto(lerCorpo(troca));
            Medico medico = criarMedico(dados);
            Map<String, String> erros = validarMedico(medico);

            if (erros.isEmpty() && medicoDAO.crmExiste(medico.getCrm())) {
                erros.put("crm", "Ja existe um medico cadastrado com este CRM.");
            }

            if (!erros.isEmpty()) {
                responderValidacao(troca, erros);
                return;
            }

            Medico cadastrado = medicoDAO.cadastrarComRetorno(medico);
            Map<String, Object> resposta = new LinkedHashMap<>();
            resposta.put("message", "Medico cadastrado com sucesso.");
            resposta.put("data", paraMapa(cadastrado));
            responderJson(troca, 201, resposta);
        } catch (IllegalArgumentException e) {
            responderJson(troca, 400, mensagem(e.getMessage()));
        } catch (SQLException e) {
            responderErroCadastro(troca, e, "crm", "Nao foi possivel cadastrar o medico.");
        }
    }

    private void atenderServicos(HttpExchange troca) throws IOException {
        if (responderPreflight(troca)) {
            return;
        }

        if ("GET".equals(troca.getRequestMethod())) {
            try {
                List<Map<String, Object>> resposta = new ArrayList<>();
                for (Servico servico : servicoDAO.listarTodos()) {
                    resposta.add(paraMapa(servico));
                }
                responderJson(troca, 200, resposta);
            } catch (SQLException e) {
                responderErroInterno(troca, e);
            }
            return;
        }

        if (!"POST".equals(troca.getRequestMethod())) {
            responderMetodoNaoPermitido(troca);
            return;
        }

        try {
            Map<String, String> dados = JsonUtil.lerObjeto(lerCorpo(troca));
            Servico servico = criarServico(dados);
            Map<String, String> erros = validarServico(servico);

            if (!erros.isEmpty()) {
                responderValidacao(troca, erros);
                return;
            }

            Servico cadastrado = servicoDAO.cadastrarComRetorno(servico);
            Map<String, Object> resposta = new LinkedHashMap<>();
            resposta.put("message", "Servico cadastrado com sucesso.");
            resposta.put("data", paraMapa(cadastrado));
            responderJson(troca, 201, resposta);
        } catch (IllegalArgumentException e) {
            responderJson(troca, 400, mensagem(e.getMessage()));
        } catch (SQLException e) {
            responderErroCadastro(troca, e, null, "Nao foi possivel cadastrar o servico.");
        }
    }

    private Paciente criarPaciente(Map<String, String> dados) {
        Paciente paciente = new Paciente();
        paciente.setNome(texto(dados, "nome"));
        paciente.setCpf(texto(dados, "cpf"));
        paciente.setDataNascimento(lerData(texto(dados, "dataNascimento")));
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

    private Medico criarMedico(Map<String, String> dados) {
        Medico medico = new Medico();
        medico.setNome(texto(dados, "nome"));
        medico.setCrm(texto(dados, "crm"));
        medico.setEspecialidade(texto(dados, "especialidade"));
        medico.setTelefone(texto(dados, "telefone"));
        medico.setEmail(texto(dados, "email"));
        medico.setHorarioAtendimento(texto(dados, "horarioAtendimento"));
        medico.setValorConsulta(lerNumero(texto(dados, "valorConsulta")));
        medico.setObservacoes(texto(dados, "observacoes"));
        return medico;
    }

    private Servico criarServico(Map<String, String> dados) {
        Servico servico = new Servico();
        servico.setNome(texto(dados, "nome"));
        servico.setDescricao(texto(dados, "descricao"));
        servico.setValor(lerNumero(texto(dados, "valor")));
        servico.setDuracao(lerInteiro(texto(dados, "duracao")));
        servico.setCategoria(texto(dados, "categoria"));
        servico.setStatus(texto(dados, "status"));
        return servico;
    }

    private Map<String, String> validarPaciente(Paciente paciente) {
        Map<String, String> erros = new LinkedHashMap<>();
        validarObrigatorio(erros, "nome", paciente.getNome(), "Informe o nome completo.");
        validarObrigatorio(erros, "dataNascimento", paciente.getDataNascimento(), "Informe a data de nascimento.");
        validarObrigatorio(erros, "sexo", paciente.getSexo(), "Selecione o sexo.");
        validarObrigatorio(erros, "telefone", paciente.getTelefone(), "Informe o telefone.");
        validarObrigatorio(erros, "email", paciente.getEmail(), "Informe o email.");
        validarObrigatorio(erros, "endereco", paciente.getEndereco(), "Informe o endereco.");
        validarObrigatorio(erros, "cidade", paciente.getCidade(), "Informe a cidade.");
        validarObrigatorio(erros, "estado", paciente.getEstado(), "Selecione o estado.");
        validarObrigatorio(erros, "cep", paciente.getCep(), "Informe o CEP.");
        validarObrigatorio(erros, "convenio", paciente.getConvenio(), "Informe o convenio.");

        if (!Validacoes.validarCPF(paciente.getCpf())) {
            erros.put("cpf", "Informe um CPF valido.");
        }

        if (!Validacoes.validarTelefone(paciente.getTelefone())) {
            erros.put("telefone", "Informe um telefone valido com DDD.");
        }

        if (!Validacoes.validarEmail(paciente.getEmail())) {
            erros.put("email", "Informe um email valido.");
        }

        if (!paciente.getCep().replaceAll("\\D", "").matches("\\d{8}")) {
            erros.put("cep", "Informe um CEP valido.");
        }

        return erros;
    }

    private Map<String, String> validarMedico(Medico medico) {
        Map<String, String> erros = new LinkedHashMap<>();
        validarObrigatorio(erros, "nome", medico.getNome(), "Informe o nome.");
        validarObrigatorio(erros, "crm", medico.getCrm(), "Informe o CRM.");
        validarObrigatorio(erros, "especialidade", medico.getEspecialidade(), "Informe a especialidade.");
        validarObrigatorio(erros, "telefone", medico.getTelefone(), "Informe o telefone.");
        validarObrigatorio(erros, "email", medico.getEmail(), "Informe o email.");
        validarObrigatorio(erros, "horarioAtendimento", medico.getHorarioAtendimento(), "Informe o horario de atendimento.");

        if (!Validacoes.validarTelefone(medico.getTelefone())) {
            erros.put("telefone", "Informe um telefone valido com DDD.");
        }

        if (!Validacoes.validarEmail(medico.getEmail())) {
            erros.put("email", "Informe um email valido.");
        }

        if (medico.getValorConsulta() <= 0) {
            erros.put("valorConsulta", "Informe um valor de consulta maior que zero.");
        }

        return erros;
    }

    private Map<String, String> validarServico(Servico servico) {
        Map<String, String> erros = new LinkedHashMap<>();
        validarObrigatorio(erros, "nome", servico.getNome(), "Informe o nome do servico.");
        validarObrigatorio(erros, "descricao", servico.getDescricao(), "Informe a descricao.");
        validarObrigatorio(erros, "categoria", servico.getCategoria(), "Informe a categoria.");
        validarObrigatorio(erros, "status", servico.getStatus(), "Selecione o status.");

        if (servico.getValor() <= 0) {
            erros.put("valor", "Informe um valor maior que zero.");
        }

        if (servico.getDuracao() <= 0) {
            erros.put("duracao", "Informe uma duracao maior que zero.");
        }

        if (!"Ativo".equals(servico.getStatus()) && !"Inativo".equals(servico.getStatus())) {
            erros.put("status", "Selecione um status valido.");
        }

        return erros;
    }

    private void validarObrigatorio(Map<String, String> erros, String campo, Object valor, String mensagem) {
        if (valor == null || (valor instanceof String && Validacoes.campoVazio((String) valor))) {
            erros.put(campo, mensagem);
        }
    }

    private LocalDate lerData(String valor) {
        if (Validacoes.campoVazio(valor)) {
            return null;
        }

        try {
            return LocalDate.parse(valor);
        } catch (DateTimeParseException e) {
            throw new IllegalArgumentException("Data de nascimento invalida.");
        }
    }

    private double lerNumero(String valor) {
        if (Validacoes.campoVazio(valor)) {
            return 0;
        }

        try {
            return Double.parseDouble(valor.replace(',', '.'));
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Informe um valor numerico valido.");
        }
    }

    private int lerInteiro(String valor) {
        if (Validacoes.campoVazio(valor)) {
            return 0;
        }

        try {
            return Integer.parseInt(valor);
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Informe uma duracao valida.");
        }
    }

    private String texto(Map<String, String> dados, String chave) {
        return dados.getOrDefault(chave, "").trim();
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

    private boolean responderPreflight(HttpExchange troca) throws IOException {
        adicionarCabecalhosCors(troca);

        if ("OPTIONS".equals(troca.getRequestMethod())) {
            troca.sendResponseHeaders(204, -1);
            troca.close();
            return true;
        }

        return false;
    }

    private void responderMetodoNaoPermitido(HttpExchange troca) throws IOException {
        responderJson(troca, 405, mensagem("Metodo nao permitido."));
    }

    private void responderValidacao(HttpExchange troca, Map<String, String> erros) throws IOException {
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("message", "Revise os campos destacados.");
        resposta.put("errors", erros);
        responderJson(troca, 400, resposta);
    }

    private void responderErroCadastro(HttpExchange troca, SQLException erro, String campo, String mensagem) throws IOException {
        if ("23000".equals(erro.getSQLState())) {
            Map<String, String> erros = new LinkedHashMap<>();
            if (campo != null) {
                erros.put(campo, "Este registro ja esta cadastrado.");
            }
            responderValidacao(troca, erros);
            return;
        }

        responderErroInterno(troca, erro, mensagem);
    }

    private void responderErroInterno(HttpExchange troca, Exception erro) throws IOException {
        responderErroInterno(troca, erro, "Nao foi possivel acessar o banco de dados.");
    }

    private void responderErroInterno(HttpExchange troca, Exception erro, String mensagem) throws IOException {
        System.err.println("Erro na API: " + erro.getMessage());
        responderJson(troca, 500, mensagem(mensagem));
    }

    private Map<String, Object> mensagem(String texto) {
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("message", texto == null ? "Solicitacao invalida." : texto);
        return resposta;
    }

    private String lerCorpo(HttpExchange troca) throws IOException {
        return new String(troca.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
    }

    private void responderJson(HttpExchange troca, int status, Object conteudo) throws IOException {
        adicionarCabecalhosCors(troca);
        byte[] resposta = JsonUtil.paraJson(conteudo).getBytes(StandardCharsets.UTF_8);
        troca.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        troca.sendResponseHeaders(status, resposta.length);
        troca.getResponseBody().write(resposta);
        troca.close();
    }

    private void adicionarCabecalhosCors(HttpExchange troca) {
        troca.getResponseHeaders().set("Access-Control-Allow-Origin", "*");
        troca.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
        troca.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
    }
}
