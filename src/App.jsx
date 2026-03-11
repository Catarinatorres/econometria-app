import React, { useMemo, useState } from "react";

export default function EconometricsModelChooser() {
  const questions = [
    {
      id: "goal",
      title: "1. Qual é o objetivo principal da análise?",
      options: ["Descrever associação", "Inferir causalidade", "Prever resultados"],
    },
    {
      id: "software",
      title: "2. Em qual software você quer rodar a análise?",
      options: ["R", "Python", "Stata"],
    },
    {
      id: "analysis_stage",
      title: "3. Em qual etapa da análise você está?",
      options: [
        "Estatística descritiva",
        "Escolha de gráfico",
        "Modelo econométrico",
        "Diagnósticos / testes",
      ],
    },
    {
      id: "goal_graph",
      title: "4. Se estiver pensando em gráfico: quantas variáveis quer visualizar?",
      options: ["Não se aplica", "Uma variável", "Duas variáveis", "Várias variáveis"],
    },
    {
      id: "y_type",
      title: "5. Qual é o tipo da variável dependente (Y)?",
      options: [
        "Contínua",
        "Binária (0/1)",
        "Contagem",
        "Proporção (0 a 1)",
        "Censurada / truncada",
        "Não se aplica",
      ],
    },
    {
      id: "x_type",
      title: "6. Qual é o tipo predominante das variáveis explicativas?",
      options: ["Contínuas", "Categóricas", "Mistas", "Não se aplica"],
    },
    {
      id: "panel",
      title: "7. Seus dados têm dimensão temporal para as mesmas unidades?",
      options: ["Não", "Sim"],
    },
    {
      id: "selection",
      title: "8. Existe possível viés de seleção amostral?",
      options: ["Não", "Sim", "Não sei"],
    },
    {
      id: "endogeneity",
      title: "9. Há suspeita de endogeneidade / causalidade reversa?",
      options: ["Não", "Sim", "Não sei"],
    },
    {
      id: "spatial",
      title: "10. Existe dependência espacial entre as observações?",
      options: ["Não", "Sim", "Não sei"],
    },
  ];

  const [answers, setAnswers] = useState({
    goal: "Descrever associação",
    software: "R",
    analysis_stage: "Modelo econométrico",
    goal_graph: "Não se aplica",
    y_type: "Binária (0/1)",
    x_type: "Mistas",
    panel: "Não",
    selection: "Não",
    endogeneity: "Não",
    spatial: "Não",
  });

  const updateAnswer = (key, value) => {
    setAnswers((prev) => ({ ...prev, [key]: value }));
  };

  const escapeHtml = (str) =>
    str
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;");

  const buildCodeBlock = (language, code) => ({ language, code: code.trim() });

  const softwareBlocks = {
    descriptive: {
      R: {
        packages: buildCodeBlock(
          "r",
          `install.packages(c("dplyr", "psych", "skimr", "janitor"))
library(dplyr)
library(psych)
library(skimr)
library(janitor)`
        ),
        code: buildCodeBlock(
          "r",
          `# Exemplo geral de estatística descritiva
skim(dados)

describe(dados)

# Frequência de variável categórica
dados %>% count(sexo) %>% mutate(percentual = 100 * n / sum(n))

# Resumo de variável contínua
dados %>%
  summarise(
    media = mean(nota, na.rm = TRUE),
    mediana = median(nota, na.rm = TRUE),
    dp = sd(nota, na.rm = TRUE),
    minimo = min(nota, na.rm = TRUE),
    maximo = max(nota, na.rm = TRUE)
  )`
        ),
      },
      Python: {
        packages: buildCodeBlock(
          "python",
          `pip install pandas numpy scipy seaborn matplotlib` 
        ),
        code: buildCodeBlock(
          "python",
          `import pandas as pd
import numpy as np

# Estatística descritiva geral
print(df.describe(include="all"))

# Frequência de variável categórica
freq = df["sexo"].value_counts(dropna=False)
prop = df["sexo"].value_counts(normalize=True, dropna=False) * 100
print(pd.DataFrame({"frequencia": freq, "percentual": prop}))

# Resumo de variável contínua
print(df["nota"].agg(["mean", "median", "std", "min", "max"]))`
        ),
      },
      Stata: {
        packages: buildCodeBlock(
          "stata",
          `* Em Stata, boa parte dos comandos já vem nativa
ssc install outreg2, replace
ssc install estout, replace` 
        ),
        code: buildCodeBlock(
          "stata",
          `summarize nota, detail

tab sexo

tab sexo, missing

tab sexo, missing nolabel

codebook`
        ),
      },
    },
    graphics: {
      R: {
        packages: buildCodeBlock(
          "r",
          `install.packages(c("ggplot2", "dplyr"))
library(ggplot2)
library(dplyr)`
        ),
        oneContinuous: buildCodeBlock(
          "r",
          `# Histograma
 ggplot(dados, aes(x = nota)) +
  geom_histogram(bins = 30) +
  labs(title = "Distribuição da nota")

# Boxplot
 ggplot(dados, aes(y = nota)) +
  geom_boxplot() +
  labs(title = "Boxplot da nota")`
        ),
        oneCategorical: buildCodeBlock(
          "r",
          `ggplot(dados, aes(x = sexo)) +
  geom_bar() +
  labs(title = "Distribuição por sexo")`
        ),
        twoContinuous: buildCodeBlock(
          "r",
          `ggplot(dados, aes(x = violencia, y = nota)) +
  geom_point() +
  geom_smooth(method = "lm", se = TRUE) +
  labs(title = "Violência e desempenho escolar")`
        ),
        categoricalContinuous: buildCodeBlock(
          "r",
          `ggplot(dados, aes(x = sexo, y = nota)) +
  geom_boxplot() +
  labs(title = "Nota por sexo")`
        ),
      },
      Python: {
        packages: buildCodeBlock(
          "python",
          `pip install pandas seaborn matplotlib` 
        ),
        oneContinuous: buildCodeBlock(
          "python",
          `import seaborn as sns
import matplotlib.pyplot as plt

sns.histplot(data=df, x="nota", bins=30)
plt.title("Distribuição da nota")
plt.show()

sns.boxplot(data=df, y="nota")
plt.title("Boxplot da nota")
plt.show()`
        ),
        oneCategorical: buildCodeBlock(
          "python",
          `sns.countplot(data=df, x="sexo")
plt.title("Distribuição por sexo")
plt.show()`
        ),
        twoContinuous: buildCodeBlock(
          "python",
          `sns.regplot(data=df, x="violencia", y="nota")
plt.title("Violência e desempenho escolar")
plt.show()`
        ),
        categoricalContinuous: buildCodeBlock(
          "python",
          `sns.boxplot(data=df, x="sexo", y="nota")
plt.title("Nota por sexo")
plt.show()`
        ),
      },
      Stata: {
        packages: buildCodeBlock(
          "stata",
          `* Gráficos básicos são nativos no Stata` 
        ),
        oneContinuous: buildCodeBlock(
          "stata",
          `histogram nota, percent
graph box nota`
        ),
        oneCategorical: buildCodeBlock(
          "stata",
          `graph bar (count), over(sexo)`
        ),
        twoContinuous: buildCodeBlock(
          "stata",
          `twoway (scatter nota violencia) (lfit nota violencia)`
        ),
        categoricalContinuous: buildCodeBlock(
          "stata",
          `graph box nota, over(sexo)`
        ),
      },
    },
    models: {
      R: {
        olsPackages: buildCodeBlock(
          "r",
          `install.packages(c("lmtest", "sandwich", "car"))
library(lmtest)
library(sandwich)
library(car)`
        ),
        olsCode: buildCodeBlock(
          "r",
          `modelo <- lm(y ~ x1 + x2 + x3, data = dados)
summary(modelo)

# Erros-padrão robustos
coeftest(modelo, vcov = vcovHC(modelo, type = "HC1"))

# Diagnósticos
bptest(modelo)
vif(modelo)
resettest(modelo)`
        ),
        logitPackages: buildCodeBlock(
          "r",
          `install.packages(c("ResourceSelection", "pROC", "car", "lmtest"))
library(ResourceSelection)
library(pROC)
library(car)
library(lmtest)`
        ),
        logitCode: buildCodeBlock(
          "r",
          `modelo <- glm(y ~ x1 + x2 + x3, data = dados, family = binomial(link = "logit"))
summary(modelo)
exp(coef(modelo))

# Testes
hoslem.test(dados$y, fitted(modelo))
roc_obj <- roc(dados$y, fitted(modelo))
auc(roc_obj)
vif(modelo)`
        ),
        probitPackages: buildCodeBlock(
          "r",
          `install.packages(c("margins", "lmtest"))
library(margins)
library(lmtest)`
        ),
        probitCode: buildCodeBlock(
          "r",
          `modelo <- glm(y ~ x1 + x2 + x3, data = dados, family = binomial(link = "probit"))
summary(modelo)

# Efeitos marginais
margins(modelo)`
        ),
        countPackages: buildCodeBlock(
          "r",
          `install.packages(c("MASS", "AER"))
library(MASS)
library(AER)`
        ),
        countCode: buildCodeBlock(
          "r",
          `# Poisson
modelo_pois <- glm(y ~ x1 + x2 + x3, family = poisson(link = "log"), data = dados)
summary(modelo_pois)

# Binomial Negativa
modelo_nb <- glm.nb(y ~ x1 + x2 + x3, data = dados)
summary(modelo_nb)

# Verificação simples de sobredispersão
disp <- sum(residuals(modelo_pois, type = "pearson")^2) / modelo_pois$df.residual
disp`
        ),
        panelPackages: buildCodeBlock(
          "r",
          `install.packages(c("plm", "lmtest", "sandwich"))
library(plm)
library(lmtest)
library(sandwich)`
        ),
        panelCode: buildCodeBlock(
          "r",
          `dados_painel <- pdata.frame(dados, index = c("id", "tempo"))

modelo_fe <- plm(y ~ x1 + x2 + x3, data = dados_painel, model = "within")
modelo_re <- plm(y ~ x1 + x2 + x3, data = dados_painel, model = "random")

summary(modelo_fe)
summary(modelo_re)
phtest(modelo_fe, modelo_re)`
        ),
        ivPackages: buildCodeBlock(
          "r",
          `install.packages(c("AER", "ivpack"))
library(AER)`
        ),
        ivCode: buildCodeBlock(
          "r",
          `modelo_iv <- ivreg(y ~ x1 + x2 + x3 | z1 + x2 + x3, data = dados)
summary(modelo_iv, diagnostics = TRUE)`
        ),
      },
      Python: {
        olsPackages: buildCodeBlock(
          "python",
          `pip install pandas statsmodels linearmodels scipy` 
        ),
        olsCode: buildCodeBlock(
          "python",
          `import statsmodels.api as sm
from statsmodels.stats.diagnostic import het_breuschpagan, linear_reset
from statsmodels.stats.outliers_influence import variance_inflation_factor

X = df[["x1", "x2", "x3"]]
X = sm.add_constant(X)
y = df["y"]
modelo = sm.OLS(y, X).fit(cov_type="HC1")
print(modelo.summary())`
        ),
        logitPackages: buildCodeBlock(
          "python",
          `pip install pandas statsmodels scikit-learn` 
        ),
        logitCode: buildCodeBlock(
          "python",
          `import statsmodels.api as sm
from sklearn.metrics import roc_auc_score

X = df[["x1", "x2", "x3"]]
X = sm.add_constant(X)
y = df["y"]
modelo = sm.Logit(y, X).fit()
print(modelo.summary())
print("Odds ratios:\n", np.exp(modelo.params))
print("AUC:", roc_auc_score(y, modelo.predict(X)))`
        ),
        probitPackages: buildCodeBlock(
          "python",
          `pip install pandas statsmodels` 
        ),
        probitCode: buildCodeBlock(
          "python",
          `import statsmodels.api as sm
X = df[["x1", "x2", "x3"]]
X = sm.add_constant(X)
y = df["y"]
modelo = sm.Probit(y, X).fit()
print(modelo.summary())`
        ),
        countPackages: buildCodeBlock(
          "python",
          `pip install pandas statsmodels` 
        ),
        countCode: buildCodeBlock(
          "python",
          `import statsmodels.api as sm
X = df[["x1", "x2", "x3"]]
X = sm.add_constant(X)
y = df["y"]
modelo_pois = sm.Poisson(y, X).fit()
print(modelo_pois.summary())`
        ),
        panelPackages: buildCodeBlock(
          "python",
          `pip install pandas statsmodels linearmodels` 
        ),
        panelCode: buildCodeBlock(
          "python",
          `from linearmodels.panel import PanelOLS

df_panel = df.set_index(["id", "tempo"])
modelo = PanelOLS.from_formula("y ~ x1 + x2 + x3 + EntityEffects", data=df_panel).fit()
print(modelo.summary)`
        ),
        ivPackages: buildCodeBlock(
          "python",
          `pip install pandas linearmodels` 
        ),
        ivCode: buildCodeBlock(
          "python",
          `from linearmodels.iv import IV2SLS

modelo_iv = IV2SLS.from_formula("y ~ 1 + x2 + x3 + [x1 ~ z1]", data=df).fit()
print(modelo_iv.summary)`
        ),
      },
      Stata: {
        olsPackages: buildCodeBlock(
          "stata",
          `* Comandos principais já são nativos
ssc install outreg2, replace` 
        ),
        olsCode: buildCodeBlock(
          "stata",
          `reg y x1 x2 x3, vce(robust)
estat hettest
estat vif
ovtest`
        ),
        logitPackages: buildCodeBlock(
          "stata",
          `* Comandos principais são nativos` 
        ),
        logitCode: buildCodeBlock(
          "stata",
          `logit y x1 x2 x3
estat gof
lroc
estat classification`
        ),
        probitPackages: buildCodeBlock(
          "stata",
          `* Comandos principais são nativos` 
        ),
        probitCode: buildCodeBlock(
          "stata",
          `probit y x1 x2 x3
margins, dydx(*)`
        ),
        countPackages: buildCodeBlock(
          "stata",
          `* Comandos principais são nativos` 
        ),
        countCode: buildCodeBlock(
          "stata",
          `poisson y x1 x2 x3
nbreg y x1 x2 x3`
        ),
        panelPackages: buildCodeBlock(
          "stata",
          `* Comandos principais são nativos` 
        ),
        panelCode: buildCodeBlock(
          "stata",
          `xtset id tempo
xtreg y x1 x2 x3, fe
xtreg y x1 x2 x3, re
hausman fe re`
        ),
        ivPackages: buildCodeBlock(
          "stata",
          `* Comandos principais são nativos` 
        ),
        ivCode: buildCodeBlock(
          "stata",
          `ivregress 2sls y (x1 = z1) x2 x3
estat firststage
estat endogenous`
        ),
      },
    },
  };

  const alerts = useMemo(() => {
    const notes = [];

    if (answers.y_type === "Binária (0/1)" && answers.endogeneity === "Sim") {
      notes.push({
        level: "warning",
        title: "Logit/Probit não resolvem endogeneidade sozinhos",
        text: "Se a variável dependente for binária e houver suspeita de endogeneidade, logit e probit tratam a forma de Y, mas não corrigem simultaneidade, causalidade reversa ou variável omitida correlacionada com as regressoras.",
      });
    }

    if (answers.goal === "Inferir causalidade" && answers.endogeneity !== "Não") {
      notes.push({
        level: "warning",
        title: "Causalidade exige estratégia de identificação",
        text: "Se o objetivo é inferir causalidade, não basta escolher o modelo pela forma da variável dependente. É preciso discutir temporalidade, exogeneidade e identificação causal.",
      });
    }

    if (answers.selection === "Sim") {
      notes.push({
        level: "info",
        title: "Atenção ao mecanismo de seleção da amostra",
        text: "Se a observação do resultado depende de um processo não aleatório, o modelo padrão pode gerar viés. Avalie correção de seleção ou discuta a limitação explicitamente.",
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
        text: "Se houver autocorrelação espacial, modelos padrão podem gerar inferência inadequada se a dependência não for tratada corretamente.",
      });
    }

    return notes;
  }, [answers]);

  const graphSuggestion = useMemo(() => {
    const s = answers.software;
    const g = softwareBlocks.graphics[s];
    const stageActive = answers.analysis_stage === "Escolha de gráfico";
    if (!stageActive) return null;

    let title = "Gráfico sugerido";
    let why = "";
    let codeBlock = null;
    let graphWarning = "";

    if (answers.goal_graph === "Uma variável") {
      if (answers.x_type === "Contínuas" || answers.y_type === "Contínua") {
        title = "Histograma ou boxplot";
        why = "Quando a variável é numérica, histograma e boxplot ajudam a visualizar distribuição, dispersão e outliers.";
        codeBlock = g.oneContinuous;
      } else {
        title = "Gráfico de barras";
        why = "Quando a variável é categórica, o gráfico de barras é a escolha padrão para mostrar frequências ou proporções.";
        codeBlock = g.oneCategorical;
      }
    } else if (answers.goal_graph === "Duas variáveis") {
      if (answers.x_type === "Contínuas" && answers.y_type === "Contínua") {
        title = "Scatterplot com linha de tendência";
        why = "Quando duas variáveis são numéricas, o gráfico de dispersão é o mais adequado para visualizar associação linear ou não linear.";
        codeBlock = g.twoContinuous;
      } else {
        title = "Boxplot por categoria";
        why = "Quando uma variável é categórica e a outra é contínua, o boxplot compara a distribuição da variável numérica entre grupos.";
        codeBlock = g.categoricalContinuous;
      }
    } else if (answers.goal_graph === "Várias variáveis") {
      title = "Comece com barras, boxplots e gráficos facetados";
      why = "Quando há múltiplas variáveis, o ideal é evitar poluição visual e começar por gráficos simples, comparativos e facetados.";
      codeBlock = g.categoricalContinuous;
      graphWarning = "Evite gráfico de pizza para muitas categorias e evite gráficos 3D em trabalhos científicos.";
    }

    return { title, why, codeBlock, graphWarning };
  }, [answers]);

  const modelCards = useMemo(() => {
    const cards = [];
    const s = answers.software;
    const m = softwareBlocks.models[s];

    const pushCard = ({ title, fit, why, interpretation, tests, methodsText, pros = [], cons = [], packages, code }) => {
      cards.push({ title, fit, why, interpretation, tests, methodsText, pros, cons, packages, code });
    };

    if (answers.analysis_stage !== "Modelo econométrico" && answers.analysis_stage !== "Diagnósticos / testes") {
      return cards;
    }

    if (answers.y_type === "Contínua") {
      pushCard({
        title: "MQO (Mínimos Quadrados Ordinários)",
        fit: "Modelo-base para variável dependente contínua.",
        why: "É apropriado quando Y é contínua e a relação média entre Y e as regressoras pode ser aproximada por uma função linear.",
        interpretation: "Cada coeficiente indica quanto Y varia, em média, quando a variável explicativa aumenta uma unidade, mantendo as demais constantes.",
        methodsText: "Como a variável dependente apresenta natureza contínua, o modelo-base recomendado é o de Mínimos Quadrados Ordinários (MQO), amplamente utilizado para estimar relações lineares entre Y e as variáveis explicativas.",
        packages: m.olsPackages,
        code: m.olsCode,
        tests: [
          { name: "Breusch-Pagan", interpretation: "Se p-valor < 0,05: há evidência de heterocedasticidade. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de heterocedasticidade." },
          { name: "White", interpretation: "Se p-valor < 0,05: há evidência de heterocedasticidade. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de heterocedasticidade." },
          { name: "VIF", interpretation: "Se VIF ≤ 5: não há indício relevante de multicolinearidade. Se 5 < VIF ≤ 10: há indício relevante de multicolinearidade. Se VIF > 10: a multicolinearidade é considerada forte." },
          { name: "RESET de Ramsey", interpretation: "Se p-valor < 0,05: há evidência de erro de especificação, como forma funcional inadequada ou variável omitida. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de erro de especificação." },
        ],
        pros: ["Interpretação direta", "Ampla aceitação", "Fácil implementação"],
        cons: ["Sensível a heterocedasticidade", "Não corrige endogeneidade por si só"],
      });
    }

    if (answers.y_type === "Binária (0/1)") {
      pushCard({
        title: "Logit",
        fit: "Muito adequado para variável dependente binária.",
        why: "Garante probabilidades previstas entre 0 e 1 e é amplamente utilizado em estudos de decisão binária.",
        interpretation: "Os coeficientes podem ser interpretados por meio do odds ratio, calculado como exp(β). Se exp(β) > 1, há aumento nas chances do evento; se exp(β) < 1, há redução nas chances.",
        methodsText: "Como a variável dependente é dicotômica, recomenda-se a estimação de modelos logit, que preservam a natureza probabilística do fenômeno e evitam previsões fora do intervalo [0,1].",
        packages: m.logitPackages,
        code: m.logitCode,
        tests: [
          { name: "Teste de Razão de Verossimilhança", interpretation: "Se p-valor < 0,05: o modelo com regressoras apresenta ajuste significativamente melhor que o modelo sem regressoras. Se p-valor ≥ 0,05: não há evidência suficiente de melhora estatisticamente significativa no ajuste." },
          { name: "Pseudo R² de McFadden", interpretation: "Se Pseudo R² < 0,02: ajuste muito fraco. Se 0,02 ≤ Pseudo R² ≤ 0,20: ajuste aceitável ou bom em muitos modelos binários aplicados. Se Pseudo R² > 0,20: ajuste forte, embora a interpretação dependa do contexto." },
          { name: "Hosmer-Lemeshow", interpretation: "Se p-valor ≥ 0,05: não há evidência de falta de ajuste e o modelo é considerado adequadamente ajustado. Se p-valor < 0,05: há evidência de falta de ajuste." },
          { name: "Curva ROC / AUC", interpretation: "Se AUC = 0,50: o modelo não discrimina melhor que o acaso. Se 0,50 < AUC < 0,70: discriminação fraca. Se 0,70 ≤ AUC < 0,80: discriminação aceitável. Se 0,80 ≤ AUC < 0,90: discriminação muito boa. Se AUC ≥ 0,90: discriminação excelente." },
        ],
        pros: ["Probabilidades válidas", "Odds ratio facilita interpretação", "Muito usado em economia aplicada"],
        cons: ["Pseudo R² costuma ser baixo", "Não resolve endogeneidade sozinho"],
      });

      pushCard({
        title: "Probit",
        fit: "Alternativa adequada ao logit para variável binária.",
        why: "Baseia-se na distribuição normal acumulada e costuma produzir resultados substantivamente próximos aos do logit.",
        interpretation: "Os coeficientes são usualmente interpretados por efeitos marginais. O efeito marginal indica quanto a probabilidade prevista do evento varia quando a variável explicativa aumenta uma unidade, mantendo as demais constantes.",
        methodsText: "Outra especificação adequada para variável dependente dicotômica é o modelo probit, especialmente quando se prefere interpretar os resultados via efeitos marginais.",
        packages: m.probitPackages,
        code: m.probitCode,
        tests: [
          { name: "Razão de Verossimilhança", interpretation: "Se p-valor < 0,05: o modelo com regressoras melhora significativamente o ajuste em relação ao modelo nulo. Se p-valor ≥ 0,05: não há evidência suficiente de melhora estatisticamente significativa." },
          { name: "Efeitos marginais", interpretation: "O efeito marginal mostra a variação na probabilidade prevista do evento quando a variável explicativa aumenta uma unidade, mantendo as demais variáveis constantes." },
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
        interpretation: "Os coeficientes são interpretados em termos de variação na taxa esperada de ocorrência do evento. Em muitos casos, usa-se exp(β) para interpretar o efeito multiplicativo.",
        methodsText: "Como a variável dependente representa contagem de eventos, a modelagem deve considerar especificações próprias para dados discretos, como Poisson ou Binomial Negativa.",
        packages: m.countPackages,
        code: m.countCode,
        tests: [
          { name: "Teste de overdispersion", interpretation: "Se p-valor < 0,05: há evidência de sobredispersão e o Poisson pode ser inadequado, favorecendo a Binomial Negativa. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de sobredispersão." },
          { name: "Razão de Verossimilhança", interpretation: "Se p-valor < 0,05: o modelo com regressoras apresenta melhora estatisticamente significativa de ajuste em relação ao modelo nulo. Se p-valor ≥ 0,05: não há evidência suficiente dessa melhora." },
        ],
        pros: ["Adequado à natureza discreta dos dados", "Melhor que MQO para contagens"],
        cons: ["Poisson pode falhar com sobredispersão", "Interpretação exige cuidado"],
      });
    }

    if (answers.panel === "Sim") {
      pushCard({
        title: "Modelos de Painel (Efeitos Fixos / Efeitos Aleatórios)",
        fit: "Relevantes quando há repetição das mesmas unidades no tempo.",
        why: "Permitem controlar heterogeneidade não observada e explorar variação temporal.",
        interpretation: "Os coeficientes indicam o efeito médio das variáveis explicativas dentro da mesma unidade ao longo do tempo, dependendo da especificação escolhida.",
        methodsText: "Diante da estrutura longitudinal dos dados, a análise pode ser fortalecida por modelos em painel, que exploram simultaneamente a dimensão temporal e a dimensão entre unidades.",
        packages: m.panelPackages,
        code: m.panelCode,
        tests: [
          { name: "Teste de Hausman", interpretation: "Se p-valor < 0,05: rejeita-se a hipótese nula e o modelo de efeitos fixos é preferível. Se p-valor ≥ 0,05: não se rejeita a hipótese nula e o modelo de efeitos aleatórios pode ser utilizado." },
          { name: "Teste F para efeitos fixos", interpretation: "Se p-valor < 0,05: os efeitos fixos são relevantes e devem ser incluídos. Se p-valor ≥ 0,05: não há evidência suficiente para afirmar que os efeitos fixos sejam necessários." },
        ],
        pros: ["Controla heterogeneidade constante no tempo", "Fortalece análise longitudinal"],
        cons: ["Exige dados organizados por unidade e tempo"],
      });
    }

    if (answers.endogeneity === "Sim") {
      pushCard({
        title: "Variáveis Instrumentais / 2SLS",
        fit: "Relevante quando há endogeneidade ou causalidade reversa.",
        why: "Se X estiver correlacionada com o erro, estimadores padrão podem ser inconsistentes.",
        interpretation: "Os coeficientes passam a ser interpretados como efeitos estimados após correção da endogeneidade, desde que os instrumentos sejam válidos e suficientemente fortes.",
        methodsText: "Na presença de potencial endogeneidade, recomenda-se considerar estratégias de identificação, como variáveis instrumentais, para reduzir o viés de simultaneidade ou causalidade reversa.",
        packages: m.ivPackages,
        code: m.ivCode,
        tests: [
          { name: "Hausman", interpretation: "Se p-valor < 0,05 no teste de Hausman: há evidência de endogeneidade e o uso de estimadores padrão pode ser inconsistente. Se p-valor ≥ 0,05: não há evidência estatisticamente significativa de endogeneidade." },
          { name: "F do primeiro estágio", interpretation: "Se F < 10: há indício de instrumento fraco. Se F ≥ 10: o instrumento tende a ser considerado suficientemente forte, embora a avaliação deva considerar o contexto." },
        ],
        pros: ["Enfrenta causalidade reversa", "Melhora interpretação causal"],
        cons: ["Difícil encontrar instrumento válido"],
      });
    }

    return cards;
  }, [answers]);

  const suggestedPath = useMemo(() => {
    if (answers.analysis_stage === "Estatística descritiva") {
      return "Prioridade: resumir a distribuição das variáveis, identificar outliers, missings e padrões básicos antes de avançar para modelos.";
    }
    if (answers.analysis_stage === "Escolha de gráfico") {
      return "Prioridade: selecionar visualização compatível com o tipo e número de variáveis, evitando gráficos inadequados para dados científicos.";
    }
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
    if (answers.analysis_stage === "Estatística descritiva") {
      return "Antes da modelagem, recomenda-se apresentar estatísticas descritivas das variáveis de interesse, incluindo medidas de tendência central, dispersão, amplitude e frequências, conforme a natureza de cada variável. Essa etapa permite identificar padrões iniciais dos dados, presença de valores ausentes, possíveis outliers e heterogeneidade da amostra.";
    }

    if (answers.analysis_stage === "Escolha de gráfico") {
      return "A visualização gráfica deve ser escolhida de acordo com a natureza das variáveis analisadas. Para variáveis contínuas, recomenda-se o uso de histogramas, boxplots ou gráficos de dispersão; para variáveis categóricas, gráficos de barras são mais adequados. A escolha do gráfico deve priorizar clareza analítica e aderência à estrutura dos dados.";
    }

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

  const descriptiveModule = useMemo(() => {
    if (answers.analysis_stage !== "Estatística descritiva") return null;
    const d = softwareBlocks.descriptive[answers.software];
    return {
      title: "Pacotes e código para estatística descritiva",
      intro: "Use esse bloco para gerar tabelas descritivas, frequências e medidas-resumo antes da modelagem.",
      packages: d.packages,
      code: d.code,
      notes: [
        "Para variável contínua, reporte pelo menos média, mediana, desvio-padrão, mínimo e máximo.",
        "Para variável categórica, reporte frequência absoluta e percentual.",
        "Se houver muitos valores ausentes, informe isso na metodologia ou em nota da tabela.",
      ],
    };
  }, [answers]);

  const codeLibrary = useMemo(() => {
    const sections = [];

    if (descriptiveModule) sections.push(descriptiveModule);

    if (graphSuggestion && graphSuggestion.codeBlock) {
      sections.push({
        title: graphSuggestion.title,
        intro: graphSuggestion.why,
        packages: softwareBlocks.graphics[answers.software].packages,
        code: graphSuggestion.codeBlock,
        notes: graphSuggestion.graphWarning ? [graphSuggestion.graphWarning] : [],
      });
    }

    modelCards.forEach((card) => {
      if (card.packages && card.code) {
        sections.push({
          title: `Pacotes e código — ${card.title}`,
          intro: card.fit,
          packages: card.packages,
          code: card.code,
          notes: [
            "Adapte os nomes y, x1, x2, x3, id, tempo e z1 às variáveis reais da sua base.",
            "Antes de rodar o modelo, revise valores ausentes, codificação das variáveis e categoria de referência.",
          ],
        });
      }
    });

    return sections;
  }, [answers, descriptiveModule, graphSuggestion, modelCards]);

  const styles = {
    page: { minHeight: "100vh", background: "#f8fafc", color: "#0f172a", padding: "24px", fontFamily: "Arial, sans-serif" },
    container: { maxWidth: "1380px", margin: "0 auto" },
    hero: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "20px", padding: "28px", marginBottom: "24px", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" },
    grid: { display: "grid", gridTemplateColumns: "0.92fr 1.08fr", gap: "24px", alignItems: "start" },
    card: { background: "#ffffff", border: "1px solid #e2e8f0", borderRadius: "18px", padding: "22px", marginBottom: "20px", boxShadow: "0 1px 3px rgba(0,0,0,0.05)" },
    buttonRow: { display: "flex", flexWrap: "wrap", gap: "10px", marginTop: "14px" },
    button: { padding: "10px 14px", borderRadius: "12px", border: "1px solid #cbd5e1", background: "#ffffff", color: "#334155", cursor: "pointer" },
    activeButton: { padding: "10px 14px", borderRadius: "12px", border: "1px solid #0f172a", background: "#0f172a", color: "#ffffff", cursor: "pointer" },
    summary: { background: "#eef2ff", border: "1px solid #c7d2fe", color: "#312e81", borderRadius: "16px", padding: "16px", marginTop: "16px", lineHeight: 1.6 },
    alertBase: { borderRadius: "16px", padding: "16px", marginBottom: "14px", lineHeight: 1.6 },
    ul: { paddingLeft: "20px", lineHeight: 1.7 },
    badge: { display: "inline-block", padding: "6px 10px", borderRadius: "999px", fontSize: "12px", fontWeight: 700, background: "#e2e8f0", color: "#0f172a", marginBottom: "10px" },
    methodsBox: { whiteSpace: "pre-wrap", background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: "16px", padding: "16px", lineHeight: 1.7 },
    codeWrap: { background: "#0f172a", color: "#e2e8f0", borderRadius: "14px", padding: "14px", overflowX: "auto", fontSize: "13px", lineHeight: 1.6, marginTop: "10px", position: "relative" },
    smallLabel: { fontSize: "12px", fontWeight: 700, color: "#475569", textTransform: "uppercase", letterSpacing: "0.04em" },
    copyBtn: { padding: "7px 10px", border: "1px solid #cbd5e1", borderRadius: "10px", background: "#ffffff", cursor: "pointer", fontSize: "12px", fontWeight: 700 },
  };

  const getAlertStyle = (level) => {
    if (level === "warning") return { ...styles.alertBase, background: "#fff7ed", border: "1px solid #fdba74", color: "#9a3412" };
    if (level === "success") return { ...styles.alertBase, background: "#ecfdf5", border: "1px solid #86efac", color: "#166534" };
    return { ...styles.alertBase, background: "#eff6ff", border: "1px solid #93c5fd", color: "#1d4ed8" };
  };

  const CodePanel = ({ title, block }) => {
    const [copied, setCopied] = useState(false);

    const handleCopy = async () => {
      try {
        await navigator.clipboard.writeText(block.code);
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      } catch (e) {
        console.error(e);
      }
    };

    return (
      <div style={{ marginTop: "14px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: "12px" }}>
          <span style={styles.smallLabel}>{title} — {block.language}</span>
          <button style={styles.copyBtn} onClick={handleCopy}>{copied ? "Copiado" : "Copiar código"}</button>
        </div>
        <div style={styles.codeWrap}>
          <pre style={{ margin: 0, fontFamily: "Consolas, monospace" }} dangerouslySetInnerHTML={{ __html: escapeHtml(block.code) }} />
        </div>
      </div>
    );
  };

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.hero}>
          <h1 style={{ margin: 0, fontSize: "34px" }}>Assistente de Escolha de Modelo Econométrico</h1>
          <p style={{ marginTop: "12px", color: "#475569", lineHeight: 1.7 }}>
            Ferramenta interativa para selecionar análises, gráficos e modelos econométricos, interpretar coeficientes, compreender testes de diagnóstico e gerar código-base em R, Python ou Stata.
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
                      <button key={option} onClick={() => updateAnswer(q.id, option)} style={active ? styles.activeButton : styles.button}>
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

            {descriptiveModule && (
              <div style={styles.card}>
                <div style={styles.badge}>Estatística descritiva</div>
                <h3 style={{ marginTop: 0 }}>{descriptiveModule.title}</h3>
                <p>{descriptiveModule.intro}</p>
                <ul style={styles.ul}>
                  {descriptiveModule.notes.map((n) => <li key={n}>{n}</li>)}
                </ul>
                <CodePanel title="Pacotes" block={descriptiveModule.packages} />
                <CodePanel title="Código-base" block={descriptiveModule.code} />
              </div>
            )}

            {graphSuggestion && (
              <div style={styles.card}>
                <div style={styles.badge}>Visualização</div>
                <h3 style={{ marginTop: 0 }}>{graphSuggestion.title}</h3>
                <p>{graphSuggestion.why}</p>
                {graphSuggestion.graphWarning && (
                  <div style={getAlertStyle("warning")}>{graphSuggestion.graphWarning}</div>
                )}
              </div>
            )}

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
                      <li key={t.name}><strong>{t.name}:</strong> {t.interpretation}</li>
                    ))}
                  </ul>
                </div>

                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div>
                    <strong>Pontos fortes</strong>
                    <ul style={styles.ul}>{card.pros.map((p) => <li key={p}>{p}</li>)}</ul>
                  </div>
                  <div>
                    <strong>Pontos de atenção</strong>
                    <ul style={styles.ul}>{card.cons.map((c) => <li key={c}>{c}</li>)}</ul>
                  </div>
                </div>

                {card.packages && <CodePanel title="Pacotes" block={card.packages} />}
                {card.code && <CodePanel title="Código-base" block={card.code} />}
              </div>
            ))}

            {codeLibrary.length > 0 && (
              <div style={styles.card}>
                <h2 style={{ fontSize: "18px", marginTop: 0 }}>Biblioteca de código sugerido</h2>
                <p style={{ color: "#475569" }}>Aqui estão reunidos os blocos principais de pacotes e código que combinam com as escolhas atuais.</p>
                {codeLibrary.map((section) => (
                  <div key={section.title} style={{ marginTop: "18px", paddingTop: "18px", borderTop: "1px solid #e2e8f0" }}>
                    <h3 style={{ marginTop: 0 }}>{section.title}</h3>
                    <p>{section.intro}</p>
                    {section.notes && section.notes.length > 0 && (
                      <ul style={styles.ul}>{section.notes.map((n) => <li key={n}>{n}</li>)}</ul>
                    )}
                    <CodePanel title="Pacotes" block={section.packages} />
                    <CodePanel title="Código-base" block={section.code} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
