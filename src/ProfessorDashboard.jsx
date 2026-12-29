import { useEffect, useMemo, useState } from "react";
import { supabase } from "./supabase.js";

// Fichas estruturadas a partir do documento pedagógico enviado.
const FICHAS = {
  "1-2": {
    titulo: "1 a 2 anos",
    secoes: [
      {
        titulo: "1. Comunicação e interação",
        itens: [
          "Responde ao próprio nome.",
          "Demonstra interesse pela voz e pela comunicação dos adultos.",
          "Utiliza o olhar, gestos ou sons para se comunicar.",
          "Aponta para pedir algo ou compartilhar interesses.",
          "Tenta imitar gestos e sons durante as brincadeiras."
        ]
      },
      {
        titulo: "2. Linguagem receptiva — Compreensão",
        itens: [
          "Demonstra compreender palavras familiares.",
          "Compreende instruções simples adequadas à idade.",
          "Reconhece pessoas e objetos familiares quando nomeados.",
          "Reage a expressões e situações comunicativas familiares."
        ]
      },
      {
        titulo: "3. Linguagem expressiva — Expressão",
        itens: [
          "Produz balbucios ou sons comunicativos.",
          "Utiliza gestos para expressar desejos e necessidades.",
          "Utiliza palavras com significado, de acordo com a idade.",
          "Tenta imitar palavras ou sons ouvidos.",
          "Apresenta evolução na utilização de palavras."
        ]
      }
    ],
    alertas: [
      "Não utiliza gestos comunicativos.",
      "Apresenta pouca intenção de se comunicar.",
      "Não responde consistentemente a sons ou à voz.",
      "Não apresenta palavras com significado por volta dos 16 meses.",
      "Apresenta pouca evolução na comunicação.",
      "Perdeu palavras ou habilidades comunicativas que já possuía."
    ],
    acompanhamento: [
      "Continuar observando e registrando o desenvolvimento.",
      "Conversar com a coordenação pedagógica.",
      "Conversar com a família.",
      "Orientar a família a procurar avaliação profissional, quando pertinente."
    ]
  },

  "2-3": {
    titulo: "2 a 3 anos",
    secoes: [
      {
        titulo: "1. Linguagem expressiva — Expressão",
        itens: [
          "Utiliza palavras para expressar desejos e necessidades.",
          "Apresenta evolução na aquisição de novas palavras.",
          "Combina duas ou mais palavras espontaneamente.",
          "Nomeia pessoas, objetos ou ações familiares.",
          "Utiliza palavras para expressar sentimentos e interesses."
        ]
      },
      {
        titulo: "2. Linguagem receptiva — Compreensão",
        itens: [
          "Compreende instruções simples adequadas à idade.",
          "Compreende palavras relacionadas à rotina escolar.",
          "Identifica objetos familiares quando solicitada.",
          "Compreende perguntas simples em situações familiares.",
          "Demonstra compreender o que os adultos dizem durante as atividades."
        ]
      },
      {
        titulo: "3. Comunicação e interação social",
        itens: [
          "Utiliza gestos e palavras para se comunicar.",
          "Inicia interações com adultos ou outras crianças.",
          "Participa de brincadeiras utilizando a comunicação.",
          "Tenta imitar palavras e expressões.",
          "Utiliza a comunicação para compartilhar interesses."
        ]
      }
    ],
    alertas: [
      "Vocabulário muito reduzido para a idade.",
      "Não combina duas palavras espontaneamente.",
      "Apresenta dificuldade para compreender instruções simples.",
      "Apresenta pouca iniciativa comunicativa.",
      "Demonstra pouca evolução na aquisição de palavras.",
      "Apresenta dificuldade persistente para se comunicar.",
      "Perdeu palavras ou habilidades comunicativas que já possuía."
    ],
    acompanhamento: [
      "Continuar observando e registrando o desenvolvimento.",
      "Conversar com a coordenação pedagógica.",
      "Conversar com a família.",
      "Orientar a família a procurar avaliação profissional, quando pertinente."
    ]
  },

  "3-4": {
    titulo: "3 a 4 anos",
    secoes: [
      {
        titulo: "1. Linguagem expressiva — Expressão",
        itens: [
          "Utiliza frases para expressar ideias e necessidades.",
          "Apresenta vocabulário variado para sua idade.",
          "Relata acontecimentos simples do cotidiano.",
          "Consegue descrever objetos, pessoas ou situações familiares.",
          "Consegue contar uma história simples com apoio de imagens ou perguntas."
        ]
      },
      {
        titulo: "2. Linguagem receptiva — Compreensão",
        itens: [
          "Compreende instruções adequadas à idade.",
          "Compreende perguntas simples sobre situações familiares.",
          "Compreende histórias curtas contadas pelo adulto.",
          "Identifica personagens ou acontecimentos de uma história.",
          "Compreende palavras e conceitos utilizados na rotina escolar."
        ]
      },
      {
        titulo: "3. Fala e comunicação social",
        itens: [
          "Sua fala é compreensível na maior parte das situações.",
          "Participa de conversas com adultos.",
          "Interage verbalmente com outras crianças.",
          "Faz perguntas para obter informações.",
          "Utiliza a linguagem durante brincadeiras simbólicas.",
          "Consegue expressar sentimentos e necessidades."
        ]
      }
    ],
    alertas: [
      "Apresenta vocabulário reduzido para a idade.",
      "Utiliza predominantemente frases muito curtas.",
      "Apresenta dificuldade para compreender instruções.",
      "Apresenta dificuldade para responder a perguntas simples.",
      "Demonstra dificuldade para relatar acontecimentos.",
      "Sua fala é frequentemente difícil de compreender.",
      "Apresenta dificuldade persistente para participar de conversas.",
      "Perdeu palavras ou habilidades comunicativas que já possuía."
    ],
    acompanhamento: [
      "Continuar observando e registrando o desenvolvimento.",
      "Conversar com a coordenação pedagógica.",
      "Conversar com a família.",
      "Orientar a família a procurar avaliação profissional, quando pertinente."
    ]
  },

  "4-5": {
    titulo: "4 a 5 anos",
    secoes: [
      {
        titulo: "1. Linguagem expressiva — Expressão",
        itens: [
          "Utiliza frases para expressar ideias e necessidades.",
          "Apresenta vocabulário diversificado para sua idade.",
          "Consegue relatar acontecimentos vivenciados.",
          "Consegue contar uma história simples.",
          "Expressa sentimentos, desejos e opiniões verbalmente."
        ]
      },
      {
        titulo: "2. Linguagem receptiva — Compreensão",
        itens: [
          "Compreende instruções adequadas à idade.",
          "Compreende perguntas simples.",
          "Compreende histórias contadas pelo adulto.",
          "Responde a perguntas sobre histórias ouvidas.",
          "Compreende explicações e orientações da rotina escolar."
        ]
      },
      {
        titulo: "3. Fala e pronúncia",
        itens: [
          "Sua fala é compreensível na maior parte das situações.",
          "Consegue pronunciar palavras familiares de maneira compreensível.",
          "Comunica-se sem demonstrar frustração frequente por não ser compreendida.",
          "Participa de conversas sem dificuldades importantes que prejudiquem a comunicação."
        ]
      },
      {
        titulo: "4. Comunicação e interação social",
        itens: [
          "Inicia conversas com adultos ou outras crianças.",
          "Participa de conversas e responde aos interlocutores.",
          "Utiliza a linguagem durante as brincadeiras.",
          "Compartilha experiências, ideias e descobertas.",
          "Consegue expressar verbalmente o que deseja ou precisa."
        ]
      }
    ],
    alertas: [
      "Vocabulário reduzido para a idade.",
      "Dificuldade para formar frases e organizar ideias verbalmente.",
      "Dificuldade para compreender instruções adequadas à idade.",
      "Dificuldade para responder a perguntas simples.",
      "Dificuldade para relatar acontecimentos ou contar histórias.",
      "Fala frequentemente difícil de compreender.",
      "Dificuldade persistente para participar de conversas.",
      "Dificuldade para expressar sentimentos, desejos e opiniões.",
      "Pouca utilização da linguagem durante as brincadeiras.",
      "Perda de palavras ou habilidades comunicativas anteriormente adquiridas."
    ],
    situacoes: [
      "Rodas de conversa.",
      "Contação de histórias.",
      "Brincadeiras livres.",
      "Atividades em grupo.",
      "Conversas individuais."
    ],
    acompanhamento: [
      "Registro das observações pedagógicas.",
      "Conversa com a coordenação pedagógica.",
      "Conversa com a família.",
      "Orientação para buscar avaliação profissional, quando pertinente.",
      "Continuidade do acompanhamento pedagógico."
    ]
  }
};

