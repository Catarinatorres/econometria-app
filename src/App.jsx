import React, { useMemo, useState } from "react";

export default function EconometricsModelChooser() {
  const questions = [
    {
      id: "goal",
      title: "1. Qual é o objetivo principal da análise?",
      options: ["Descrever associação", "Inferir causalidade", "Prever resultados"],
    },
    {
      id: "y_type",
      title: "2. Qual é o tipo da variável dependente (Y)?",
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
      title: "3. Seus dados têm dimensão temporal para as mesmas unidades?",
      options: ["Não", "Sim"],
    },
    {
      id: "selection",
      title: "4. Existe possível viés de seleção amostral?",
      options: ["Não", "Sim", "Não sei"],
    },
    {
      id: "endogeneity",
      title: "5. Há suspeita de endogeneidade / causalidade reversa?",
      options: ["Não", "Sim", "Não sei"],
    },
    {
      id: "spatial",
      title: "6. Existe dependência espacial entre as observações?",
      options: ["Não", "Sim", "Não sei"],
    },
  ];

  const [answers, setAnswers] = useState({
    goal: "Descrever associação",
    y_type: "Binária (0/1)",
    panel: "Não",
    selection: "Não",
    endogeneity: "Não",
    spatial: "Não",
  });

  const updateAnswer = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const alerts = useMemo(() => {
    const notes = [];

    if (answers.y_type === "Binária (0/1)" && answers.endogeneity === "Sim") {
      notes.push({
        level: "warning",
        title: "Logit/Probit não resolvem endogeneidade sozinhos",
        text: "Se a variável dependente for binária e houver suspeita de endogeneidade, logit e probit tratam a natureza binária de Y, mas não corrigem simultaneidade, causalidade reversa ou variável omitida correlacionada com as regressoras. Considere estratégia de identificação, como variáveis instrumentais, desenho quase-experimental ou modelagem estrutural.",
      });
    }

    if (answers.goal === "Inferir causalidade" && answers.endogeneity !== "Não") {
      notes.push({
        level: "warning",
        title: "Causalidade exige estratégia de identificação",
        text: "Se o objetivo é inferir causalidade, não basta escolher o modelo pela forma da variável dependente. É preciso sustentar temporalidade, exogeneidade e identificação causal.",
      });
    }

    if (answers.selection === "Sim") {
      notes.push({
        level: "info",
        title: "Atenção ao mecanismo de entrada na amostra",
        text: "Se a observação do resultado depende de um processo não aleatório, a estimação padrão pode ser enviesada. Avalie modelo de seleção amostral ou discuta a limitação explicitamente.",
      });
    }

    if (answers.panel === "Sim" && answers.goal === "Inferir causalidade") {
      notes.push({
        level: "success",
        title: "Painel pode fortalecer a análise",
        text: "Dados em painel podem ajudar a controlar heterogeneidade não observada constante no tempo, especialmente com efeitos fixos, desde que a especificação seja adequada.",
      });
    }

    if (answers.spatial === "Sim") {
      notes.push({
        level: "info",
        title: "Dependência espacial muda a especificação",
        text: "Se houver autocorrelação espacial, MQO, logit ou outros modelos padrão podem gerar inferência inadequada se a dependência não for tratada corretamente.",
      });
    }

    return notes;
  }, [answers]);

  const modelCards = useMemo(() => {
    const cards = [];

    const pushCard = ({
      title,
      fit,
      why,
      interpretation,
      tests,
      methodsText,
      pros = [],
      cons = [],
    }) => {
      cards.push({ title, fit, why, interpretation, tests, methodsText, pros, cons });
    };

    if (answers.y_type === "Contínua") {
      pushCard({
        title: "MQO (Mínimos Quadrados Ordinários)",
        fit: "Modelo-base para variável dependente contínua.",
        why: "É apropriado quando Y é contínua e a relação média entre Y e as regressoras pode ser aproximada por uma função linear.",
        interpretation:
          "Cada coeficiente indica quanto Y varia, em média, quando a variável explicativa aumenta uma unidade, mantendo as demais constantes.",
        methodsText:
          "Como a variável dependente apresenta natureza contínua, o modelo-base recomendado é o de Mínimos Quadrados Ordinários (MQO), amplamente utilizado para estimar relações lineares entre Y e as variáveis explicativas.",
        tests: [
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
        ],
        pros: ["Interpretação direta", "Ampla aceitação na literatura", "Fácil implementação"],
        cons: ["Sensível a heterocedasticidade", "Não corrige endogeneidade por si só"],
      });
    }

    if (answers.y_type === "Binária (0/1)") {
      pushCard({
        title: "Logit",
        fit: "Muito adequado para variável dependente binária.",
        why: "Garante probabilidades previstas entre 0 e 1 e é amplamente utilizado em estudos de decisão binária.",
        interpretation:
          "Os coeficientes podem ser interpretados por meio do odds ratio, calculado como exp(β). Se exp(β) > 1, há aumento nas chances do evento; se exp(β) < 1, há redução nas chances.",
        methodsText:
          "Como a variável dependente é dicotômica, recomenda-se a estimação de modelos logit, que preservam a natureza probabilística do fenômeno e evitam previsões fora do intervalo [0,1].",
        tests: [
          {
            name: "Teste de Razão de Verossimilhança",
            interpretation:
              "Se p-valor < 0,05: o modelo com regressoras apresenta ajuste significativamente melhor que o modelo sem regressoras. Se p-valor ≥ 0,05: não há evidência suficiente de melhora estatisticamente significativa no ajuste.",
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
        ],
        pros: ["Probabilidades válidas", "Odds ratio facilita interpretação", "Muito usado em economia aplicada"],
        cons: ["Pseudo R² costuma ser baixo", "Não resolve endogeneidade sozinho"],
      });

      pushCard({
        title: "Probit",
        fit: "Alternativa adequada ao logit para variável binária.",
        why: "Baseia-se na distribuição normal acumulada e costuma produzir resultados substantivamente próximos aos do logit.",
        interpretation:
          "Os coeficientes são usualmente interpretados por efeitos marginais. O efeito marginal indica quanto a probabilidade prevista do evento varia quando a variável explicativa aumenta uma unidade, mantendo as demais constantes.",
        methodsText:
          "Outra especificação adequada para variável dependente dicotômica é o modelo probit, especialmente quando se prefere interpretar os resultados via efeitos marginais.",
        tests: [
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
        ],
        pros: ["Base teórica elegante", "Resultados próximos ao logit"],
        cons: ["Interpretação menos intuitiva", "Também não corrige endogeneidade por si só"],
      });
    }

    if (answers.y_type === "Contagem") {
      pushCard({
        title: "Poisson / Binomial Negativa",
        fit: "Modelos recomendados para variáveis de contagem.",
        why: "Quando Y representa número de ocorrências, modelos de contagem são mais apropriados que MQO.",
        interpretation:
          "Os coeficientes são interpretados em termos de variação na taxa esperada de ocorrência do evento. Em muitos casos, usa-se exp(β) para interpretar o efeito multiplicativo.",
        methodsText:
          "Como a variável dependente representa contagem de eventos, a modelagem deve considerar especificações próprias para dados discretos, como Poisson ou Binomial Negativa.",
        tests: [
          {
            name: "Teste de overdispersion",
            interpretation:
              "Se p-valor < 0,05: há evidência de sobredispersão e o Poisson pode ser inadequado, favorecendo a Binomial Negativa. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de sobredispersão.",
          },
          {
            name: "Razão de Verossimilhança",
            interpretation:
              "Se p-valor < 0,05: o modelo com regressoras apresenta melhora estatisticamente significativa de ajuste em relação ao modelo nulo. Se p-valor ≥ 0,05: não há evidência suficiente dessa melhora.",
          },
        ],
        pros: ["Adequado à natureza discreta dos dados", "Melhor que MQO para contagens"],
        cons: ["Poisson pode falhar com sobredispersão", "Interpretação exige cuidado"],
      });
    }

    if (answers.y_type === "Proporção (0 a 1)") {
      pushCard({
        title: "Fractional Logit / Beta Regression",
        fit: "Modelos adequados para proporções e taxas.",
        why: "Quando Y está restrita ao intervalo entre 0 e 1, a modelagem deve respeitar esses limites.",
        interpretation:
          "Os coeficientes mostram como mudanças em X afetam a média esperada da proporção, embora a interpretação exata dependa da função de ligação usada.",
        methodsText:
          "Como a variável dependente assume valores proporcionais entre 0 e 1, recomenda-se o uso de modelos específicos para frações, a fim de preservar os limites naturais da variável.",
        tests: [
          {
            name: "Teste de especificação",
            interpretation:
              "Se p-valor < 0,05: há evidência de possível especificação inadequada. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de má especificação.",
          },
        ],
        pros: ["Respeita o limite entre 0 e 1", "Mais adequado que MQO"],
        cons: ["Menos intuitivo para iniciantes"],
      });
    }

    if (answers.y_type === "Censurada / truncada") {
      pushCard({
        title: "Tobit",
        fit: "Adequado quando a variável dependente é censurada.",
        why: "Se parte da distribuição está limitada por regra de observação, o Tobit pode ser mais adequado que o MQO.",
        interpretation:
          "Os coeficientes se referem à variável latente subjacente; a interpretação direta sobre Y observada exige cuidado adicional.",
        methodsText:
          "Quando a variável dependente é observada apenas acima ou abaixo de um determinado limite, a censura deve ser incorporada explicitamente ao modelo.",
        tests: [
          {
            name: "Razão de Verossimilhança",
            interpretation:
              "Se p-valor < 0,05: o modelo com regressoras melhora significativamente o ajuste em relação ao modelo nulo. Se p-valor ≥ 0,05: não há evidência suficiente dessa melhora.",
          },
        ],
        pros: ["Trata censura explicitamente"],
        cons: ["Interpretação menos intuitiva", "Depende de suposições relativamente fortes"],
      });
    }

    if (answers.panel === "Sim") {
      pushCard({
        title: "Modelos de Painel (Efeitos Fixos / Efeitos Aleatórios)",
        fit: "Relevantes quando há repetição das mesmas unidades no tempo.",
        why: "Permitem controlar heterogeneidade não observada e explorar variação temporal.",
        interpretation:
          "Os coeficientes indicam o efeito médio das variáveis explicativas dentro da mesma unidade ao longo do tempo, dependendo da especificação escolhida.",
        methodsText:
          "Diante da estrutura longitudinal dos dados, a análise pode ser fortalecida por modelos em painel, que exploram simultaneamente a dimensão temporal e a dimensão entre unidades.",
        tests: [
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
        ],
        pros: ["Controla heterogeneidade constante no tempo", "Fortalece análise longitudinal"],
        cons: ["Exige dados organizados por unidade e tempo"],
      });
    }

    if (answers.spatial === "Sim") {
      pushCard({
        title: "Modelos Espaciais",
        fit: "Relevantes quando há dependência geográfica entre observações.",
        why: "Se unidades próximas se influenciam, a ignorância da estrutura espacial pode comprometer a inferência.",
        interpretation:
          "Os coeficientes podem captar efeitos diretos e indiretos (spillovers espaciais), a depender da especificação do modelo.",
        methodsText:
          "Na presença de dependência espacial, recomenda-se avaliar modelos que incorporem explicitamente a interação entre unidades geograficamente próximas.",
        tests: [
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
        ],
        pros: ["Capta spillovers geográficos"],
        cons: ["Exige matriz de pesos espaciais e maior cuidado na especificação"],
      });
    }

    if (answers.selection === "Sim") {
      pushCard({
        title: "Modelo de Seleção Amostral (Heckman)",
        fit: "Relevante quando há possível viés de seleção amostral.",
        why: "Se a observação do resultado depende de um processo não aleatório, o modelo padrão pode gerar viés.",
        interpretation:
          "O modelo separa a equação de seleção da equação de resultado. A significância do lambda é um indício importante da presença de seleção não aleatória.",
        methodsText:
          "Quando a amostra observada pode resultar de um mecanismo de seleção não aleatório, convém avaliar modelos específicos de correção de seleção amostral.",
        tests: [
          {
            name: "Lambda",
            interpretation:
              "Se p-valor < 0,05 para o lambda: há evidência de viés de seleção. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de viés de seleção.",
          },
        ],
        pros: ["Corrige seleção não aleatória"],
        cons: ["Exige boa especificação e, idealmente, variável de exclusão plausível"],
      });
    }

    if (answers.endogeneity === "Sim") {
      pushCard({
        title: "Variáveis Instrumentais / 2SLS",
        fit: "Relevante quando há endogeneidade ou causalidade reversa.",
        why: "Se X estiver correlacionada com o erro, MQO e outros estimadores padrão podem ser inconsistentes.",
        interpretation:
          "Os coeficientes passam a ser interpretados como efeitos estimados após correção da endogeneidade, desde que os instrumentos sejam válidos e suficientemente fortes.",
        methodsText:
          "Na presença de potencial endogeneidade, recomenda-se considerar estratégias de identificação, como variáveis instrumentais, para reduzir o viés de simultaneidade ou causalidade reversa.",
        tests: [
          {
            name: "Hausman",
            interpretation:
              "Se p-valor < 0,05 no teste de Hausman: há evidência de endogeneidade e o uso de estimadores padrão pode ser inconsistente. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de endogeneidade.",
          },
          {
            name: "F do primeiro estágio",
            interpretation:
              "Se F < 10: há indício de instrumento fraco. Se F ≥ 10: o instrumento tende a ser considerado suficientemente forte, embora a avaliação deva considerar o contexto.",
          },
        ],
        pros: ["Enfrenta causalidade reversa", "Melhora interpretação causal"],
        cons: ["Difícil encontrar instrumento válido"],
      });
    }

    return cards;
  }, [answers]);

  const suggestedPath = useMemo(() => {
    if (answers.goal === "Inferir causalidade") {
      if (answers.endogeneity === "Sim") return "Prioridade: estratégia de identificação causal + modelo compatível com a forma de Y.";
      if (answers.panel === "Sim") return "Prioridade: explorar painel e avaliar efeitos fixos/aleatórios conforme hipótese e testes.";
      return "Prioridade: verificar temporalidade, validade causal e possíveis vieses antes de interpretar coeficientes como causais.";
    }
    if (answers.goal === "Prever resultados") {
      return "Prioridade: capacidade preditiva, validação e desempenho fora da amostra, além da coerência com a forma de Y.";
    }
    return "Prioridade: escolher o modelo compatível com a forma de Y e reportar testes de ajuste e diagnóstico.";
  }, [answers]);

  const methodsDraft = useMemo(() => {
    const firstCard = modelCards[0];
    if (!firstCard) return "Selecione as características do estudo para gerar um rascunho metodológico.";

    let txt = `${firstCard.methodsText}`;

    if (answers.goal === "Descrever associação") {
      txt += " O foco analítico recai sobre a identificação de associações estatísticas entre a variável dependente e os regressores, sem pretensão automática de interpretação causal estrita.";
    }
    if (answers.goal === "Inferir causalidade") {
      txt += " Como o objetivo é aproximar uma interpretação causal, a análise deve ser acompanhada de discussão explícita sobre temporalidade, exogeneidade e possíveis fontes de endogeneidade.";
    }
    if (answers.panel === "Sim") {
      txt += " A presença de estrutura em painel sugere a necessidade de avaliar modelos com efeitos fixos e efeitos aleatórios.";
    }
    if (answers.selection === "Sim") {
      txt += " Também convém discutir a possibilidade de viés de seleção amostral.";
    }
    if (answers.endogeneity === "Sim") {
      txt += " Além disso, a presença potencial de endogeneidade exige cautela na interpretação dos coeficientes e pode demandar estratégia adicional de identificação.";
    }
    if (answers.spatial === "Sim") {
      txt += " Caso exista dependência espacial, a especificação do modelo deve incorporar esse padrão para evitar inferência inadequada.";
    }

    return txt;
  }, [answers, modelCards]);

  const styles = {
    page: {
      minHeight: "100vh",
      background: "#f8fafc",
      color: "#0f172a",
      padding: "24px",
      fontFamily: "Arial, sans-serif",
    },
    container: { maxWidth: "1280px", margin: "0 auto" },
    hero: {
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "20px",
      padding: "28px",
      marginBottom: "24px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
    },
    grid: {
      display: "grid",
      gridTemplateColumns: "1fr 1.15fr",
      gap: "24px",
      alignItems: "start",
    },
    card: {
      background: "#ffffff",
      border: "1px solid #e2e8f0",
      borderRadius: "18px",
      padding: "22px",
      marginBottom: "20px",
      boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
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
      color: "#334155",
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
    summary: {
      background: "#eef2ff",
      border: "1px solid #c7d2fe",
      color: "#312e81",
      borderRadius: "16px",
      padding: "16px",
      marginTop: "16px",
      lineHeight: 1.6,
    },
    alertBase: {
      borderRadius: "16px",
      padding: "16px",
      marginBottom: "14px",
      lineHeight: 1.6,
    },
    ul: { paddingLeft: "20px", lineHeight: 1.7 },
    badge: {
      display: "inline-block",
      padding: "6px 10px",
      borderRadius: "999px",
      fontSize: "12px",
      fontWeight: 700,
      background: "#e2e8f0",
      color: "#0f172a",
      marginBottom: "10px",
    },
    methodsBox: {
      whiteSpace: "pre-wrap",
      background: "#f8fafc",
      border: "1px solid #e2e8f0",
      borderRadius: "16px",
      padding: "16px",
      lineHeight: 1.7,
    },
  };

  const getAlertStyle = (level) => {
    if (level === "warning") {
      return { ...styles.alertBase, background: "#fff7ed", border: "1px solid #fdba74", color: "#9a3412" };
    }
    if (level === "success") {
      return { ...styles.alertBase, background: "#ecfdf5", border: "1px solid #86efac", color: "#166534" };
    }
    return { ...styles.alertBase, background: "#eff6ff", border: "1px solid #93c5fd", color: "#1d4ed8" };
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.hero}>
          <h1 style={{ margin: 0, fontSize: "34px" }}>Assistente de Escolha de Modelo Econométrico</h1>
          <p style={{ marginTop: "12px", color: "#475569", lineHeight: 1.7 }}>
            Ferramenta interativa para selecionar modelos econométricos, interpretar coeficientes, compreender testes de diagnóstico e gerar um rascunho de justificativa metodológica para artigos e relatórios.
          </p>
          <div style={styles.summary}>
            <strong>Direção sugerida:</strong> {suggestedPath}
          </div>
        </div>

        <div style={styles.grid}>
          <div>
            {questions.map((q) => (
              <div key={q.id} style={styles.card}>
                <h2 style={{ fontSize: "18px", marginTop: 0 }}>{q.title}</h2>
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

            <div style={styles.card}>
              <h2 style={{ fontSize: "18px", marginTop: 0 }}>Alertas metodológicos automáticos</h2>
              {alerts.length === 0 ? (
                <p style={{ color: "#475569" }}>Nenhum alerta crítico foi acionado com a combinação atual.</p>
              ) : (
                alerts.map((alert, idx) => (
                  <div key={idx} style={getAlertStyle(alert.level)}>
                    <strong>{alert.title}</strong>
                    <div style={{ marginTop: "6px" }}>{alert.text}</div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div>
            <div style={styles.card}>
              <h2 style={{ fontSize: "18px", marginTop: 0 }}>Rascunho de justificativa metodológica</h2>
              <div style={styles.methodsBox}>{methodsDraft}</div>
            </div>

            {modelCards.map((card, idx) => (
              <div key={idx} style={styles.card}>
                <div style={styles.badge}>{card.fit}</div>
                <h3 style={{ marginTop: 0 }}>{card.title}</h3>

                <div style={{ marginBottom: "14px" }}>
                  <strong>Justificativa</strong>
                  <p style={{ marginBottom: 0 }}>{card.why}</p>
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <strong>Como interpretar os coeficientes</strong>
                  <p style={{ marginBottom: 0 }}>{card.interpretation}</p>
                </div>

                <div style={{ marginBottom: "14px" }}>
                  <strong>Testes e interpretação</strong>
                  <ul style={styles.ul}>
                    {card.tests.map((t) => (
                      <li key={t.name}>
                        <strong>{t.name}:</strong> {t.interpretation}
                      </li>
                    ))}
                  </ul>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div>
                    <strong>Pontos fortes</strong>
                    <ul style={styles.ul}>
                      {card.pros.map((p) => (
                        <li key={p}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div>
                    <strong>Pontos de atenção</strong>
                    <ul style={styles.ul}>
                      {card.cons.map((c) => (
                        <li key={c}>{c}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
