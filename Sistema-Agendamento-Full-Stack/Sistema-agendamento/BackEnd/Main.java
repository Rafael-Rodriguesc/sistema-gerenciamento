import src.api.ApiServer;

import java.io.IOException;

public class Main {
    public static void main(String[] args) {
        try {
            ApiServer.iniciar();
        } catch (IOException e) {
            System.err.println("Nao foi possivel iniciar a API BioClin: " + e.getMessage());
        }
    }
}
