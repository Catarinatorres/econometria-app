import { useMemo, useState } from "react";

export default function App() {
  const questions = [
    {
      id: "y_type",
      title: "1. Qual é o tipo da variável dependente (Y)?",
      options: [
        "Contínua",
        "Binária (0/1)",
        "Contagem",
        "Proporção (0 a 1)",
        "Censurada / truncada",
      ],
    },
    {
      id: "panel",
      title: "2. Seus dados têm dimensão temporal para os mesmos indivíduos/unidades?",
      options: ["Não", "Sim"],
    },
    {
      id: "selection",
      title: "3. Existe possível viés de seleção amostral?",
      options: ["Não", "Sim", "Não sei"],
    },
    {
      id: "endogeneity",
      title: "4. Há suspeita de endogeneidade / causalidade reversa?",
      options: ["Não", "Sim", "Não sei"],
    },
    {
      id: "spatial",
      title: "5. Existe dependência espacial entre as observações?",
      options: ["Não", "Sim", "Não sei"],
    },
  ];

  const [answers, setAnswers] = useState({
    y_type: "Binária (0/1)",
    panel: "Não",
    selection: "Não",
    endogeneity: "Não",
    spatial: "Não",
  });

  const modelCards = useMemo(() => {
    const cards = [];

    const pushCard = (title, why, interpretation, tests) => {
      cards.push({ title, why, interpretation, tests });
    };

    if (answers.y_type === "Contínua") {
      pushCard(
        "MQO (Mínimos Quadrados Ordinários)",
        "Modelo adequado quando a variável dependente é contínua.",
        "Cada coeficiente indica quanto Y varia, em média, quando X aumenta uma unidade, mantendo as demais variáveis constantes.",
        [
          {
            name: "Breusch-Pagan",
            interpretation:
              "Se p-valor < 0,05: há evidência de heterocedasticidade. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de heterocedasticidade.",
          },
          {
            name: "White",
            interpretation:
              "Se p-valor < 0,05: há evidência de heterocedasticidade. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de heterocedasticidade.",
          },
          {
            name: "VIF",
            interpretation:
              "Se VIF ≤ 5: não há indício relevante de multicolinearidade. Se 5 < VIF ≤ 10: há indício relevante de multicolinearidade. Se VIF > 10: a multicolinearidade é considerada forte.",
          },
          {
            name: "RESET de Ramsey",
            interpretation:
              "Se p-valor < 0,05: há evidência de erro de especificação, como forma funcional inadequada ou variável omitida. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de erro de especificação.",
          },
        ]
      );
    }

    if (answers.y_type === "Binária (0/1)") {
      pushCard(
        "Logit",
        "Modelo indicado para variável dependente binária.",
        "Os coeficientes podem ser interpretados por meio do odds ratio, calculado como exp(β). Se exp(β) > 1, há aumento nas chances do evento; se exp(β) < 1, há redução nas chances.",
        [
          {
            name: "Teste de Razão de Verossimilhança",
            interpretation:
              "Se p-valor < 0,05: o modelo com variáveis explicativas apresenta ajuste significativamente melhor que o modelo sem regressoras. Se p-valor ≥ 0,05: não há evidência suficiente de melhora estatisticamente significativa no ajuste.",
          },
          {
            name: "Pseudo R² de McFadden",
            interpretation:
              "Se Pseudo R² < 0,02: ajuste muito fraco. Se 0,02 ≤ Pseudo R² ≤ 0,20: ajuste aceitável ou bom em muitos modelos binários aplicados. Se Pseudo R² > 0,20: ajuste forte, embora a interpretação dependa do contexto.",
          },
          {
            name: "Hosmer-Lemeshow",
            interpretation:
              "Se p-valor ≥ 0,05: não há evidência de falta de ajuste e o modelo é considerado adequadamente ajustado. Se p-valor < 0,05: há evidência de falta de ajuste.",
          },
          {
            name: "Curva ROC / AUC",
            interpretation:
              "Se AUC = 0,50: o modelo não discrimina melhor que o acaso. Se 0,50 < AUC < 0,70: discriminação fraca. Se 0,70 ≤ AUC < 0,80: discriminação aceitável. Se 0,80 ≤ AUC < 0,90: discriminação muito boa. Se AUC ≥ 0,90: discriminação excelente.",
          },
        ]
      );

      pushCard(
        "Probit",
        "Alternativa ao logit baseada na distribuição normal acumulada.",
        "Os coeficientes são usualmente interpretados por efeitos marginais. O efeito marginal indica quanto a probabilidade prevista do evento varia quando a variável explicativa aumenta uma unidade, mantendo as demais constantes.",
        [
          {
            name: "Razão de Verossimilhança",
            interpretation:
              "Se p-valor < 0,05: o modelo com regressoras melhora significativamente o ajuste em relação ao modelo nulo. Se p-valor ≥ 0,05: não há evidência suficiente de melhora estatisticamente significativa.",
          },
          {
            name: "Efeitos marginais",
            interpretation:
              "O efeito marginal mostra a variação na probabilidade prevista do evento quando a variável explicativa aumenta uma unidade, mantendo as demais variáveis constantes.",
          },
        ]
      );
    }

    if (answers.panel === "Sim") {
      pushCard(
        "Modelos de Painel",
        "Utilizados quando há dados das mesmas unidades observadas ao longo do tempo.",
        "Os coeficientes indicam o efeito médio das variáveis explicativas dentro da mesma unidade ao longo do tempo, dependendo da especificação adotada.",
        [
          {
            name: "Teste de Hausman",
            interpretation:
              "Se p-valor < 0,05: rejeita-se a hipótese nula e o modelo de efeitos fixos é preferível. Se p-valor ≥ 0,05: não se rejeita a hipótese nula e o modelo de efeitos aleatórios pode ser utilizado.",
          },
          {
            name: "Teste F para efeitos fixos",
            interpretation:
              "Se p-valor < 0,05: os efeitos fixos são relevantes e devem ser incluídos. Se p-valor ≥ 0,05: não há evidência suficiente para afirmar que os efeitos fixos sejam necessários.",
          },
        ]
      );
    }

    if (answers.spatial === "Sim") {
      pushCard(
        "Modelos Espaciais",
        "Indicado quando observações próximas geograficamente influenciam umas às outras.",
        "Os coeficientes podem captar efeitos diretos e indiretos (spillovers espaciais), a depender da especificação do modelo.",
        [
          {
            name: "Moran's I",
            interpretation:
              "Se p-valor < 0,05: há evidência de autocorrelação espacial. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de autocorrelação espacial.",
          },
          {
            name: "LM Lag / LM Error",
            interpretation:
              "Se LM Lag tiver p-valor < 0,05 e LM Error não: há evidência a favor de modelo com defasagem espacial. Se LM Error tiver p-valor < 0,05 e LM Lag não: há evidência a favor de modelo de erro espacial. Se ambos forem significativos: deve-se comparar as versões robustas e avaliar a especificação mais adequada.",
          },
        ]
      );
    }

    if (answers.selection === "Sim") {
      pushCard(
        "Modelo de Seleção Amostral (Heckman)",
        "Adequado quando há possível viés de seleção amostral.",
        "O modelo busca corrigir situações em que a amostra observada não é aleatória, separando a equação de seleção da equação de resultado.",
        [
          {
            name: "Lambda",
            interpretation:
              "Se p-valor < 0,05 para o lambda: há evidência de viés de seleção. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de viés de seleção.",
          },
        ]
      );
    }

    if (answers.endogeneity === "Sim") {
      pushCard(
        "Variáveis Instrumentais / 2SLS",
        "Adequado quando há suspeita de endogeneidade ou causalidade reversa.",
        "Os coeficientes passam a ser interpretados como efeitos estimados após correção da endogeneidade, desde que os instrumentos sejam válidos.",
        [
          {
            name: "Hausman",
            interpretation:
              "Se p-valor < 0,05 no teste de Hausman: há evidência de endogeneidade e o uso de MQO pode ser inconsistente. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de endogeneidade.",
          },
          {
            name: "F do primeiro estágio",
            interpretation:
              "Se F < 10: há indício de instrumento fraco. Se F ≥ 10: o instrumento tende a ser considerado suficientemente forte, embora a avaliação deva considerar o contexto.",
          },
        ]
      );
    }

    return cards;
  }, [answers]);

  const updateAnswer = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f8fafc",
      color: "#0f172a",
      padding: "24px",
      fontFamily: "Arial, sans-serif",
    },
    container: {
      maxWidth: "1200px",
      margin: "0 auto",
    },
    card: {
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "18px",
      padding: "24px",
      marginBottom: "24px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      gap: "24px",
    },
    buttonRow: {
      display: "flex",
      flexWrap: "wrap",
      gap: "10px",
      marginTop: "14px",
    },
    button: {
      padding: "10px 14px",
      borderRadius: "12px",
      border: "1px solid #cbd5e1",
      background: "#ffffff",
      cursor: "pointer",
    },
    activeButton: {
      padding: "10px 14px",
      borderRadius: "12px",
      border: "1px solid #0f172a",
      background: "#0f172a",
      color: "#ffffff",
      cursor: "pointer",
    },
    ul: {
      paddingLeft: "20px",
      lineHeight: 1.6,
    },
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.card}>
          <h1>Assistente de Escolha de Modelo Econométrico</h1>
          <p>
            Marque as características do seu problema de pesquisa. O sistema
            sugerirá modelos, testes econométricos e explicará como interpretar
            cada resultado.
          </p>
        </div>

        <div style={styles.grid}>
          <div>
            {questions.map((q) => (
              <div key={q.id} style={styles.card}>
                <h2 style={{ fontSize: "18px" }}>{q.title}</h2>
                <div style={styles.buttonRow}>
                  {q.options.map((option) => {
                    const active = answers[q.id] === option;
                    return (
                      <button
                        key={option}
                        onClick={() => updateAnswer(q.id, option)}
                        style={active ? styles.activeButton : styles.button}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div>
            {modelCards.map((card, idx) => (
              <div key={idx} style={styles.card}>
                <h3>{card.title}</h3>

                <div style={{ marginBottom: "12px" }}>
                  <strong>Justificativa</strong>
                  <p>{card.why}</p>
                </div>

                <div style={{ marginBottom: "12px" }}>
                  <strong>Como interpretar os coeficientes</strong>
                  <p>{card.interpretation}</p>
                </div>

                <div>
                  <strong>Testes e interpretação</strong>
                  <ul style={styles.ul}>
                    {card.tests.map((t) => (
                      <li key={t.name}>
                        <strong>{t.name}:</strong> {t.interpretation}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}