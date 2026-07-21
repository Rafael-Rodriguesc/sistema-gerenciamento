package src.model;

public class Usuario {
    // Atributos

    private int id;

    private String nome;

    private String email;

    private String telefone;

    private String senha;

    // Construtores

    public Usuario() {

    }

    public Usuario(int id, String nome, String email,
                   String telefone, String senha) {

        this.id = id;
        this.nome = nome;
        this.email = email;
        this.telefone = telefone;
        this.senha = senha;

    }

    // Getters

    public int getId() {

        return id;

    }

    public String getNome() {

        return nome;

    }

    public String getEmail() {

        return email;

    }

    public String getTelefone() {

        return telefone;

    }

    public String getSenha() {

        return senha;

    }

    // Setters

    public void setId(int id) {

        this.id = id;

    }

    public void setNome(String nome) {

        this.nome = nome;

    }

    public void setEmail(String email) {

        this.email = email;

    }

    public void setTelefone(String telefone) {

        this.telefone = telefone;

    }

    public void setSenha(String senha) {

        this.senha = senha;

    }

    // toString

    @Override
    public String toString() {

        return "Usuario{" +
                "id=" + id +
                ", nome='" + nome + '\'' +
                ", email='" + email + '\'' +
                ", telefone='" + telefone + '\'' +
                '}';

    }

}
