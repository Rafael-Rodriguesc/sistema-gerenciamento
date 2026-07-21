package src.model;
public class Servico {
    // Atributos

    private int id;

    private String nome;

    private String especialidade;

    private int duracao;

    private double valor;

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
        return especialidade;
    }

    public int getDuracao() {
        return duracao;
    }

    public double getValor() {
        return valor;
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
    }

    public void setDuracao(int duracao) {
        this.duracao = duracao;
    }

    public void setValor(double valor) {
        this.valor = valor;
    }

    // toString

    @Override
    public String toString() {

        return "Servico{" +
                "id=" + id +
                ", nome='" + nome + '\'' +
                ", especialidade='" + especialidade + '\'' +
                ", duracao=" + duracao +
                ", valor=" + valor +
                '}';

    }

}
