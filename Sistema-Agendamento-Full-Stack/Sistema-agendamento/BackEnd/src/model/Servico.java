package src.model;
public class Servico {
    // Atributos

    private int id;

    private String nome;

    private String especialidade;

    private String descricao;

    private String categoria;

    private int duracao;

    private double valor;

    private String status;

    // Construtores

    public Servico() {

    }

    public Servico(int id, String nome, String especialidade,
                   int duracao, double valor) {

        this.id = id;
        this.nome = nome;
        this.especialidade = especialidade;
        this.duracao = duracao;
        this.valor = valor;

    }

    // Getters

    public int getId() {
        return id;
    }

    public String getNome() {
        return nome;
    }

    public String getEspecialidade() {
        return categoria != null ? categoria : especialidade;
    }

    public String getDescricao() {
        return descricao;
    }

    public String getCategoria() {
        return categoria != null ? categoria : especialidade;
    }

    public int getDuracao() {
        return duracao;
    }

    public double getValor() {
        return valor;
    }

    public String getStatus() {
        return status;
    }

    // Setters

    public void setId(int id) {
        this.id = id;
    }

    public void setNome(String nome) {
        this.nome = nome;
    }

    public void setEspecialidade(String especialidade) {
        this.especialidade = especialidade;
        this.categoria = especialidade;
    }

    public void setDescricao(String descricao) {
        this.descricao = descricao;
    }

    public void setCategoria(String categoria) {
        this.categoria = categoria;
        this.especialidade = categoria;
    }

    public void setDuracao(int duracao) {
        this.duracao = duracao;
    }

    public void setValor(double valor) {
        this.valor = valor;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    // toString

    @Override
    public String toString() {

        return "Servico{" +
                "id=" + id +
                ", nome='" + nome + '\'' +
                ", categoria='" + getCategoria() + '\'' +
                ", duracao=" + duracao +
                ", valor=" + valor +
                ", status='" + status + '\'' +
                '}';

    }

}
