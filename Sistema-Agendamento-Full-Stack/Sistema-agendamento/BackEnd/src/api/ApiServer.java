package src.api;

import com.sun.net.httpserver.HttpExchange;
import com.sun.net.httpserver.HttpServer;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.sql.SQLException;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.LinkedHashSet;
import java.util.Map;
import java.util.Set;

public final class ApiServer {

    private final Set<String> origensPermitidas;
    private final HttpServer servidor;

    private ApiServer(HttpServer servidor) {
        this.servidor = servidor;
        this.origensPermitidas = origensPermitidas();
    }

    public static void iniciar() throws IOException {
        int porta = porta();
        HttpServer servidor = HttpServer.create(new InetSocketAddress(porta), 0);
        ApiServer api = new ApiServer(servidor);

        api.registrar("/api/pacientes", new PacienteController());
        api.registrar("/api/medicos", new MedicoController());
        api.registrar("/api/servicos", new ServicoController());
        api.registrar("/api/agendamentos", new AgendamentoController());
        servidor.setExecutor(null);
        servidor.start();

        System.out.println("API BioClin iniciada em http://localhost:" + porta + "/api");
    }

    private void registrar(String caminhoBase, RecursoController controller) {
        servidor.createContext(caminhoBase, troca -> atender(troca, caminhoBase, controller));
    }

    private void atender(HttpExchange troca, String caminhoBase, RecursoController controller) throws IOException {
        if (!origemPermitida(troca)) {
            responderJson(troca, new ApiResponse(403, mensagem("Origem não autorizada.")));
            return;
        }

        adicionarCabecalhosCors(troca);
        if ("OPTIONS".equals(troca.getRequestMethod())) {
            troca.sendResponseHeaders(204, -1);
            troca.close();
            return;
        }

        try {
            Integer id = idDaRota(troca, caminhoBase);
            String metodo = troca.getRequestMethod();
            ApiResponse resposta;

            if ("GET".equals(metodo)) {
                resposta = id == null ? controller.listar() : controller.buscar(id);
            } else if ("POST".equals(metodo) && id == null) {
                resposta = controller.criar(lerJson(troca));
            } else if ("PUT".equals(metodo) && id != null) {
                resposta = controller.atualizar(id, lerJson(troca));
            } else if ("DELETE".equals(metodo) && id != null) {
                resposta = controller.excluir(id);
            } else {
                resposta = new ApiResponse(405, mensagem("Método não permitido para esta rota."));
            }

            responderJson(troca, resposta);
        } catch (IllegalArgumentException e) {
            responderJson(troca, new ApiResponse(400, mensagem(e.getMessage())));
        } catch (SQLException e) {
            System.err.println("Erro de banco na API: " + detalheErro(e));
            responderJson(troca, erroBanco(e));
        } catch (Exception e) {
            System.err.println("Erro não tratado na API: " + e.getMessage());
            responderJson(troca, new ApiResponse(500, mensagem("Erro interno ao processar a solicitação.")));
        }
    }

