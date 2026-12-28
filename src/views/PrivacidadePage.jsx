import { styles } from "../estilos.js";
import { VERSAO_PRIVACIDADE } from "../privacidade.js";

// Aviso de privacidade em linguagem simples. A versão completa e o
// checklist de responsabilidades ficam em PRIVACIDADE.md no repositório.
// Antes de usar com crianças reais em uma escola, a equipe responsável
// precisa preencher quem é o controlador dos dados e o canal de contato
// (ver PRIVACIDADE.md) e revisar este texto.
export default function PrivacidadePage() {
  return (
    <div style={{ display: "grid", gap: 14, maxWidth: 760 }}>
      <p style={styles.devCardText}>
        Versão {VERSAO_PRIVACIDADE}. O Desenvolve+ é um apoio pedagógico
        para professoras da Educação Infantil acompanharem a linguagem e o
        desenvolvimento das crianças. Ele não faz diagnóstico.
      </p>

      <section style={styles.devCard}>
        <div style={styles.devCardTitle}>O que é coletado</div>
        <div style={styles.devCardText}>
          Da professora: nome, escola, e-mail e senha (a senha fica sob
          responsabilidade do serviço de autenticação e nunca é exibida no
          aplicativo). Da criança, somente o que a professora cadastra:
          nome, data de nascimento e, se ela quiser, escola, turma e
          observações, além das fichas de observação do desenvolvimento.
          No feedback público: nome, comentário e avaliação.
        </div>
        <div style={styles.devCardText}>
          Não cadastre CPF, endereço, telefone, foto ou diagnóstico da
          criança. Se um campo não for necessário, deixe em branco.
        </div>
      </section>

      <section style={styles.devCard}>
        <div style={styles.devCardTitle}>Quem pode ver</div>
        <div style={styles.devCardText}>
          Cada professora aprovada acessa apenas as crianças e fichas
          vinculadas à própria conta. A administração aprova cadastros de
          professoras, publica planejamentos e modera feedbacks; ela não
          precisa acessar as fichas das crianças para isso. Feedbacks só
          aparecem publicamente depois de aprovados, e apenas com o
          primeiro nome de quem enviou.
        </div>
      </section>

      <section style={styles.devCard}>
        <div style={styles.devCardTitle}>Autorização para cadastrar crianças</div>
        <div style={styles.devCardText}>
          Dados de crianças exigem cuidado reforçado. A professora só deve
          cadastrar uma criança quando a escola tiver autorização dos
          responsáveis ou outra base válida para esse acompanhamento, e
          deve registrar apenas o necessário para a finalidade pedagógica.
        </div>
      </section>

      <section style={styles.devCard}>
        <div style={styles.devCardTitle}>Exportar, corrigir e excluir</div>
        <div style={styles.devCardText}>
          Na área da professora é possível exportar os dados de uma criança
          e excluir definitivamente o cadastro e suas fichas. Para corrigir
          dados, excluir a conta ou tirar dúvidas, fale com a administração
          do projeto pelo canal informado pela sua escola.
        </div>
      </section>

      <section style={styles.devCard}>
        <div style={styles.devCardTitle}>Serviços usados e cuidados</div>
        <div style={styles.devCardText}>
          O aplicativo usa o Supabase para autenticação e banco de dados e
          pode ser hospedado em serviços como a Vercel. Não vendemos dados
          nem usamos os dados das crianças para publicidade. Em computador
          compartilhado, sempre saia da conta ao terminar.
        </div>
      </section>
    </div>
  );
}
