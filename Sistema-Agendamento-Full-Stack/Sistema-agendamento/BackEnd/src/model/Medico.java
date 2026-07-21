package src.model;

public class Medico {

    // Atributos

    private int id;

    private String nome;

    private String especialidade;

    private String crm;

    private String telefone;

    private String email;

    private String horarioAtendimento;

    private double valorConsulta;

    private String observacoes;

    // Construtores

    public Medico() {

    }

    public Medico(int id, String nome, String especialidade,
                  String crm, String telefone,
                  String email) {

        this.id = id;
        this.nome = nome;
        this.especialidade = especialidade;
        this.crm = crm;
        this.telefone = telefone;
        this.email = email;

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

    public String getCrm() {
        return crm;
    }

    public String getTelefone() {
        return telefone;
    }

    public String getEmail() {
        return email;
    }

    public String getHorarioAtendimento() {
        return horarioAtendimento;
    }

    public double getValorConsulta() {
        return valorConsulta;
    }

    public String getObservacoes() {
        return observacoes;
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

    public void setCrm(String crm) {
        this.crm = crm;
    }

    public void setTelefone(String telefone) {
        this.telefone = telefone;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public void setHorarioAtendimento(String horarioAtendimento) {
        this.horarioAtendimento = horarioAtendimento;
    }

    public void setValorConsulta(double valorConsulta) {
        this.valorConsulta = valorConsulta;
    }

    public void setObservacoes(String observacoes) {
        this.observacoes = observacoes;
    }

    // toString

    @Override
    public String toString() {

        return "Medico{" +
                "id=" + id +
                ", nome='" + nome + '\'' +
                ", especialidade='" + especialidade + '\'' +
                ", crm='" + crm + '\'' +
                ", telefone='" + telefone + '\'' +
                ", email='" + email + '\'' +
                ", horarioAtendimento='" + horarioAtendimento + '\'' +
                ", valorConsulta=" + valorConsulta +
                '}';

    }
}
