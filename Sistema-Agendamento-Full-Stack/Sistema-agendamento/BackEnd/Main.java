import src.database.Conexao;
import src.dao.AgendamentoDAO;
import src.dao.MedicoDAO;
import src.dao.PacienteDAO;
import src.dao.ServicoDAO;
import src.dao.UsuarioDAO;

import src.model.Agendamento;
import src.model.Medico;
import src.model.Paciente;
import src.model.Servico;

import java.time.LocalDate;
import java.time.LocalTime;
public class Main {
    public static void main(String[] args) {

        System.out.println("======================================");
        System.out.println("      BioClin - Sistema");
        System.out.println("======================================");


        // TESTE DE CONEXÃO


        Conexao.getConnection();


        // TESTE LOGIN


        
        UsuarioDAO usuarioDAO = new UsuarioDAO();

        boolean login = usuarioDAO.realizarLogin(
                "admin@BioClin.com",
                "123456"
        );

        if(login){

            System.out.println("Login realizado com sucesso!");

        }else{

            System.out.println("Email ou senha incorretos.");

        }
        

        // TESTE CADASTRAR PACIENTE


        
        Paciente paciente = new Paciente();

        paciente.setNome("Pedro Henrique");
        paciente.setCpf("111.222.333-44");
        paciente.setTelefone("(11)98888-7777");
        paciente.setEmail("pedro@email.com");
        paciente.setEndereco("Rua A, 100");

        PacienteDAO pacienteDAO = new PacienteDAO();

        pacienteDAO.cadastrar(paciente);
        


        // TESTE LISTAR PACIENTES


        
        for(Paciente p : pacienteDAO.listar()){

            System.out.println(p);

        }
        

  
        // teste cadastrar médico
        
        Medico medico = new Medico();

        medico.setNome("Dr. Rafael Silva");
        medico.setEspecialidade("Cardiologia");
        medico.setCrm("CRM-SP99999");
        medico.setTelefone("(11)97777-8888");
        medico.setEmail("rafael@clinica.com");

        MedicoDAO medicoDAO = new MedicoDAO();

        medicoDAO.cadastrar(medico);
        

  
        // teste listar médicos
    

        
        for(Medico m : medicoDAO.listar()){

            System.out.println(m);

        }
        

        // teste cadastrar serviço
    

        
        Servico servico = new Servico();

        servico.setNome("Consulta Cardiológica");
        servico.setEspecialidade("Cardiologia");
        servico.setDuracao(40);
        servico.setValor(250.00);

        ServicoDAO servicoDAO = new ServicoDAO();

        servicoDAO.cadastrar(servico);
        


        // teste listar serviços


        
        for(Servico s : servicoDAO.listar()){

            System.out.println(s);

        }
        


        // teste cadastrar agendamento
 

        
        Paciente pacienteRef = new Paciente();
        pacienteRef.setId(1);

        Medico medicoRef = new Medico();
        medicoRef.setId(1);

        Servico servicoRef = new Servico();
        servicoRef.setId(1);

        Agendamento agendamento = new Agendamento();

        agendamento.setPaciente(pacienteRef);
        agendamento.setMedico(medicoRef);
        agendamento.setServico(servicoRef);

        agendamento.setData(LocalDate.now());

        agendamento.setHorario(
                LocalTime.of(14,30)
        );

        agendamento.setStatus("Agendado");

        AgendamentoDAO dao = new AgendamentoDAO();

        dao.cadastrar(agendamento);
        


        // teste listar agendamentos


        
        for(Agendamento a : dao.listar()){

            System.out.println(a);

        }
        


        // teste alterar status


        
        dao.atualizarStatus(1, "Concluído");
        

        // teste excluir agendamento

        
        dao.excluir(1);
        

        System.out.println("\nFim da execução.");

    }
}
