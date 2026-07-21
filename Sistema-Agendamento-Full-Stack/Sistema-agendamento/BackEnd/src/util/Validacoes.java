package src.util;
import java.time.LocalDate;
import java.util.regex.Pattern;

public class Validacoes {
    
    // Verifica se um texto está vazio ou nulo
    public static boolean campoVazio(String texto) {
        return texto == null || texto.trim().isEmpty();
    }


    // Validação simples de e-mail
    public static boolean validarEmail(String email) {

        if (campoVazio(email)) {
            return false;
        }

        String regex = "^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+$";

        return Pattern.matches(regex, email);
    }


    // Validação de CPF (apenas verifica formato)
    public static boolean validarCPF(String cpf) {

        if (campoVazio(cpf)) {
            return false;
        }

        cpf = cpf.replace(".", "").replace("-", "");

        return cpf.matches("\\d{11}");
    }


    // Validação de telefone brasileiro
    public static boolean validarTelefone(String telefone) {

        if (campoVazio(telefone)) {
            return false;
        }

        telefone = telefone.replace("(", "")
                           .replace(")", "")
                           .replace("-", "")
                           .replace(" ", "");

        return telefone.matches("\\d{10,11}");
    }


    // Verifica se a data não está no passado
    public static boolean validarData(LocalDate data) {

        if (data == null) {
            return false;
        }

        return !data.isBefore(LocalDate.now());
    }


    // Validação de nome
    public static boolean validarNome(String nome) {

        if (campoVazio(nome)) {
            return false;
        }

        return nome.matches("[A-Za-zÀ-ÿ ]+");
    }


    // Validação de senha simples
    public static boolean validarSenha(String senha) {

        if (campoVazio(senha)) {
            return false;
        }

        return senha.length() >= 6;
    }
}
