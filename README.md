# Routiva - Os teus locais. O teu roteiro.

A Routiva é uma aplicação web que transforma uma lista de locais a visitar num roteiro de viagem personalizado. Destina-se a turistas que pretendem organizar as suas visitas de forma simples e eficiente, reduzindo o tempo dedicado ao planeamento.

**Ver online** em [routivaapp.netlify.app](https://routivaapp.netlify.app).

## Pitch e motion

- Pitch (30 s): https://drive.google.com/file/d/1fJ8dixWi2jMNO1DMAtl-21eUySQGxrYf/view?usp=share_link
- Motion da app: https://routivaapp.netlify.app/video.html

## O problema

Mesmo quando os turistas já sabem quais os locais que querem visitar, organizar um roteiro diário implica pesquisar horários, calcular deslocações e conciliar diferentes visitas. Este processo pode ser demorado e complexo.

## Como funciona

1. **Input:** O utilizador indica o destino, os dias de viagem, os locais que pretende visitar e as suas preferências.
2. **Processamento:** A aplicação organiza os locais por dia, considerando a proximidade geográfica e os tempos de visita e deslocação, recorrendo ao Google Maps e à IA para apoiar o planeamento.
3. **Output:** O utilizador recebe um roteiro personalizado, apresentado numa agenda diária e num mapa, que pode ajustar, guardar e consultar posteriormente.

## Stack e decisões técnicas

- **Frontend** — HTML, CSS e JavaScript puro, sem framework nem compilação do frontend. A interface é renderizada no navegador, onde os roteiros guardados ficam em `localStorage`.
- **Planeamento** — O algoritmo em JavaScript organiza as visitas por dia e avalia a sua ordem, considerando as reservas e os tempos de deslocação. As sugestões de IA são opcionais.
- **Google Gemini API** — Sugestões de meios de transporte e de ordem e horários para as visitas de um dia.
- **Google Maps Platform** — A Places API pesquisa locais, a Routes API fornece distâncias e tempos de deslocação e a Maps Embed API apresenta o mapa interativo.
- **GitHub** — Armazenamento e controlo de versões do código.
- **Netlify** — Alojamento e publicação da aplicação estática. As Netlify Functions tratam dos pedidos às APIs que exigem chaves privadas.

## Como correr localmente

**Pré-requisitos** — Git e Node.js 24 LTS com npm.

```sh
git clone https://github.com/marinaagon/Routiva.git
cd Routiva
```

Para testar as integrações, configura as variáveis num ficheiro `.env` na raiz do projeto.

| Variável | Utilização |
| --- | --- |
| `GEMINI_API_KEY` | Sugestões de transporte, ordem e horários com IA. |
| `GOOGLE_MAPS_API_KEY` | Pesquisa de locais e cálculo de distâncias e tempos de deslocação. |
| `GOOGLE_MAPS_EMBED_API_KEY` | Mapa interativo. Para testes locais, autoriza `http://localhost:8888/*` nas restrições da chave. |

```sh
npx netlify-cli dev --offline
```

Abre [http://localhost:8888](http://localhost:8888).

## Testes e próximos passos

O MVP foi avaliado através de três análises com IA e de testes com três utilizadores reais. As melhorias foram priorizadas considerando o impacto na experiência do utilizador, o esforço de implementação e o âmbito do MVP.

**Resultados das análises:**

- Avaliação heurística — 3,7/5 (74%)
- Análise de pontos de fricção — 3,6/5 (72%)
- Análise de fluxos de conversão — 3,7/5 (74%)

**Avaliação média: 3,67/5 (73,3%)**, indicando uma boa base de usabilidade, com oportunidades de melhoria.

As classificações são indicativas e correspondem à avaliação anterior à implementação das melhorias.

### Melhorias implementadas — MVP

- Clarificação do limite de quatro locais por dia de viagem.
- Desativação dos botões de adição ao atingir o limite de locais.
- Adição do botão «Voltar», fixo no fundo do ecrã.
- Revisão das mensagens informativas, de erro e de validação.
- Implementação da mensagem sobre os horários estimados.
- Uniformização da terminologia ao longo da aplicação.
- Melhoria da identificação da etapa ativa no fluxo.
- Melhoria dos estados de carregamento durante a geração do roteiro.
- Uniformização do componente de seleção para mover locais entre dias.
- Correção da sobreposição do logótipo da Netlify com os botões de navegação.
- Fixação dos botões de navegação no fundo do ecrã em mobile.
- Mensagem de confirmação ao sair de um roteiro sem o guardar.

### Melhorias previstas — V2

- Adaptação da duração das visitas à tipologia de cada local.
- Validação dos horários de funcionamento dos locais.
- Apresentação da morada nos locais selecionados.
- Numeração dos marcadores no mapa de acordo com a sequência do roteiro.
- Possibilidade de definir um ponto de partida.
- Recomendação automática do meio de transporte mais conveniente.
- Otimização dos percursos e dos tempos de deslocação.
- Seleção da cidade e das datas diretamente na homepage.
- Aumento do limite de locais por dia de viagem.

**Funcionalidade a avaliar:** sugestão de locais com base nos interesses do utilizador, por representar uma expansão da proposta de valor original do produto.

## Autor

Marina Antunes Gonçalves — UX/UI Designer.

Projeto desenvolvido no âmbito do curso de Vibe Coding da The Starter.
