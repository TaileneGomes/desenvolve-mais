
import { useEffect, useState } from "react";
import { supabase } from "./supabase.js";
import "./ProfessorAuth.css";
import { VERSAO_PRIVACIDADE } from "./privacidade.js";

export default function ProfessorAuth({ onAcessoLiberado, onAbrirPrivacidade }) {
  // Identifica se a página foi aberta pelo link de recuperação.
  const parametros = new URLSearchParams(window.location.search);
  const hash = window.location.hash;

  const veioDaRecuperacao =
    parametros.get("recuperar-senha") === "1" ||
    hash.includes("type=recovery");

  const [modo, setModo] = useState(
    veioDaRecuperacao ? "novaSenha" : "login"
  );

  const [nome, setNome] = useState("");
  const [escola, setEscola] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [novaSenha, setNovaSenha] = useState("");

  const [mostrarSenha, setMostrarSenha] = useState(false);
  const [mostrarNovaSenha, setMostrarNovaSenha] = useState(false);

  const [mensagem, setMensagem] = useState(
    veioDaRecuperacao ? "Digite sua nova senha." : ""
  );

  const [tipoMensagem, setTipoMensagem] = useState(
    veioDaRecuperacao ? "info" : "info"
  );

  const [carregando, setCarregando] = useState(false);
  const [aceitouPrivacidade, setAceitouPrivacidade] = useState(false);

  // Detecta o evento de recuperação enviado pelo Supabase.
  useEffect(() => {
    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((evento) => {
      if (evento === "PASSWORD_RECOVERY") {
        setModo("novaSenha");
        setMensagem("Digite sua nova senha.");
        setTipoMensagem("info");
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  // Traduz erros comuns do Supabase.
  function traduzirErro(erro) {
    const original = (erro?.message || "").toLowerCase();

    if (
      original.includes("invalid login credentials") ||
      original.includes("invalid_credentials")
    ) {
      return "E-mail ou senha incorretos. Confira os dados ou recupere sua senha.";
    }

    if (
      original.includes("invalid email") ||
      original.includes("email address") && original.includes("invalid") ||
      original.includes("unable to validate email")
    ) {
      return "Confira o e-mail informado: ele parece inválido.";
    }

    if (original.includes("email not confirmed")) {
      return "Seu e-mail ainda não foi confirmado. Verifique sua caixa de entrada.";
    }

    if (original.includes("user already registered")) {
      return "Este e-mail já possui cadastro. Tente entrar ou recuperar sua senha.";
    }

    if (original.includes("password should be at least")) {
      return "A senha precisa ter pelo menos 8 caracteres.";
    }

    if (original.includes("rate limit")) {
      return "Muitas tentativas. Aguarde alguns minutos e tente novamente.";
    }

    if (
      original.includes("network") ||
      original.includes("fetch")
    ) {
      return "Falha de conexão. Verifique sua internet e tente novamente.";
    }

    if (
      original.includes("expired") ||
      original.includes("otp_expired") ||
      original.includes("token has expired") ||
      original.includes("invalid token")
    ) {
      return "O link de recuperação expirou ou é inválido. Solicite um novo link.";
    }

    return "Não foi possível concluir a operação. Tente novamente.";
  }

  // Confere se a professora foi aprovada pela administração.
  async function verificarAprovacao(user) {
    const { data, error } = await supabase
      .from("professoras")
      .select("user_id, nome, email, escola, status")
      .eq("user_id", user.id)
      .maybeSingle();

    if (error) {
      throw new Error("Não foi possível verificar seu cadastro.");
    }

    if (!data) {
      throw new Error(
        "Cadastro não encontrado. Entre em contato com a administração."
      );
    }

    const status = String(data.status || "").toLowerCase();

    if (!["aprovada", "aprovado"].includes(status)) {
      await supabase.auth.signOut();

      throw new Error("Seu cadastro ainda aguarda aprovação.");
    }

    // O identificador usado pelo RLS deve ser sempre o UUID
    // da sessão autenticada, isto é, auth.uid().
    const professoraAutenticada = {
      ...data,
      user_id: user.id
    };

    onAcessoLiberado?.(professoraAutenticada);
  }

  // Cadastra uma nova professora.
  async function cadastrar(e) {
    e.preventDefault();

    if (!aceitouPrivacidade) {
      setMensagem(
        "Para solicitar cadastro, confirme que leu o aviso de privacidade."
      );
      setTipoMensagem("erro");
      return;
    }

    setMensagem("");
    setCarregando(true);

    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password: senha,
        options: {
          data: {
            nome: nome.trim(),
            escola: escola.trim(),
            perfil: "professora",
            privacidade_versao: VERSAO_PRIVACIDADE,
            privacidade_aceita_em: new Date().toISOString(),
          },
        },
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        await supabase.auth.signOut();
      }

      setMensagem(
        "Cadastro recebido! Confirme seu e-mail, se solicitado, e aguarde a aprovação da administração."
      );

      setTipoMensagem("sucesso");
      setModo("login");
      setSenha("");
    } catch (error) {
      setMensagem(traduzirErro(error));
      setTipoMensagem("erro");
    } finally {
      setCarregando(false);
    }
  }

  // Realiza login e verifica a aprovação.
  async function entrar(e) {
    e.preventDefault();

    setMensagem("");
    setCarregando(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password: senha,
      });

      if (error) {
        throw error;
      }

      await verificarAprovacao(data.user);
    } catch (error) {
      const mensagensConhecidas = [
        "Seu cadastro ainda aguarda aprovação.",
        "Cadastro não encontrado. Entre em contato com a administração.",
        "Não foi possível verificar seu cadastro.",
      ];

      setMensagem(
        mensagensConhecidas.includes(error.message)
          ? error.message
          : traduzirErro(error)
      );

      setTipoMensagem("erro");
    } finally {
      setCarregando(false);
    }
  }

  // Envia o link de recuperação de senha.
  async function recuperarSenha() {
    if (!email.trim()) {
      setMensagem(
        "Informe seu e-mail para receber o link de recuperação."
      );

      setTipoMensagem("erro");
      return;
    }

    setCarregando(true);
    setMensagem("");

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(
        email.trim(),
        {
          redirectTo: `${window.location.origin}/?recuperar-senha=1`,
        }
      );

      if (error) {
        throw error;
      }

      setMensagem(
        "Se o e-mail estiver cadastrado, enviaremos um link para redefinir sua senha. Verifique também a caixa de spam."
      );

      setTipoMensagem("sucesso");
    } catch (error) {
      setMensagem(traduzirErro(error));
      setTipoMensagem("erro");
    } finally {
      setCarregando(false);
    }
  }

  // Salva a nova senha após a validação do link.
  async function salvarNovaSenha(e) {
    e.preventDefault();

    setMensagem("");

    if (novaSenha.length < 8) {
      setMensagem(
        "A nova senha precisa ter pelo menos 8 caracteres."
      );

      setTipoMensagem("erro");
      return;
    }

    setCarregando(true);

    try {
      // Confirma que existe uma sessão válida de recuperação.
      const { data: sessaoData, error: sessaoErro } =
        await supabase.auth.getSession();

      if (sessaoErro) {
        throw sessaoErro;
      }

      if (!sessaoData.session) {
        throw new Error(
          "Sessão de recuperação não encontrada. Solicite um novo link."
        );
      }

      const { error } = await supabase.auth.updateUser({
        password: novaSenha,
      });

      if (error) {
        throw error;
      }

      setMensagem(
        "Senha alterada com sucesso! Agora você pode entrar com sua nova senha."
      );

      setTipoMensagem("sucesso");
      setSenha("");
      setNovaSenha("");

      await supabase.auth.signOut();

      setModo("login");

      // Limpa o parâmetro de recuperação da URL.
      window.history.replaceState(
        {},
        document.title,
        window.location.pathname
      );
    } catch (error) {
      setMensagem(traduzirErro(error));
      setTipoMensagem("erro");
    } finally {
      setCarregando(false);
    }
  }

  // Alterna entre login e cadastro.
  function alternarModo() {
    setModo(modo === "login" ? "cadastro" : "login");
    setMensagem("");
    setSenha("");
    setNovaSenha("");
  }

  return (
    <main className="prof-auth">
      <section className="prof-auth-card">
        <div className="prof-auth-logo">🌱</div>

        <h1>Desenvolve+</h1>

        <h2>
          {modo === "login" && "Bem-vinda à sua área"}
          {modo === "cadastro" && "Cadastro de professora"}
          {modo === "novaSenha" && "Criar nova senha"}
        </h2>

        <p className="prof-auth-descricao">
          {modo === "login" &&
            "Acompanhe o desenvolvimento infantil com organização e cuidado."}

          {modo === "cadastro" &&
            "Preencha seus dados para solicitar acesso à plataforma."}

          {modo === "novaSenha" &&
            "Escolha uma nova senha para acessar sua área."}
        </p>

        {modo === "novaSenha" ? (
          <form onSubmit={salvarNovaSenha}>
            <label htmlFor="nova-senha">Nova senha</label>

            <div className="prof-auth-senha">
              <input
                id="nova-senha"
                type={mostrarNovaSenha ? "text" : "password"}
                value={novaSenha}
                onChange={(e) => setNovaSenha(e.target.value)}
                placeholder="Digite sua nova senha (mínimo de 8 caracteres)"
                minLength={8}
                autoComplete="new-password"
                required
              />

              <button
                type="button"
                className="prof-auth-olho"
                onClick={() =>
                  setMostrarNovaSenha(!mostrarNovaSenha)
                }
                aria-label={
                  mostrarNovaSenha
                    ? "Ocultar senha"
                    : "Mostrar senha"
                }
              >
                {mostrarNovaSenha ? "🙈" : "👁️"}
              </button>
            </div>

            <button type="submit" disabled={carregando}>
              {carregando ? "Salvando..." : "Salvar nova senha"}
            </button>
          </form>
        ) : (
          <form onSubmit={modo === "login" ? entrar : cadastrar}>
            {modo === "cadastro" && (
              <>
                <label htmlFor="prof-nome">Nome completo</label>

                <input
                  id="prof-nome"
                  type="text"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  placeholder="Seu nome completo"
                  autoComplete="name"
                  required
                />

                <label htmlFor="prof-escola">Escola</label>

                <input
                  id="prof-escola"
                  type="text"
                  value={escola}
                  onChange={(e) => setEscola(e.target.value)}
                  placeholder="Nome da escola"
                  required
                />
              </>
            )}

            <label htmlFor="prof-email">
              E-mail profissional
            </label>

            <input
              id="prof-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="seuemail@exemplo.com"
              autoComplete="email"
              required
            />

            <label htmlFor="prof-senha">Senha</label>

            <div className="prof-auth-senha">
              <input
                id="prof-senha"
                type={mostrarSenha ? "text" : "password"}
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder={
                  modo === "cadastro"
                    ? "Mínimo de 8 caracteres"
                    : "Sua senha"
                }
                minLength={modo === "cadastro" ? 8 : undefined}
                autoComplete={
                  modo === "login"
                    ? "current-password"
                    : "new-password"
                }
                required
              />

              <button
                type="button"
                className="prof-auth-olho"
                onClick={() => setMostrarSenha(!mostrarSenha)}
                aria-label={
                  mostrarSenha
                    ? "Ocultar senha"
                    : "Mostrar senha"
                }
              >
                {mostrarSenha ? "🙈" : "👁️"}
              </button>
            </div>

            {modo === "cadastro" && (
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
                  checked={aceitouPrivacidade}
                  onChange={(e) => setAceitouPrivacidade(e.target.checked)}
                  required
                />
                <span>
                  Li o{" "}
                  <button
                    type="button"
                    className="prof-auth-link"
                    onClick={onAbrirPrivacidade}
                  >
                    aviso de privacidade
                  </button>{" "}
                  e só cadastrarei crianças com autorização da escola/
                  responsáveis, registrando apenas o necessário.
                </span>
              </label>
            )}

            <button type="submit" disabled={carregando}>
              {carregando
                ? "Aguarde..."
                : modo === "login"
                  ? "Entrar na minha área →"
                  : "Solicitar cadastro"}
            </button>

            {modo === "login" && (
              <p style={{ fontSize: 12.5, lineHeight: 1.5 }}>
                Em computador compartilhado, sempre saia da conta ao
                terminar de usar.
              </p>
            )}
          </form>
        )}

        {modo === "login" && (
          <button
            type="button"
            className="prof-auth-link"
            onClick={recuperarSenha}
            disabled={carregando}
          >
            Esqueceu sua senha?
          </button>
        )}

        {mensagem && (
          <p
            className={`prof-auth-mensagem ${tipoMensagem}`}
            role="status"
          >
            {mensagem}
          </p>
        )}

        {modo !== "novaSenha" && (
          <div className="prof-auth-alternativa">
            <span>
              {modo === "login"
                ? "Ainda não tem acesso?"
                : "Já tem cadastro?"}
            </span>

            <button
              type="button"
              className="prof-auth-link"
              onClick={alternarModo}
              disabled={carregando}
            >
              {modo === "login"
                ? "Solicitar cadastro de professora"
                : "Voltar para o login"}
            </button>
          </div>
        )}
      </section>
    </main>
  );
}