    private Map<String, String> lerJson(HttpExchange troca) throws IOException {
        String contentType = troca.getRequestHeaders().getFirst("Content-Type");
        if (contentType == null || !contentType.toLowerCase().startsWith("application/json")) {
            throw new IllegalArgumentException("Envie os dados no formato application/json.");
        }

        String conteudo = new String(troca.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        if (conteudo.trim().isEmpty()) {
            throw new IllegalArgumentException("O corpo da requisição não pode ficar vazio.");
        }

        return JsonUtil.lerObjeto(conteudo);
    }

    private Integer idDaRota(HttpExchange troca, String caminhoBase) {
        String caminho = troca.getRequestURI().getPath();
        String sufixo = caminho.substring(caminhoBase.length());

        if (sufixo.isEmpty() || "/".equals(sufixo)) {
            return null;
        }

        if (!sufixo.matches("/\\d+")) {
            throw new IllegalArgumentException("Rota inválida.");
        }

        try {
            int id = Integer.parseInt(sufixo.substring(1));
            if (id <= 0) {
                throw new NumberFormatException();
            }
            return id;
        } catch (NumberFormatException e) {
            throw new IllegalArgumentException("Identificador inválido.");
        }
    }

    private boolean origemPermitida(HttpExchange troca) {
        String origem = troca.getRequestHeaders().getFirst("Origin");
        return origem == null || origensPermitidas.contains(origem);
    }

    private void adicionarCabecalhosCors(HttpExchange troca) {
        String origem = troca.getRequestHeaders().getFirst("Origin");
        if (origem != null && origensPermitidas.contains(origem)) {
            troca.getResponseHeaders().set("Access-Control-Allow-Origin", origem);
            troca.getResponseHeaders().set("Vary", "Origin");
        }
        troca.getResponseHeaders().set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
        troca.getResponseHeaders().set("Access-Control-Allow-Headers", "Content-Type");
    }

    private void responderJson(HttpExchange troca, ApiResponse resposta) throws IOException {
        adicionarCabecalhosCors(troca);

        if (resposta.getStatus() == 204) {
            troca.sendResponseHeaders(204, -1);
            troca.close();
            return;
        }

        byte[] conteudo = JsonUtil.paraJson(resposta.getBody()).getBytes(StandardCharsets.UTF_8);
        troca.getResponseHeaders().set("Content-Type", "application/json; charset=UTF-8");
        troca.sendResponseHeaders(resposta.getStatus(), conteudo.length);
        troca.getResponseBody().write(conteudo);
        troca.close();
    }

    private ApiResponse erroBanco(SQLException erro) {
        String detalhe = detalheErro(erro).toLowerCase();

        if (detalhe.contains("driver jdbc") || detalhe.contains("com.mysql.cj.jdbc.driver")) {
            return new ApiResponse(500, mensagem("Driver JDBC do MySQL não encontrado. Inicie a API com o MySQL Connector/J."));
        }

        if (detalhe.contains("access denied") || detalhe.contains("conectar ao mysql")) {
            return new ApiResponse(500, mensagem("Erro ao conectar ao banco. Verifique as credenciais do MySQL configuradas para a API."));
        }

        if ("23000".equals(erro.getSQLState())) {
            return new ApiResponse(409, mensagem("A operação viola uma regra de integridade do banco de dados."));
        }

        return new ApiResponse(500, mensagem("Erro ao acessar o banco de dados."));
    }

    private String detalheErro(Throwable erro) {
        StringBuilder detalhe = new StringBuilder();
        Throwable atual = erro;
        while (atual != null) {
            detalhe.append(atual.getMessage()).append(' ');
            atual = atual.getCause();
        }
        return detalhe.toString();
    }

    private Map<String, Object> mensagem(String texto) {
        Map<String, Object> corpo = new LinkedHashMap<>();
        corpo.put("message", texto == null ? "Solicitação inválida." : texto);
        return corpo;
    }

    private static int porta() {
        String valor = System.getenv("BIOCLIN_API_PORT");
        if (valor == null || valor.trim().isEmpty()) {
            return 8080;
        }

        try {
            return Integer.parseInt(valor);
        } catch (NumberFormatException e) {
            throw new IllegalStateException("BIOCLIN_API_PORT deve ser numérica.");
        }
    }

    private static Set<String> origensPermitidas() {
        Set<String> origens = new LinkedHashSet<>(Arrays.asList(
                "http://localhost:5500",
                "http://127.0.0.1:5500"
        ));

        String configuracao = System.getenv("BIOCLIN_CORS_ORIGINS");
        if (configuracao != null && !configuracao.trim().isEmpty()) {
            Arrays.stream(configuracao.split(","))
                    .map(String::trim)
                    .filter(origem -> !origem.isEmpty())
                    .forEach(origens::add);
        }
        return origens;
    }
}
