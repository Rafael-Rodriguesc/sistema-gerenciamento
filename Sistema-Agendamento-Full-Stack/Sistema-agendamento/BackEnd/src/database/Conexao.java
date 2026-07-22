package src.database;

import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;

public final class Conexao {
    private Conexao() {
    }

    public static Connection getConnection() throws SQLException {
        try {
            Class.forName("com.mysql.cj.jdbc.Driver");
        } catch (ClassNotFoundException e) {
            throw new SQLException("Driver JDBC do MySQL nao encontrado. Inclua o MySQL Connector/J no classpath.", e);
        }

        try {
            return DriverManager.getConnection(
                    valorObrigatorio("BIOCLIN_DB_URL"),
                    valorObrigatorio("BIOCLIN_DB_USER"),
                    senha()
            );
        } catch (SQLException e) {
            throw new SQLException("Nao foi possivel conectar ao MySQL. Verifique BIOCLIN_DB_URL, BIOCLIN_DB_USER e BIOCLIN_DB_PASSWORD.", e);
        }
    }

    private static String senha() {
        String valor = System.getenv("BIOCLIN_DB_PASSWORD");
        return valor == null ? "" : valor;
    }

    private static String valorObrigatorio(String nome) throws SQLException {
        String valor = System.getenv(nome);
        if (valor == null || valor.trim().isEmpty()) {
            throw new SQLException("Defina a variavel de ambiente " + nome + " antes de iniciar a API.");
        }
        return valor;
    }
}
