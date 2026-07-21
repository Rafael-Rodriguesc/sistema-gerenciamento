package src.dao;
import src.database.Conexao;
import java.sql.Connection;
import java.sql.PreparedStatement;
import java.sql.ResultSet;
import java.sql.SQLException;
public class UsuarioDAO {
    // Login

    public boolean realizarLogin(String email, String senha) {

        String sql = "SELECT * FROM usuarios WHERE email = ? AND senha = ?";

        try {

            Connection conexao = Conexao.getConnection();

            PreparedStatement stmt = conexao.prepareStatement(sql);

            stmt.setString(1, email);
            stmt.setString(2, senha);

            ResultSet rs = stmt.executeQuery();

            boolean encontrado = rs.next();

            rs.close();
            stmt.close();
            conexao.close();

            return encontrado;

        } catch (SQLException e) {

            System.out.println("Erro ao realizar login.");

            e.printStackTrace();

        }

        return false;

    }
}
