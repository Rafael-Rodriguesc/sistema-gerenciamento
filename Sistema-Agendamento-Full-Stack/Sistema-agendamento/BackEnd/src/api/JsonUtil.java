package src.api;

import java.util.Iterator;
import java.util.LinkedHashMap;
import java.util.Map;

final class JsonUtil {

    private JsonUtil() {
    }

    static Map<String, String> lerObjeto(String conteudo) {
        return new Leitor(conteudo).lerObjeto();
    }

    static String paraJson(Object valor) {
        if (valor == null) {
            return "null";
        }

        if (valor instanceof Number || valor instanceof Boolean) {
            return String.valueOf(valor);
        }

        if (valor instanceof Map<?, ?>) {
            StringBuilder json = new StringBuilder("{");
            Iterator<? extends Map.Entry<?, ?>> iterator = ((Map<?, ?>) valor).entrySet().iterator();

            while (iterator.hasNext()) {
                Map.Entry<?, ?> item = iterator.next();
                json.append(paraJson(String.valueOf(item.getKey())));
                json.append(':');
                json.append(paraJson(item.getValue()));

                if (iterator.hasNext()) {
                    json.append(',');
                }
            }

            return json.append('}').toString();
        }

        if (valor instanceof Iterable<?>) {
            StringBuilder json = new StringBuilder("[");
            Iterator<?> iterator = ((Iterable<?>) valor).iterator();

            while (iterator.hasNext()) {
                json.append(paraJson(iterator.next()));

                if (iterator.hasNext()) {
                    json.append(',');
                }
            }

            return json.append(']').toString();
        }

        return '"' + escapar(String.valueOf(valor)) + '"';
    }

    private static String escapar(String texto) {
        StringBuilder resultado = new StringBuilder();

        for (int indice = 0; indice < texto.length(); indice++) {
            char caractere = texto.charAt(indice);

            switch (caractere) {
                case '"':
                    resultado.append("\\\"");
                    break;
                case '\\':
                    resultado.append("\\\\");
                    break;
                case '\b':
                    resultado.append("\\b");
                    break;
                case '\f':
                    resultado.append("\\f");
                    break;
                case '\n':
                    resultado.append("\\n");
                    break;
                case '\r':
                    resultado.append("\\r");
                    break;
                case '\t':
                    resultado.append("\\t");
                    break;
                default:
                    if (caractere < 32) {
                        resultado.append(String.format("\\u%04x", (int) caractere));
                    } else {
                        resultado.append(caractere);
                    }
            }
        }

        return resultado.toString();
    }

    private static final class Leitor {
        private final String conteudo;
        private int indice;

        private Leitor(String conteudo) {
            this.conteudo = conteudo == null ? "" : conteudo;
        }

        private Map<String, String> lerObjeto() {
            Map<String, String> valores = new LinkedHashMap<>();
            ignorarEspacos();
            esperar('{');
            ignorarEspacos();

            if (proximoE('}')) {
                indice++;
                return valores;
            }

            while (true) {
                ignorarEspacos();
                String chave = lerString();
                ignorarEspacos();
                esperar(':');
                ignorarEspacos();
                valores.put(chave, lerValor());
                ignorarEspacos();

                if (proximoE('}')) {
                    indice++;
                    break;
                }

                esperar(',');
            }

            ignorarEspacos();
            if (indice != conteudo.length()) {
                throw new IllegalArgumentException("JSON possui conteudo invalido.");
            }

            return valores;
        }

        private String lerValor() {
            if (proximoE('"')) {
                return lerString();
            }

            int inicio = indice;
            while (indice < conteudo.length()
                    && conteudo.charAt(indice) != ','
                    && conteudo.charAt(indice) != '}') {
                indice++;
            }

            String valor = conteudo.substring(inicio, indice).trim();
            if (valor.isEmpty() || valor.startsWith("{") || valor.startsWith("[")) {
                throw new IllegalArgumentException("JSON deve conter apenas campos simples.");
            }

            return "null".equals(valor) ? "" : valor;
        }

        private String lerString() {
            esperar('"');
            StringBuilder valor = new StringBuilder();

            while (indice < conteudo.length()) {
                char caractere = conteudo.charAt(indice++);

                if (caractere == '"') {
                    return valor.toString();
                }

                if (caractere != '\\') {
                    valor.append(caractere);
                    continue;
                }

                if (indice >= conteudo.length()) {
                    throw new IllegalArgumentException("Sequencia de escape invalida.");
                }

                char escape = conteudo.charAt(indice++);
                switch (escape) {
                    case '"':
                    case '\\':
                    case '/':
                        valor.append(escape);
                        break;
                    case 'b':
                        valor.append('\b');
                        break;
                    case 'f':
                        valor.append('\f');
                        break;
                    case 'n':
                        valor.append('\n');
                        break;
                    case 'r':
                        valor.append('\r');
                        break;
                    case 't':
                        valor.append('\t');
                        break;
                    case 'u':
                        valor.append(lerUnicode());
                        break;
                    default:
                        throw new IllegalArgumentException("Sequencia de escape invalida.");
                }
            }

            throw new IllegalArgumentException("Texto JSON nao foi finalizado.");
        }

        private char lerUnicode() {
            if (indice + 4 > conteudo.length()) {
                throw new IllegalArgumentException("Unicode JSON invalido.");
            }

            String hexadecimal = conteudo.substring(indice, indice + 4);
            indice += 4;

            try {
                return (char) Integer.parseInt(hexadecimal, 16);
            } catch (NumberFormatException e) {
                throw new IllegalArgumentException("Unicode JSON invalido.");
            }
        }

        private void esperar(char esperado) {
            if (!proximoE(esperado)) {
                throw new IllegalArgumentException("JSON invalido.");
            }

            indice++;
        }

        private boolean proximoE(char esperado) {
            return indice < conteudo.length() && conteudo.charAt(indice) == esperado;
        }

        private void ignorarEspacos() {
            while (indice < conteudo.length() && Character.isWhitespace(conteudo.charAt(indice))) {
                indice++;
            }
        }
    }
}