const SINAIS_GERAIS = {
  "1-2": [
    "Não responde aos sons ou à voz.",
    "Não responde ao próprio nome de maneira consistente.",
    "Pouco contato visual durante as interações.",
    "Não utiliza gestos comunicativos.",
    "Pouca atenção compartilhada.",
    "Dificuldade para compreender a comunicação.",
    "Perda de habilidades adquiridas."
  ],
  "2-3": [
    "Não responde consistentemente aos sons ou à voz.",
    "Dificuldade para compreender a fala.",
    "Pouca utilização de gestos comunicativos.",
    "Pouca atenção compartilhada.",
    "Pouca iniciativa de comunicação.",
    "Dificuldade persistente nas interações.",
    "Perda de habilidades adquiridas."
  ],
  "3-4": [
    "Dificuldade para compreender instruções simples.",
    "Dificuldade para compreender perguntas.",
    "Dificuldade para compreender histórias.",
    "Dificuldade para compreender conceitos como dentro e fora, em cima e embaixo.",
    "Dificuldade para acompanhar conversas.",
    "Fala frequentemente difícil de compreender.",
    "Trocas frequentes de sons.",
    "Omissão de sílabas.",
    "Dificuldade para produzir palavras familiares.",
    "Frustração ao tentar falar.",
    "Repetições ou bloqueios frequentes na fala."
  ],
  "4-5": [
    "Vocabulário reduzido para a idade.",
    "Dificuldade para construir frases e organizar ideias verbalmente.",
    "Dificuldade para compreender instruções e perguntas simples.",
    "Dificuldade para contar acontecimentos ou narrar histórias.",
    "Dificuldade para participar de conversas.",
    "Fala frequentemente difícil de compreender.",
    "Dificuldade para expressar sentimentos, desejos e opiniões.",
    "Pouca utilização da linguagem durante brincadeiras e interações sociais.",
    "Dificuldade persistente para compreender histórias ouvidas.",
    "Perda de palavras ou habilidades comunicativas já adquiridas."
  ]
};

const estilos = {
  container: {
    maxWidth: 1000,
    margin: "20px auto",
    padding: 20,
    color: "#34483B"
  },
  card: {
    background: "#FFFFFF",
    border: "1px solid #E0E9E1",
    borderRadius: 16,
    padding: 22,
    marginBottom: 18,
    boxShadow: "0 3px 12px rgba(40,70,45,0.05)"
  },
  botao: {
    background: "#477B58",
    color: "#FFFFFF",
    border: 0,
    borderRadius: 9,
    padding: "11px 17px",
    cursor: "pointer",
    fontWeight: 600
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: 11,
    border: "1px solid #CFDCCF",
    borderRadius: 8,
    marginTop: 6,
    marginBottom: 14,
    fontSize: 15
  },
  label: {
    display: "block",
    fontWeight: 600,
    fontSize: 14,
    marginBottom: 4
  }
};

function calcularIdade(dataNascimento) {
  if (!dataNascimento) return "";

  const nascimento = new Date(`${dataNascimento}T12:00:00`);
  const hoje = new Date();

  let anos = hoje.getFullYear() - nascimento.getFullYear();
  let meses = hoje.getMonth() - nascimento.getMonth();

  if (hoje.getDate() < nascimento.getDate()) meses--;

  if (meses < 0) {
    anos--;
    meses += 12;
  }

  return `${anos} ano(s) e ${meses} mês(es)`;
}

