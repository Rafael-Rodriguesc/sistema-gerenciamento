package src.database;
import java.sql.Connection;
import java.sql.DriverManager;
import java.sql.SQLException;
public class Conexao {

    // Configurações do Banco de Dados

    private static final String URL =
            "jdbc:mysql://localhost:3306/BioClin";

    private static final String USUARIO = "root";

    private static final String SENHA = "";

    // Método de Conexão

    public static Connection getConnection() {

        Connection conexao = null;

        try {

            Class.forName("com.mysql.cj.jdbc.Driver");

            conexao = DriverManager.getConnection(
                    URL,
                    USUARIO,
                    SENHA
            );

            System.out.println("Conexão realizada com sucesso!");

        } catch (ClassNotFoundException e) {

            System.out.println("Driver JDBC não encontrado.");

            e.printStackTrace();

        } catch (SQLException e) {

            System.out.println("Erro ao conectar ao banco de dados.");

            e.printStackTrace();

        }

        return conexao;

    }
}
