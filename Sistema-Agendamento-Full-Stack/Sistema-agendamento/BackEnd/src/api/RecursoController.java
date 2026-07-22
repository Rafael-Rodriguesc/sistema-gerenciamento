package src.api;

import java.sql.SQLException;
import java.util.Map;

interface RecursoController {
    ApiResponse listar() throws SQLException;

    ApiResponse buscar(int id) throws SQLException;

    ApiResponse criar(Map<String, String> dados) throws SQLException;

    ApiResponse atualizar(int id, Map<String, String> dados) throws SQLException;

    ApiResponse excluir(int id) throws SQLException;
}