function dataAtual() {
  // Usa a data local para evitar que UTC grave o dia anterior no fuso brasileiro.
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function interpretarJson(valor, padrao) {
  if (valor == null || valor === "") return padrao;
  if (typeof valor !== "string") return valor;
  try {
    return JSON.parse(valor);
  } catch {
    return padrao;
  }
}

function formatarData(valor) {
  if (!valor) return "Não informada";
  const partes = String(valor).split("-");
  return partes.length === 3
    ? `${partes[2]}/${partes[1]}/${partes[0]}`
    : valor;
}
export default function ProfessorDashboard({ professora, onSair }) {
  const [alunos, setAlunos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const [aba, setAba] = useState("alunos");
  const [alunoSelecionado, setAlunoSelecionado] = useState(null);
  const [busca, setBusca] = useState("");
  const [mostrarFormulario, setMostrarFormulario] = useState(false);
  const [autorizacaoCrianca, setAutorizacaoCrianca] = useState(false);

  const [registros, setRegistros] = useState([]);
  const [carregandoRegistros, setCarregandoRegistros] = useState(false);
  const [faixa, setFaixa] = useState("1-2");

  const [form, setForm] = useState({
    nome: "",
    data_nascimento: "",
    escola: professora?.escola || "",
    turma: "",
    observacoes: ""
  });

  const [respostas, setRespostas] = useState({});
  const [sinais, setSinais] = useState([]);
  const [observacoes, setObservacoes] = useState("");
  const [dificuldadesObservadas, setDificuldadesObservadas] = useState("");
  const [observacoesAdicionais, setObservacoesAdicionais] = useState("");
  const [necessidadeAcompanhamento, setNecessidadeAcompanhamento] = useState("");
  const [acompanhamento, setAcompanhamento] = useState([]);
  const [dataAcompanhamento, setDataAcompanhamento] = useState(dataAtual());
  const [situacoes, setSituacoes] = useState([]);
  const [outrasSituacoes, setOutrasSituacoes] = useState("");

  // Carrega somente os alunos vinculados à professora autenticada.
  async function carregarAlunos() {
    setCarregando(true);
    setErro("");

    try {
      const { data, error } = await supabase
        .from("alunos")
        .select("id, professora_user_id, nome, data_nascimento, escola, turma, observacoes, ativo")
        .eq("professora_user_id", professora.user_id)
        .order("nome", { ascending: true });

      if (error) throw error;

      setAlunos(data || []);
    } catch (error) {
      console.error("Erro ao carregar alunos:", error?.code || "sem código");
      setErro("Não foi possível carregar os alunos. Verifique suas permissões.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarAlunos();
  }, [professora.user_id]);

  // Busca o histórico de um aluno, respeitando o vínculo da professora.
  async function carregarRegistros(aluno) {
    if (!aluno) return;

    setCarregandoRegistros(true);
    setErro("");

    try {
      const { data, error } = await supabase
        .from("registros_desenvolvimento")
        .select("id, aluno_id, professora_user_id, faixa_etaria, data_avaliacao, respostas, sinais_alerta, observacoes, acompanhamento")
        .eq("aluno_id", aluno.id)
        .eq("professora_user_id", professora.user_id)
        .order("data_avaliacao", { ascending: false });

      if (error) throw error;

      setRegistros(data || []);
    } catch (error) {
      console.error("Erro ao carregar histórico:", error?.code || "sem código");
      setErro("Não foi possível carregar o histórico deste aluno.");
    } finally {
      setCarregandoRegistros(false);
    }
  }

  function abrirAluno(aluno) {
    setAlunoSelecionado(aluno);
    setAba("aluno");
    setRegistros([]);
    carregarRegistros(aluno);
  }

  function atualizarCampo(e) {
    const { name, value } = e.target;

    setForm(anterior => ({
      ...anterior,
      [name]: value
    }));
  }

  // Cadastro de aluno.
  async function cadastrarAluno(e) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    if (!form.nome.trim() || !form.data_nascimento) {
      setErro("Informe o nome e a data de nascimento da criança.");
      return;
    }

    if (form.data_nascimento > dataAtual()) {
      setErro("A data de nascimento não pode ser futura.");
      return;
    }

    if (!autorizacaoCrianca) {
      setErro(
        "Confirme a autorização da escola/responsáveis para cadastrar a criança."
      );
      return;
    }

    setSalvando(true);

    try {
      const { error } = await supabase
        .from("alunos")
        .insert({
          professora_user_id: professora.user_id,
          nome: form.nome.trim(),
          data_nascimento: form.data_nascimento,
          escola: form.escola.trim() || null,
          turma: form.turma.trim() || null,
          observacoes: form.observacoes.trim() || null
        });

      if (error) throw error;

      setForm({
        nome: "",
        data_nascimento: "",
        escola: professora?.escola || "",
        turma: "",
        observacoes: ""
      });

      setMostrarFormulario(false);
      setAutorizacaoCrianca(false);
      setMensagem("Aluno cadastrado com sucesso!");

      await carregarAlunos();
    } catch (error) {
      console.error("Erro ao cadastrar aluno:", error?.code || "sem código");
      setErro("Não foi possível cadastrar o aluno. Confira seu acesso.");
    } finally {
      setSalvando(false);
    }
  }

  // Inativa ou reativa o aluno sem apagar seu histórico.
  async function alterarStatus(aluno) {
    const novoStatus = !aluno.ativo;

    const confirmou = window.confirm(
      novoStatus
        ? `Deseja reativar o cadastro de ${aluno.nome}?`
        : `Deseja inativar o cadastro de ${aluno.nome}?`
    );

    if (!confirmou) return;

    setErro("");
    setMensagem("");

    try {
      const { error } = await supabase
        .from("alunos")
        .update({
          ativo: novoStatus,
          atualizado_em: new Date().toISOString()
        })
        .eq("id", aluno.id)
        .eq("professora_user_id", professora.user_id);

      if (error) throw error;

      setMensagem(
        novoStatus
          ? "Cadastro reativado."
          : "Cadastro inativado. O histórico foi preservado."
      );

      await carregarAlunos();
    } catch (error) {
      console.error("Erro ao alterar status:", error?.code || "sem código");
      setErro("Não foi possível atualizar o cadastro.");
    }
  }

  // Exporta cadastro + fichas da criança em JSON (direito de acesso).
  async function exportarAluno(aluno) {
    setErro("");
    setMensagem("");
    try {
      const { data, error } = await supabase
        .from("registros_desenvolvimento")
        .select("id, faixa_etaria, data_avaliacao, respostas, sinais_alerta, observacoes, acompanhamento")
        .eq("aluno_id", aluno.id)
        .eq("professora_user_id", professora.user_id)
        .order("data_avaliacao", { ascending: true });
      if (error) throw error;

      const conteudo = JSON.stringify(
        {
          exportado_em: new Date().toISOString(),
          aluno: {
            nome: aluno.nome,
            data_nascimento: aluno.data_nascimento,
            escola: aluno.escola,
            turma: aluno.turma,
            observacoes: aluno.observacoes,
            ativo: aluno.ativo
          },
          fichas: data || []
        },
        null,
        2
      );
      const url = URL.createObjectURL(
        new Blob([conteudo], { type: "application/json" })
      );
      const link = document.createElement("a");
      link.href = url;
      link.download = "desenvolve-mais-dados-aluno.json";
      link.click();
      URL.revokeObjectURL(url);
      setMensagem("Dados exportados. Guarde o arquivo em local seguro.");
    } catch (error) {
      console.error("Erro ao exportar aluno:", error?.code || "sem código");
      setErro("Não foi possível exportar os dados desta criança.");
    }
  }

  // Exclui definitivamente cadastro e fichas (direito de eliminação).
  async function excluirAluno(aluno) {
    const confirmou = window.confirm(
      `Excluir DEFINITIVAMENTE o cadastro e todas as fichas de ${aluno.nome}? ` +
        "Isso não pode ser desfeito. Para apenas pausar, use Inativar."
    );
    if (!confirmou) return;

    setErro("");
    setMensagem("");
    try {
      const { error: erroFichas } = await supabase
        .from("registros_desenvolvimento")
        .delete()
        .eq("aluno_id", aluno.id)
        .eq("professora_user_id", professora.user_id);
      if (erroFichas) throw erroFichas;

      const { error: erroAluno } = await supabase
        .from("alunos")
        .delete()
        .eq("id", aluno.id)
        .eq("professora_user_id", professora.user_id);
      if (erroAluno) throw erroAluno;

      setAlunoSelecionado(null);
      setRegistros([]);
      setAba("alunos");
      setMensagem("Cadastro e fichas excluídos definitivamente.");
      await carregarAlunos();
    } catch (error) {
      console.error("Erro ao excluir aluno:", error?.code || "sem código");
      setErro(
        "Não foi possível excluir. Verifique se as regras de exclusão " +
          "(supabase/seguranca-rls.sql) já foram aplicadas no banco."
      );
    }
  }

  function alterarResposta(chave, valor) {
    setRespostas(anterior => ({
      ...anterior,
      [chave]: valor
    }));
  }

  function alternarLista(lista, valor, setLista) {
    setLista(anterior =>
      anterior.includes(valor)
        ? anterior.filter(item => item !== valor)
        : [...anterior, valor]
    );
  }

  function limparFicha() {
    setRespostas({});
    setSinais([]);
    setObservacoes("");
    setDificuldadesObservadas("");
    setObservacoesAdicionais("");
    setNecessidadeAcompanhamento("");
    setAcompanhamento([]);
    setSituacoes([]);
    setOutrasSituacoes("");
    setDataAcompanhamento(dataAtual());
  }

  // Salva uma nova ficha. Não altera nem exclui registros anteriores.
  async function salvarRegistro(e) {
    e.preventDefault();
    setErro("");
    setMensagem("");

    if (!alunoSelecionado) {
      setErro("Selecione uma criança.");
      return;
    }

    setSalvando(true);

    try {
      const respostasCompletas = {
        habilidades: respostas,
        situacoes: faixa === "4-5" ? situacoes : [],
        outrasSituacoes: faixa === "4-5" ? outrasSituacoes : "",
        dificuldades_observadas:
          faixa === "4-5" ? dificuldadesObservadas : "",
        necessidade_acompanhamento:
          faixa === "4-5" ? necessidadeAcompanhamento : "",
        observacoes_professora:
          faixa !== "4-5" ? observacoesAdicionais : "",
        observacoes_adicionais:
          faixa === "4-5" ? observacoesAdicionais : "",
        data_acompanhamento: dataAcompanhamento
      };

      const { error } = await supabase
        .from("registros_desenvolvimento")
        .insert({
          aluno_id: alunoSelecionado.id,
          professora_user_id: professora.user_id,
          faixa_etaria: faixa,
          data_avaliacao: dataAtual(),
          respostas: respostasCompletas,
          sinais_alerta: sinais,

          // Mantém este campo separado dos demais registros de observação.
          observacoes: observacoes.trim() || null,

          acompanhamento: JSON.stringify(acompanhamento)
        });

      if (error) throw error;

      limparFicha();

      setMensagem(
        "Ficha salva com sucesso! O registro foi acrescentado ao histórico."
      );

      await carregarRegistros(alunoSelecionado);
      setAba("historico");
    } catch (error) {
      console.error("Erro ao salvar ficha:", error?.code || "sem código");
      setErro(
        "Não foi possível salvar a ficha. Verifique as permissões da tabela registros_desenvolvimento."
      );
    } finally {
      setSalvando(false);
    }
  }

  function imprimirFicha() {
    window.print();
  }

  const alunosFiltrados = useMemo(() => {
    return alunos.filter(aluno =>
      aluno.nome.toLowerCase().includes(busca.toLowerCase())
    );
  }, [alunos, busca]);

  const ficha = FICHAS[faixa];

  return (
    <main style={estilos.container}>
      <style>{`
        .pd-abas {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 18px;
        }

        .pd-aba {
          border: 1px solid #D8E5D9;
          background: #F6FAF6;
          color: #315A40;
          border-radius: 9px;
          padding: 10px 14px;
          cursor: pointer;
          font-weight: 600;
        }

        .pd-aba.ativa {
          background: #477B58;
          color: white;
        }

        .pd-item {
          border: 1px solid #E0E9E1;
          border-radius: 10px;
          padding: 12px;
          margin: 8px 0;
          display: flex;
          justify-content: space-between;
          align-items: center;
          flex-wrap: wrap;
          gap: 10px;
        }

        .pd-opcoes {
          display: flex;
          gap: 12px;
          flex-wrap: wrap;
        }

        .pd-opcoes label {
          font-size: 14px;
          cursor: pointer;
        }

        .pd-alerta {
          display: flex;
          gap: 10px;
          align-items: flex-start;
          margin: 10px 0;
        }

        .pd-complemento {
          background: #F6FAF6;
          border-left: 4px solid #9AB99D;
          padding: 12px;
          margin: 14px 0 22px;
          border-radius: 5px;
        }

        /* Impressão em papel A4 / Salvar como PDF */
        @page {
          size: A4 portrait;
          margin: 14mm 13mm;
        }

        @media print {
          html,
          body,
          #root {
            width: 100% !important;
            min-height: 0 !important;
            margin: 0 !important;
            padding: 0 !important;
            background: #fff !important;
          }

          body * {
            visibility: hidden !important;
          }

          .pd-imprimir,
          .pd-imprimir * {
            visibility: visible !important;
          }

          /* Retira a ficha do fluxo da tela e começa a impressão no topo. */
          .pd-imprimir {
            position: absolute !important;
            top: 0 !important;
            left: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            box-sizing: border-box !important;
            background: #fff !important;
            color: #222 !important;
          }

          .pd-imprimir section {
            width: 100% !important;
            max-width: 100% !important;
            margin: 0 0 9mm !important;
            padding: 7mm !important;
            box-sizing: border-box !important;
            border: 1px solid #d7ded8 !important;
            border-radius: 0 !important;
            box-shadow: none !important;
            background: #fff !important;
            color: #222 !important;
          }

          .pd-imprimir h1,
          .pd-imprimir h2,
          .pd-imprimir h3,
          .pd-imprimir h4 {
            color: #263b30 !important;
            break-after: avoid-page;
            page-break-after: avoid;
          }

          .pd-item,
          .pd-alerta,
          .pd-complemento,
          .pd-imprimir label {
            break-inside: avoid-page;
            page-break-inside: avoid;
          }

          .pd-imprimir p,
          .pd-imprimir li {
            color: #222 !important;
            orphans: 3;
            widows: 3;
          }

          .pd-imprimir input,
          .pd-imprimir textarea,
          .pd-imprimir select {
            max-width: 100% !important;
            box-sizing: border-box !important;
            color: #222 !important;
            background: #fff !important;
            print-color-adjust: exact;
            -webkit-print-color-adjust: exact;
          }

          .nao-imprimir,
          .pd-imprimir .nao-imprimir,
          .pd-imprimir button {
            display: none !important;
          }
        }
      `}</style>

      <header style={{ ...estilos.card, background: "#F1F7F0" }}>
        <div style={{ fontSize: 14, color: "#718575" }}>
          ÁREA DA PROFESSORA
        </div>

        <h1 style={{ margin: "8px 0" }}>
          Olá, {professora.nome}!
        </h1>

        <p style={{ margin: 0 }}>
          {professora.escola || "Escola não informada"}
        </p>

        <button
          style={{ ...estilos.botao, marginTop: 18 }}
          onClick={onSair}
        >
          Sair da área da professora
        </button>
      </header>

      <nav className="pd-abas nao-imprimir">
        <button
          className={`pd-aba ${aba === "alunos" ? "ativa" : ""}`}
          onClick={() => setAba("alunos")}
        >
          Meus alunos
        </button>

        <button
          className={`pd-aba ${aba === "alertas" ? "ativa" : ""}`}
          onClick={() => setAba("alertas")}
        >
          Sinais de alerta
        </button>

        {alunoSelecionado && (
          <>
            <button
              className={`pd-aba ${aba === "aluno" ? "ativa" : ""}`}
              onClick={() => setAba("aluno")}
            >
              Aluno selecionado
            </button>

            <button
              className={`pd-aba ${aba === "ficha" ? "ativa" : ""}`}
              onClick={() => setAba("ficha")}
            >
              Nova ficha
            </button>

            <button
              className={`pd-aba ${aba === "historico" ? "ativa" : ""}`}
              onClick={() => {
                setAba("historico");
                carregarRegistros(alunoSelecionado);
              }}
            >
              Histórico
            </button>
          </>
        )}
      </nav>

      {erro && (
        <p role="alert" style={{ color: "#B42318" }}>
          {erro}
        </p>
      )}

      {mensagem && (
        <p role="status" style={{ color: "#287448" }}>
          {mensagem}
        </p>
      )}

            {/* =====================================================
          TELA: MEUS ALUNOS
      ====================================================== */}
      {aba === "alunos" && (
        <section style={estilos.card}>
          <h2>Meus alunos</h2>

          <p>
            Cadastre e acompanhe os alunos vinculados à sua conta.
          </p>

          <input
            style={estilos.input}
            placeholder="Buscar aluno pelo nome..."
            value={busca}
            onChange={e => setBusca(e.target.value)}
          />

          <button
            style={estilos.botao}
            onClick={() => setMostrarFormulario(!mostrarFormulario)}
          >
            {mostrarFormulario ? "Cancelar cadastro" : "+ Cadastrar aluno"}
          </button>

          {mostrarFormulario && (
            <form onSubmit={cadastrarAluno} style={{ marginTop: 22 }}>
              <h3>Novo aluno</h3>

              <label style={estilos.label}>Nome completo</label>
              <input
                style={estilos.input}
                name="nome"
                value={form.nome}
                onChange={atualizarCampo}
                required
              />

              <label style={estilos.label}>Data de nascimento</label>
              <input
                style={estilos.input}
                type="date"
                name="data_nascimento"
                max={dataAtual()}
                value={form.data_nascimento}
                onChange={atualizarCampo}
                required
              />

              <label style={estilos.label}>Escola</label>
              <input
                style={estilos.input}
                name="escola"
                value={form.escola}
                onChange={atualizarCampo}
              />

              <label style={estilos.label}>Turma</label>
              <input
                style={estilos.input}
                name="turma"
                value={form.turma}
                onChange={atualizarCampo}
              />

              <label style={estilos.label}>Observações (opcional)</label>
              <textarea
                style={estilos.input}
                name="observacoes"
                rows={3}
                maxLength={1000}
                placeholder="Só o necessário para o acompanhamento. Não inclua CPF, endereço, telefone ou diagnóstico."
                value={form.observacoes}
                onChange={atualizarCampo}
              />

              <label
                style={{
                  display: "flex",
                  gap: 8,
                  alignItems: "flex-start",
                  fontSize: 13,
                  lineHeight: 1.5,
                  marginTop: 12
                }}
              >
                <input
                  type="checkbox"
                  checked={autorizacaoCrianca}
                  onChange={e => setAutorizacaoCrianca(e.target.checked)}
                  required
                />
                <span>
                  Confirmo que a escola tem autorização dos responsáveis
                  (ou outra base válida) para este cadastro e que vou
                  registrar apenas o necessário.
                </span>
              </label>

              <button
                style={estilos.botao}
                type="submit"
                disabled={salvando}
              >
                {salvando ? "Salvando..." : "Salvar aluno"}
              </button>
            </form>
          )}

          <hr style={{ border: 0, borderTop: "1px solid #E0E9E1", margin: "22px 0" }} />

          {carregando ? (
            <p>Carregando alunos...</p>
          ) : alunosFiltrados.length === 0 ? (
            <p>Nenhum aluno encontrado.</p>
          ) : (
            alunosFiltrados.map(aluno => (
              <article key={aluno.id} className="pd-item">
                <div>
                  <strong>{aluno.nome}</strong>

                  <div style={{ fontSize: 13, color: "#718575", marginTop: 5 }}>
                    Nascimento: {formatarData(aluno.data_nascimento)}
                  </div>

                  <div style={{ fontSize: 13, color: "#718575" }}>
                    Idade: {calcularIdade(aluno.data_nascimento)}
                  </div>

                  <div style={{ fontSize: 13, color: "#718575" }}>
                    Turma: {aluno.turma || "Não informada"}
                  </div>

                  {!aluno.ativo && (
                    <strong style={{ color: "#B42318", fontSize: 13 }}>
                      Cadastro inativo
                    </strong>
                  )}
                </div>

                <div className="pd-opcoes nao-imprimir">
                  <button
                    style={estilos.botao}
                    onClick={() => abrirAluno(aluno)}
                  >
                    Abrir aluno
                  </button>

                  <button
                    style={{
                      ...estilos.botao,
                      background: aluno.ativo ? "#A65B50" : "#477B58"
                    }}
                    onClick={() => alterarStatus(aluno)}
                  >
                    {aluno.ativo ? "Inativar" : "Reativar"}
                  </button>
                </div>
              </article>
            ))
          )}
        </section>
      )}

      {/* =====================================================
          TELA: SINAIS DE ALERTA
      ====================================================== */}
      {aba === "alertas" && (
        <section style={estilos.card}>
          <h2>Sinais de alerta por faixa etária</h2>

          <p>
            Consulte os sinais que merecem atenção durante as observações
            pedagógicas.
          </p>

          {Object.entries(SINAIS_GERAIS).map(([idade, itens]) => (
            <div key={idade} style={{ marginBottom: 24 }}>
              <h3>{FICHAS[idade].titulo}</h3>

              <ul>
                {itens.map((item, indice) => (
                  <li key={indice} style={{ marginBottom: 8 }}>
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          ))}

          <p style={{
            background: "#FFF8E8",
            borderLeft: "4px solid #D9A441",
            padding: 14,
            borderRadius: 6
          }}>
            <strong>Importante:</strong> esta ferramenta tem finalidade
            exclusivamente pedagógica e observacional. Os sinais isolados
            não confirmam atraso ou diagnóstico. Quando houver preocupação
            persistente, converse com a família e com a coordenação para
            orientar a busca de avaliação profissional. A perda de
            habilidades anteriormente adquiridas exige avaliação sem demora.
          </p>
        </section>
      )}

      {/* =====================================================
          TELA: ALUNO SELECIONADO
      ====================================================== */}
      {aba === "aluno" && alunoSelecionado && (
        <section style={estilos.card}>
          <h2>{alunoSelecionado.nome}</h2>

          <p>
            <strong>Data de nascimento:</strong>{" "}
            {formatarData(alunoSelecionado.data_nascimento)}
          </p>

          <p>
            <strong>Idade atual:</strong>{" "}
            {calcularIdade(alunoSelecionado.data_nascimento)}
          </p>

          <p>
            <strong>Escola:</strong>{" "}
            {alunoSelecionado.escola || "Não informada"}
          </p>

          <p>
            <strong>Turma:</strong>{" "}
            {alunoSelecionado.turma || "Não informada"}
          </p>

          <p>
            <strong>Observações do cadastro:</strong>{" "}
            {alunoSelecionado.observacoes || "Nenhuma observação cadastrada."}
          </p>

          <div className="pd-opcoes nao-imprimir">
            <button
              style={estilos.botao}
              onClick={() => {
                limparFicha();
                setFaixa("1-2");
                setAba("ficha");
              }}
            >
              Nova ficha pedagógica
            </button>

            <button
              style={estilos.botao}
              onClick={() => {
                setAba("historico");
                carregarRegistros(alunoSelecionado);
              }}
            >
              Consultar histórico
            </button>

            <button
              style={estilos.botao}
              onClick={() => exportarAluno(alunoSelecionado)}
            >
              Exportar dados
            </button>

            <button
              style={{ ...estilos.botao, background: "#B42318" }}
              onClick={() => excluirAluno(alunoSelecionado)}
            >
              Excluir definitivamente
            </button>
          </div>
        </section>
      )}

      {/* =====================================================
          TELA: NOVA FICHA PEDAGÓGICA
      ====================================================== */}
      {aba === "ficha" && alunoSelecionado && (
        <form onSubmit={salvarRegistro} className="pd-imprimir">
          <section style={estilos.card}>
            <h2>Ficha de observação do desenvolvimento da linguagem</h2>

            <p>
              <strong>Criança:</strong> {alunoSelecionado.nome}
            </p>

            <p>
              <strong>Data de nascimento:</strong>{" "}
              {formatarData(alunoSelecionado.data_nascimento)}
            </p>

            <p>
              <strong>Idade:</strong>{" "}
              {calcularIdade(alunoSelecionado.data_nascimento)}
            </p>

            <p>
              <strong>Data da avaliação:</strong> {formatarData(dataAtual())}
            </p>

            <label style={estilos.label}>
              Faixa etária da ficha
            </label>

            <select
              style={estilos.input}
              value={faixa}
              onChange={e => {
                setFaixa(e.target.value);
                setRespostas({});
                setSinais([]);
                setObservacoes("");
                setDificuldadesObservadas("");
                setObservacoesAdicionais("");
                setNecessidadeAcompanhamento("");
                setAcompanhamento([]);
                setSituacoes([]);
                setOutrasSituacoes("");
              }}
            >
              <option value="1-2">1 a 2 anos</option>
              <option value="2-3">2 a 3 anos</option>
              <option value="3-4">3 a 4 anos</option>
              <option value="4-5">4 a 5 anos</option>
            </select>
          </section>

          {/* HABILIDADES POR SEÇÃO */}
          {ficha.secoes.map((secao, indiceSecao) => (
            <section key={secao.titulo} style={estilos.card}>
              <h3>{secao.titulo}</h3>

              <p style={{ fontSize: 13, color: "#718575" }}>
                Marque a opção que melhor representa suas observações.
              </p>

              {secao.itens.map((item, indiceItem) => {
                const chave = `${indiceSecao}-${indiceItem}`;

                return (
                  <div key={chave} className="pd-item">
                    <div style={{ flex: "1 1 260px" }}>
                      {item}
                    </div>

                    <div className="pd-opcoes">
                      {["Sim", "Às vezes", "Não"].map(opcao => (
                        <label key={opcao}>
                          <input
                            type="radio"
                            name={`habilidade-${chave}`}
                            value={opcao}
                            checked={respostas[chave] === opcao}
                            onChange={() => alterarResposta(chave, opcao)}
                          />{" "}
                          {opcao}
                        </label>
                      ))}
                    </div>
                  </div>
                );
              })}
            </section>
          ))}

          {/* SEÇÃO 4: SINAIS DE ALERTA */}
          <section style={estilos.card}>
            <h3>
              {faixa === "4-5"
                ? "5. Sinais de alerta observados"
                : "4. Sinais de alerta observados"}
            </h3>

            <p>
              Selecione os sinais observados durante o acompanhamento
              pedagógico.
            </p>

            {ficha.alertas.map((alerta, indice) => (
              <label key={indice} className="pd-alerta">
                <input
                  type="checkbox"
                  checked={sinais.includes(alerta)}
                  onChange={() =>
                    alternarLista(alerta, alerta, setSinais)
                  }
                />
                <span>{alerta}</span>
              </label>
            ))}

            <div className="pd-complemento">
              <label style={estilos.label}>
                Complemento — outros sinais de alerta
              </label>

              <textarea
                style={estilos.input}
                rows={3}
                placeholder="Descreva outros sinais observados..."
                value={observacoes}
                onChange={e => setObservacoes(e.target.value)}
              />
            </div>
          </section>

          {/* SEÇÕES 5 E 6: FAIXAS DE 1 A 3 ANOS */}
          {faixa !== "4-5" && (
            <>
              <section style={estilos.card}>
                <h3>5. Observações da professora</h3>

                <label style={estilos.label}>
                  Registre observações sobre o desenvolvimento da criança.
                </label>

                <textarea
                  style={estilos.input}
                  rows={5}
                  value={observacoesAdicionais}
                  onChange={e => setObservacoesAdicionais(e.target.value)}
                  placeholder="Escreva suas observações..."
                />
              </section>

              <section style={estilos.card}>
                <h3>6. Acompanhamento</h3>

                <p>
                  Registre as ações de acompanhamento realizadas ou
                  planejadas.
                </p>

                {ficha.acompanhamento.map((acao, indice) => (
                  <label key={indice} className="pd-alerta">
                    <input
                      type="checkbox"
                      checked={acompanhamento.includes(acao)}
                      onChange={() =>
                        alternarLista(acao, acao, setAcompanhamento)
                      }
                    />
                    <span>{acao}</span>
                  </label>
                ))}

                <label style={estilos.label}>
                  Data do acompanhamento
                </label>

                <input
                  type="date"
                  style={estilos.input}
                  value={dataAcompanhamento}
                  onChange={e => setDataAcompanhamento(e.target.value)}
                />
              </section>
            </>
          )}

          {/* SEÇÕES 6 E 7: FAIXA DE 4 A 5 ANOS */}
          {faixa === "4-5" && (
            <>
              <section style={estilos.card}>
                <h3>6. Observações da professora</h3>

                <label style={estilos.label}>
                  Dificuldades observadas
                </label>

                <textarea
                  style={estilos.input}
                  rows={4}
                  value={dificuldadesObservadas}
                  onChange={e => setDificuldadesObservadas(e.target.value)}
                  placeholder="Descreva as dificuldades observadas..."
                />

                <strong>Em quais situações foram observadas?</strong>

                {ficha.situacoes.map((situacao, indice) => (
                  <label key={indice} className="pd-alerta">
                    <input
                      type="checkbox"
                      checked={situacoes.includes(situacao)}
                      onChange={() =>
                        alternarLista(situacao, situacao, setSituacoes)
                      }
                    />
                    <span>{situacao}</span>
                  </label>
                ))}

                <label style={estilos.label}>
                  Outras situações
                </label>

                <textarea
                  style={estilos.input}
                  rows={2}
                  value={outrasSituacoes}
                  onChange={e => setOutrasSituacoes(e.target.value)}
                  placeholder="Descreva outras situações..."
                />

                <label style={estilos.label}>
                  Observações adicionais
                </label>

                <textarea
                  style={estilos.input}
                  rows={4}
                  value={observacoesAdicionais}
                  onChange={e => setObservacoesAdicionais(e.target.value)}
                  placeholder="Outras observações da professora..."
                />
              </section>

              <section style={estilos.card}>
                <h3>7. Acompanhamento e encaminhamentos</h3>

                <p>
                  Há necessidade de acompanhamento?
                </p>

                {[
                  "Sim",
                  "Não",
                  "Necessita de mais observações"
                ].map(opcao => (
                  <label
                    key={opcao}
                    style={{ display: "block", margin: "10px 0" }}
                  >
                    <input
                      type="radio"
                      name="necessidadeAcompanhamento"
                      value={opcao}
                      checked={necessidadeAcompanhamento === opcao}
                      onChange={e =>
                        setNecessidadeAcompanhamento(e.target.value)
                      }
                    />{" "}
                    {opcao}
                  </label>
                ))}

                <hr style={{ border: 0, borderTop: "1px solid #E0E9E1", margin: "18px 0" }} />

                <strong>Ações de acompanhamento</strong>

                {ficha.acompanhamento.map((acao, indice) => (
                  <label key={indice} className="pd-alerta">
                    <input
                      type="checkbox"
                      checked={acompanhamento.includes(acao)}
                      onChange={() =>
                        alternarLista(acao, acao, setAcompanhamento)
                      }
                    />
                    <span>{acao}</span>
                  </label>
                ))}

                <label style={estilos.label}>
                  Data do acompanhamento
                </label>

                <input
                  type="date"
                  style={estilos.input}
                  value={dataAcompanhamento}
                  onChange={e => setDataAcompanhamento(e.target.value)}
                />

                <label style={estilos.label}>
                  Assinatura da professora
                </label>

                <input
                  style={estilos.input}
                  value={professora.nome || ""}
                  readOnly
                />
              </section>
            </>
          )}

          {/* AVISO PEDAGÓGICO */}
          <section style={estilos.card}>
            <p style={{
              background: "#FFF8E8",
              borderLeft: "4px solid #D9A441",
              padding: 14,
              borderRadius: 6
            }}>
              <strong>Importante:</strong> esta ficha é um instrumento
              pedagógico de observação. Não possui finalidade diagnóstica.
              Sinais isolados não confirmam atraso no desenvolvimento.
              Quando houver preocupação persistente, a situação deve ser
              discutida com a família e com a coordenação pedagógica.
              A perda de habilidades anteriormente adquiridas exige
              avaliação profissional sem demora.
            </p>
          </section>

          <div className="pd-opcoes nao-imprimir">
            <button
              type="submit"
              style={estilos.botao}
              disabled={salvando}
            >
              {salvando ? "Salvando ficha..." : "Salvar ficha"}
            </button>

            <button
              type="button"
              style={{ ...estilos.botao, background: "#667B6B" }}
              onClick={(e) => {
                e.preventDefault();
                imprimirFicha();
              }}
            >
              Imprimir / Salvar PDF
            </button>
          </div>
        </form>
      )}

      {/* =====================================================
          TELA: HISTÓRICO
      ====================================================== */}
      {aba === "historico" && alunoSelecionado && (
        <section style={estilos.card}>
          <h2>Histórico de desenvolvimento</h2>

          <p>
            <strong>Aluno:</strong> {alunoSelecionado.nome}
          </p>

          <div className="nao-imprimir">
            <button
              style={estilos.botao}
              onClick={() => carregarRegistros(alunoSelecionado)}
            >
              Atualizar histórico
            </button>
          </div>

          {carregandoRegistros ? (
            <p>Carregando histórico...</p>
          ) : registros.length === 0 ? (
            <p>Este aluno ainda não possui fichas registradas.</p>
          ) : (
            registros.map(registro => {
              const dados = interpretarJson(registro.respostas, {});
              const habilidades = dados.habilidades || {};
              const alertas = interpretarJson(
                registro.sinais_alerta,
                []
              );
              const acoes = interpretarJson(
                registro.acompanhamento,
                []
              );

              const fichaHistorica =
                FICHAS[registro.faixa_etaria];

              return (
                <article
                  key={registro.id}
                  style={{
                    border: "1px solid #DCE7DD",
                    borderRadius: 12,
                    padding: 18,
                    marginTop: 18
                  }}
                >
                  <h3>
                    Ficha — {fichaHistorica?.titulo || registro.faixa_etaria}
                  </h3>

                  <p>
                    <strong>Data da avaliação:</strong>{" "}
                    {formatarData(registro.data_avaliacao)}
                  </p>

                  <p>
                    <strong>Sinais de alerta selecionados:</strong>{" "}
                    {Array.isArray(alertas) && alertas.length > 0
                      ? alertas.length
                      : 0}
                  </p>

                  {fichaHistorica?.secoes?.map((secao, indiceSecao) => (
                    <div key={secao.titulo}>
                      <h4>{secao.titulo}</h4>

                      <ul>
                        {secao.itens.map((item, indiceItem) => {
                          const chave = `${indiceSecao}-${indiceItem}`;
                          const resposta = habilidades[chave];

                          if (!resposta) return null;

                          return (
                            <li key={chave} style={{ marginBottom: 6 }}>
                              {item} — <strong>{resposta}</strong>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}

                  {Array.isArray(alertas) && alertas.length > 0 && (
                    <>
                      <h4>Sinais de alerta observados</h4>
                      <ul>
                        {alertas.map((alerta, indice) => (
                          <li key={indice}>{alerta}</li>
                        ))}
                      </ul>
                    </>
                  )}

                  {registro.observacoes && (
                    <>
                      <h4>Outros sinais de alerta</h4>
                      <p style={{ whiteSpace: "pre-wrap" }}>
                        {registro.observacoes}
                      </p>
                    </>
                  )}

                  {dados.observacoes_professora && (
                    <>
                      <h4>Observações da professora</h4>
                      <p style={{ whiteSpace: "pre-wrap" }}>
                        {dados.observacoes_professora}
                      </p>
                    </>
                  )}

                  {dados.dificuldades_observadas && (
                    <>
                      <h4>Dificuldades observadas</h4>
                      <p style={{ whiteSpace: "pre-wrap" }}>
                        {dados.dificuldades_observadas}
                      </p>
                    </>
                  )}

                  {Array.isArray(dados.situacoes) &&
                    dados.situacoes.length > 0 && (
                      <>
                        <h4>Situações observadas</h4>
                        <ul>
                          {dados.situacoes.map((situacao, indice) => (
                            <li key={indice}>{situacao}</li>
                          ))}
                        </ul>
                      </>
                    )}

                  {dados.outrasSituacoes && (
                    <>
                      <h4>Outras situações</h4>
                      <p>{dados.outrasSituacoes}</p>
                    </>
                  )}

                  {dados.necessidade_acompanhamento && (
                    <p>
                      <strong>Necessidade de acompanhamento:</strong>{" "}
                      {dados.necessidade_acompanhamento}
                    </p>
                  )}

                  {Array.isArray(acoes) && acoes.length > 0 && (
                    <>
                      <h4>Ações de acompanhamento</h4>
                      <ul>
                        {acoes.map((acao, indice) => (
                          <li key={indice}>{acao}</li>
                        ))}
                      </ul>
                    </>
                  )}

                  {dados.data_acompanhamento && (
                    <p>
                      <strong>Data do acompanhamento:</strong>{" "}
                      {formatarData(dados.data_acompanhamento)}
                    </p>
                  )}

                  {dados.observacoes_adicionais && (
                    <>
                      <h4>Observações adicionais</h4>
                      <p style={{ whiteSpace: "pre-wrap" }}>
                        {dados.observacoes_adicionais}
                      </p>
                    </>
                  )}

                  <div className="nao-imprimir" style={{ marginTop: 15 }}>
                    <button
                      style={estilos.botao}
                      onClick={() => {
                        setFaixa(registro.faixa_etaria);
                        setAba("ficha");
                        limparFicha();
                      }}
                    >
                      Criar nova ficha nesta faixa etária
                    </button>
                  </div>
                </article>
              );
            })
          )}
        </section>
      )}
    </main>
  );
}