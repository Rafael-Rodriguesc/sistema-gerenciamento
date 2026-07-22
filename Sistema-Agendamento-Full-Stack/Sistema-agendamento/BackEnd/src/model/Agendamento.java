package src.model;
import java.time.LocalDate;
import java.time.LocalTime;
public class Agendamento {


    // Atributos

    private int id;

    private Paciente paciente;

    private Medico medico;

    private Servico servico;

    private LocalDate data;

    private LocalTime horario;

    private String status;

    private String observacoes;

    // Construtores

    public Agendamento() {

    }

    public Agendamento(int id,
                       Paciente paciente,
                       Medico medico,
                       Servico servico,
                       LocalDate data,
                       LocalTime horario,
                       String status) {

        this.id = id;
        this.paciente = paciente;
        this.medico = medico;
        this.servico = servico;
        this.data = data;
        this.horario = horario;
        this.status = status;

    }

    // Getters

    public int getId() {
        return id;
    }

    public Paciente getPaciente() {
        return paciente;
    }

    public Medico getMedico() {
        return medico;
    }

    public Servico getServico() {
        return servico;
    }

    public LocalDate getData() {
        return data;
    }

    public LocalTime getHorario() {
        return horario;
    }

    public String getStatus() {
        return status;
    }

    public String getObservacoes() {
        return observacoes;
    }

    // Setters

    public void setId(int id) {
        this.id = id;
    }

    public void setPaciente(Paciente paciente) {
        this.paciente = paciente;
    }

    public void setMedico(Medico medico) {
        this.medico = medico;
    }

    public void setServico(Servico servico) {
        this.servico = servico;
    }

    public void setData(LocalDate data) {
        this.data = data;
    }

    public void setHorario(LocalTime horario) {
        this.horario = horario;
    }

    public void setStatus(String status) {
        this.status = status;
    }

    public void setObservacoes(String observacoes) {
        this.observacoes = observacoes;
    }

    // toString

    @Override
    public String toString() {

        return "Agendamento{" +
                "id=" + id +
                ", paciente=" + paciente.getNome() +
                ", medico=" + medico.getNome() +
                ", servico=" + servico.getNome() +
                ", data=" + data +
                ", horario=" + horario +
                ", status='" + status + '\'' +
                '}';

    }

}
