package src.api;

import src.util.Validacoes;

import java.time.LocalDate;
import java.time.LocalTime;
import java.time.format.DateTimeParseException;
import java.util.LinkedHashMap;
import java.util.Map;

abstract class ControllerSupport {

    protected String texto(Map<String, String> dados, String campo) {
        return dados.getOrDefault(campo, "").trim();
    }

    protected void obrigatorio(Map<String, String> erros, String campo, String valor, String mensagem) {
        if (Validacoes.campoVazio(valor)) {
            erros.put(campo, mensagem);
        }
    }

    protected LocalDate data(Map<String, String> dados, String campo, Map<String, String> erros) {
        String valor = texto(dados, campo);
        if (valor.isEmpty()) {
            erros.put(campo, "Informe uma data.");
            return null;
        }

        try {
            return LocalDate.parse(valor);
        } catch (DateTimeParseException e) {
            erros.put(campo, "Informe uma data válida.");
            return null;
        }
    }

    protected LocalTime horario(Map<String, String> dados, String campo, Map<String, String> erros) {
        String valor = texto(dados, campo);
        if (valor.isEmpty()) {
            erros.put(campo, "Informe um horário.");
            return null;
        }

        try {
            return LocalTime.parse(valor);
        } catch (DateTimeParseException e) {
            erros.put(campo, "Informe um horário válido.");
            return null;
        }
    }

    protected int inteiro(Map<String, String> dados, String campo, Map<String, String> erros) {
        String valor = texto(dados, campo);
        try {
            int numero = Integer.parseInt(valor);
            if (numero <= 0) {
                throw new NumberFormatException();
            }
            return numero;
        } catch (NumberFormatException e) {
            erros.put(campo, "Selecione um registro válido.");
            return 0;
        }
    }

    protected double decimal(Map<String, String> dados, String campo, Map<String, String> erros) {
        String valor = texto(dados, campo);
        try {
            double numero = Double.parseDouble(valor.replace(',', '.'));
            if (numero <= 0) {
                throw new NumberFormatException();
            }
            return numero;
        } catch (NumberFormatException e) {
            erros.put(campo, "Informe um valor maior que zero.");
            return 0;
        }
    }

    protected ApiResponse validacao(Map<String, String> erros) {
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("message", "Revise os campos destacados.");
        resposta.put("errors", erros);
        return new ApiResponse(400, resposta);
    }

    protected ApiResponse naoEncontrado(String recurso) {
        return new ApiResponse(404, mensagem(recurso + " não encontrado."));
    }

    protected ApiResponse sucesso(int status, String mensagem, Object data) {
        Map<String, Object> resposta = mensagem(mensagem);
        resposta.put("data", data);
        return new ApiResponse(status, resposta);
    }

    protected Map<String, Object> mensagem(String texto) {
        Map<String, Object> resposta = new LinkedHashMap<>();
        resposta.put("message", texto);
        return resposta;
    }
}
