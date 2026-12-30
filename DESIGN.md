# DESIGN — Pizzabronz (direção "Lista de pesar")

Direção escolhida pelo Bronza em 24/12/2026. Vale para toda tela nova ou mudada do app.

- **A regra em uma frase:** cada coisa é uma linha; o ajuste mora na linha; azul cheio é o lugar da quantidade.
- **Ideia:** a tela é a própria receita: cinco linhas para pesar.
- **O que se reconhece sem o conteúdo:** um campo azul chapado com a quantidade e, abaixo ou ao lado, uma coluna de pesos grandes alinhada pela vírgula.
- **O que segura a identidade:** (1) o campo azul é o lugar de "quanto você quer" e ocupa região inteira; reduzido a faixa ou a cor de botão, o produto vira aplicativo azul qualquer. (2) Os pesos se alinham pela vírgula, não pela direita. (3) Cada coisa é uma linha, e o ajuste fica nela: sem cartão por ingrediente e sem formulário separado do resultado.
- **Recusado:** aparência genérica de IA, tela de planilha, faixa lateral colorida, controle que chama mais atenção que o conteúdo, `autofocus`.

Esboço navegável que deu origem a este documento, só no computador do Bronza: `C:\Users\Alexandre\Developer\revisao-visual-2026-12\pizzabronz\direcao-lista-de-pesar.html` (`#inicio`, `#tarefa`, `?tema=claro`, `?tema=escuro`). Onde o esboço e este documento divergirem, vale o documento.

## Base comum

As regras comuns a todo site do Bronza (contraste, toque, movimento
reduzido, números, apagar, foco, enfeite, fundo, destaque, caixa e tela
que se entende sozinha) moram na skill `human-design`, em
`references/base-de-todo-site.md` (repositório `bronza-skills`,
`plugins/bronza/skills/human-design/`). Este arquivo guarda só o que é
deste site e o que nele contraria a base por decisão do dono, com a data.

Linha vertical ao lado de bloco dá lugar a fundo ou espaço na próxima vez em que o site for mexido (decisão de 27/12/2026); os pontos estão no `TASKS.md`.

## O que não muda com o desenho

Busque pelo nome no código.

- Fórmula, constantes, limites de entrada e casos do `selfTest()` (regras no `AGENTS.md`).
- Vocabulário e jeito de escrever: `TEXTOS.md`. A lista de nomes rejeitados é conferida por `scripts/conferir-textos.cjs`.
- Receita pronta ao abrir, sem cadastro: "Em casa (4 pizzas)". Nada de janela na frente da receita.
- Ordem Farinha, Água, Sal, Gordura (azeite), Fermento.
- Aviso de menos de 1g, palavra por palavra.
- Arredondar, desligado ao abrir, abaixo dos ingredientes.
- Tipo de fermento lembrado no aparelho.
- Imprimir ao lado de "Copiar resumo". O resumo copiado leva as etapas de preparo e termina com "Pizzabronz · pizzabronz.brztt.com".
- Claro, Escuro e Automático em Ajustes (`pizzabronz.mode`).
- Pé com Políticas e o balão vermelho por último no topo, posto pelo `aviso.js` no `data-aviso-lugar`.
- Um `index.html` só, sem build, que abre por `file://`.

## Cores

Uma paleta só, em dois temas. O escuro segue o aparelho ou a escolha em Ajustes.

| papel | claro | escuro | contraste claro | contraste escuro |
|---|---|---|---|---|
| fundo da página | #e3ebfb | #0d1430 | | |
| superfície: receita, barra, gaveta, folha | #ffffff | #161f42 | | |
| linha aberta, linha recém-mudada, item ligado de menu | #e3ebfb | #222d59 | | |
| linha com o mouse | #f3f6fd | #1c2750 | | |
| tinta | #101a3a | #eef2ff | superfície 17,1; fundo 14,3; aberta 14,3 | superfície 14,3; fundo 16,2; aberta 11,8 |
| secundário | #4a5578 | #aab6dc | superfície 7,3; fundo 6,1; aberta 6,1 | superfície 8,0; fundo 9,0; aberta 6,6 |
| ação: texto, ícone, foco, ligado | #1f3fae | #9db3ff | superfície 8,8; fundo 7,4; aberta 7,4 | superfície 7,9; fundo 8,9; aberta 6,5 |
| texto sobre ação cheia | #ffffff | #0d1430 | sobre a ação 8,8 | sobre a ação 8,9 |
| ação cheia com o mouse | #17308a | #b5c6ff | texto sobre ela 11,5 | texto sobre ela 10,8 |
| contorno de controle | #6f7ca3 | #7383b8 | superfície 4,1; aberta 3,4 | superfície 4,3; aberta 3,6 |
| fio entre linhas (só separa) | #cdd8f0 | #2b3768 | superfície 1,4 | superfície 1,4 |
| erro | #b3261e | #ffb0a6 | superfície 6,5; aberta 5,5 | superfície 9,2; aberta 7,6 |
| balão de aviso | #c8382c | #f0766a | superfície 5,2; fundo 4,3 | superfície 5,7; fundo 6,5 |
| véu atrás da gaveta e da folha | rgba(16,26,58,.5) | rgba(4,8,24,.66) | | |

Dentro do campo azul as mesmas peças trocam de cor:

| papel no campo azul | claro | escuro | contraste claro | contraste escuro |
|---|---|---|---|---|
| campo | #1f3fae | #2a4bc0 | | |
| texto, ícone, foco e ligado | #ffffff | #ffffff | 8,8 | 7,3 |
| secundário | #d5dffc | #dbe4ff | 6,6 | 5,8 |
| contorno e fio | #8fa6ee | #9db3f5 | 3,7 | 3,6 |
| erro | #ffd2cc | #ffd2cc | 6,4 | 5,4 |

- Faça a troca por variáveis no elemento do campo azul (`.azul`), não por uma segunda versão de cada peça. É o que mantém uma peça só para os dois lugares.
- Não use #b3261e sobre o azul: não se lê.
- Peça ligada dentro do azul: fundo #ffffff e texto na cor do campo (8,8 no claro; 7,3 no escuro). A receita pronta ligada usa texto #1f3fae nos dois temas (8,8).
- Preenchimento cheio só no que está ligado e no botão enquanto é pressionado.
- O laranja #ff7a1a existe só no ponto da assinatura.
- Sem cor por ingrediente.
- Seleção de texto: fundo na cor de ação, texto na cor sobre ação. No campo azul: fundo #fff, texto #1f3fae.

## Letras

Uma família: **Chivo**, gratuita, do Google Fonts. Reserva: `"Helvetica Neue", Arial, sans-serif`.

- O esboço carrega de `https://fonts.googleapis.com/css2?family=Chivo:wght@400;500;600;700;800&display=swap`.
- No produto a letra vai embutida em base64 (um arquivo variável, recorte latino, woff2). Motivo: o app abre por `file://` e não pede nada a terceiro no carregamento.
- A assinatura "brztt.com" é em DM Sans 800, com o "com" em itálico 400; as duas vão embutidas, só com as letras usadas.
- `font-variant-numeric: tabular-nums` na página inteira. A coluna da vírgula depende disso.

| papel | peso | celular | computador | altura de linha | espaço entre letras |
|---|---|---|---|---|---|
| nome Pizzabronz | 800 | 22px | 34px | 1.1 | -.02em |
| número de bolas no campo azul | 800 | 44px | não existe (é campo comum) | 54px | -.02em |
| peso do ingrediente | 700 | 34px | 44px | 1.15 | -.01em |
| peso com 5 algarismos | 700 | 28px | 36px | 1.15 | -.01em |
| "g" do peso | 600 | .64em do peso | .64em do peso | a do peso | 0 |
| título de seção | 700 | 20px | 24px | 1.2 | -.01em |
| nome do ingrediente | 600 | 17px | 20px | 1.2 | 0 |
| valor em campo | 600 | 24px | 20px | 50px / 42px | 0 |
| unidade em campo | 500 | 16px | 14px | a do campo | 0 |
| "bolas" ao lado do número | 600 | 20px | não existe | a do campo | 0 |
| receita pronta no botão do alto | 600 | 17px | não existe | 1.4 | 0 |
| corpo | 400 | 16px | 16px | 1.4 | 0 |
| botão, massa, linha do dia | 600 | 16px | 16px | 1.4 | 0 |
| mensagem de erro do campo | 600 | 16px | 14px | 1.3 | 0 |
| apoio, rótulo de campo, cabeça de tabela | 500 | 14px | 14px | 1.25 | 0 |
| pé | 400 | 14px | 14px | 1.4 | 0 |
| direitos | 400 | 12px | 12px | 1.4 | 0 |

- O "g" vai em secundário, com margem esquerda de .06em. Ele fica menor para o olho seguir os algarismos.
- Campo de digitar nunca abaixo de 16px: o iPhone aproxima a tela.

## Espaço e forma

- Escala: 4, 8, 12, 16, 20, 24, 28, 32, 40. Só valores dela em margem e folga novas.
- Raio: 6px em campo, botão, atalho, receita no computador, cartão pequeno, gaveta e folha. Redondos: a bolinha e o trilho da chave (13px) e o ponto da assinatura.
- Sombra: nenhuma. A separação vem de cor de superfície, fio e contorno.
- Fio: 1px entre as linhas da lista. Contorno de controle: 1px; 2px no trilho da chave.
- Celular: margem lateral de 16px. A receita e o campo azul vão de borda a borda, sem raio. Conteúdo com no máximo 640px.
- Computador (a partir de 1024px): painel azul de 384px, preso, altura inteira, folga lateral de 32px. À direita, coluna de 760px centrada no espaço que sobra (no CSS, 824px com folga de 32px de cada lado).
- Receita no computador: folga de 24px em cima e 32px dos lados. Colunas da linha: 204px (nome), 264px (ajuste), o resto (peso); 12px entre elas.
- Entre 1024 e 1160px: folga lateral de 20px, colunas de 150px e 256px, peso em 36px.
- Aviso de menos de 1g no computador: até 68 caracteres por linha.

**Alinhamento pela vírgula.** O peso são duas caixas lado a lado: a parte inteira, encostada à direita; e o resto, com largura fixa de 1.92em, que recebe ",2g" ou só "g". Sem a largura fixa, a coluna se desfaz.

## Planta

### Receita, celular (medido em 375×812)

1. **Barra**, y 0 a 56, superfície: menu, "Pizzabronz", balão de aviso.
2. **Campo azul**, y 56 a 232. Linha 1: receita pronta com seta (abre a folha) e copiar. Linha 2: − na ponta esquerda, "4 bolas" no meio, + na ponta direita. Linha 3: "220g cada" e "8h · 22 °C", que abrem ajuste ali mesmo e empurram a lista.
3. **"Receita calculada"**, 48px.
4. **Cinco linhas** de 60px, y 280 a 581.
5. **Fecho**, 48px: "Massa: 880g" e Arredondar.
6. **Aviso** de menos de 1g, quando houver, direto no fundo.
7. **Linha do dia**, 52px: "Quando sai a primeira pizza?" enquanto ninguém marcou o dia; depois, "Próximo passo: ...". Leva ao Cronograma, que abre na etapa da vez quando a massa já está em andamento.
8. **Quando**, **Tabela completa** (fechada) e **pé**.

Tocar numa linha abre o ajuste embaixo dela: 128px na Água, com −, campo, +, Pronto e atalhos. Só uma coisa fica aberta na tela, seja linha ou ajuste do campo azul. As outras linhas continuam à vista: a tarefa inteira cabe até y 809.

- O − e o + das bolas ficam nas pontas para o + não andar quando o número passa de 9 para 10.
- "8h · 22 °C" não mostra a geladeira, por largura. Ela aparece em "Quando": "Tempo total de 25h, 17h na geladeira, ambiente a 20 °C."
- Partindo da farinha, o campo azul mostra "528 g de farinha" e "220g cada" sai.

### Receita, computador (medido em 1280×800)

1. **Painel azul**: nome; "Receitas prontas" em lista de quatro, 40px cada; a frase da receita ligada, embaixo da lista inteira; campos em duas colunas (Bolas, Peso por bola, Tempo total, Geladeira, Temperatura ambiente com "Buscar temperatura" ao lado); "Opções avançadas", que abre ali.
2. **Navegação** no alto da área clara, 72px: Receita, Cronograma, Ferramentas, Ajustes, Minhas receitas e o balão. A atual leva sublinhado de 2px.
3. **Receita**, y 88 a 624: título, Imprimir e Copiar resumo; cinco linhas de 76px com nome, ajuste já à vista e peso; fecho de 60px.
4. **Aviso**, **linha do dia** com "Planejar o dia de pizza", **Quando**, **Tabela** e **pé**.

- Nada abre para ajustar água, sal, gordura e fermento. A farinha abre um cartão pequeno. "g/L" abre outro, com base e unidade.
- Sem receita pronta ligada, "Personalizada" aparece à direita de "Receitas prontas", para a lista não descer. No lugar da frase: "Escolha uma receita de partida ou restaure os padrões."

### Outras larguras

- **320px:** mesma planta. Peso em 30px; o Pronto passa para a linha de baixo do ajuste.
- **De 376 a 1023px:** planta do celular, miolo de 640px no meio, cores de borda a borda.
- **1920px:** painel em 384px e receita em 760px, centrada. Não alargue as linhas: o olho perde o par nome e peso.

## Peças e estados

**Linha de ingrediente** (celular: um botão de 60px, inteiro)
- Repouso: nome, apoio, peso e seta de 20px em secundário. Mouse: #f3f6fd / #1c2750. Pressionada: cor da linha aberta. Foco: contorno de 3px, 4px para dentro.
- Aberta: fundo de linha aberta, seta virada. Recém-mudada: o mesmo fundo, que some em 600ms.
- Com erro no computador: cresce de 76 para 104px. No celular, cresce com a mensagem.
- Desabilitada: não desenhado.

**− e +** (52×52 no celular; 40×44 no computador, colados ao campo)
- Repouso: contorno e sinal na cor de ação. Mouse: fundo com 12% da cor de ação. Pressionado: cheio. Foco: contorno de 3px.
- Desabilitado no limite: 40% de opacidade no celular; no computador, só o sinal a 40%.
- Sinais em SVG de traço 2.

**Campo de número** (104×52 na linha do celular; 44px de altura no computador)
- Repouso: contorno. Foco: contorno de ação por dentro e anel de 3px por fora. Erro: contorno na cor de erro e mensagem embaixo.
- Desabilitado: não desenhado.
- Valor fora da faixa fica no campo e **a receita não some**. No lugar de "Receita calculada" entra "A receita ainda é a de 70% de água.", em erro, com triângulo.
- O valor ruim não se grava. Pronto, Esc, fechar ou recarregar devolvem o último valor bom.
- O último valor bom é o de antes de começar a digitar. Motivo: "101" passa por "1" e "10". Depois de 800ms parado num valor válido, ele passa a contar.
- Campo apagado se trata como erro.
- Total que não comporta a geladeira: só a geladeira fica em erro, e a receita segue com o par antigo.

**Atalho de valor** (44px no celular, cinco por linha, 8px entre eles; 28px no computador)
- Repouso: contorno. Mouse: 12% da ação. Ligado: cheio. Foco: anel de 3px. Pressionado e desabilitado: não desenhados.
- No computador, água e peso mostram os atalhos só com o campo em foco, no vão abaixo dele. Não use cartão ali: ele tapa o campo do sal. No painel azul, o vão de 28px abaixo de "Peso por bola" é reservado para os atalhos, vazio sem foco, para eles não cobrirem "Tempo total" e "Geladeira" nem empurrarem os campos. "Tempo total" (8h, 24h, 48h, 72h) e "Geladeira" (0h, 18h, 24h, 48h) têm atalhos do mesmo jeito, quatro por linha, com 24px reservados abaixo; no celular ficam sob cada campo, dentro da linha do tempo. A geladeira que não cabe no tempo total fica apagada.

**Botão de contorno** (Pronto, Imprimir, Copiar resumo, Integral): mínimo de 44px, folga 8px 16px. Repouso, mouse, foco e pressionado (cheio). Desabilitado: não desenhado.

**Botão de texto** (receita, "220g cada", Buscar temperatura, Opções avançadas): 44px, folga lateral de 8px compensada por margem negativa. Repouso, mouse, foco, aberto (seta virada). Pressionado: não desenhado.

**Partes ligadas** (base, unidade, Por bolas e Por farinha, tipo de fermento): 44px, 14px de letra, uma cheia. Fermento no celular: 60px, com o peso de cada tipo em 18px. Pressionado e desabilitado: não desenhados.

**Receita pronta:** no painel, 40px; ligada em #ffffff com texto #1f3fae; mouse a 12% de branco. Na folha do celular: nome, resumo e descrição; ligada com fundo de linha aberta e sinal de certo. Pressionado: não desenhado.

**Chave** (Arredondar e opções avançadas): trilho de 44×26 e bolinha de 16. Desligada, ligada, mouse (contorno na cor de ação), foco. Desabilitada: não desenhado.

**Cartão pequeno do computador:** 264px de largura, contorno de 1px, folga de 16px, colado embaixo do botão que o abriu. A largura é a da coluna do ajuste, para nenhum peso ficar tapado. Fecha com Esc ou toque fora.

**Gaveta do menu:** até 296px, vem da esquerda, itens de 52px com um ícone cada. **Folha de baixo:** até 88% da altura.

**Desfazer:** uma linha de 44px no alto da receita, texto em 14px à esquerda e "Desfazer" à direita; só existe depois de "Usar esta receita" ou de uma troca de receita pronta por cima de um ajuste, e some quando a pessoa mexe de novo.

**Copiar:** repouso; "Copiado" com sinal de certo por 2 s. Falha ao copiar: não desenhado.

**Ajuda pelo nome do campo:** não há botão "?". Onde o nome do campo está visível, ele é o botão: sublinhado pontilhado de 1px (contínuo com o mouse), foco como o dos outros, "Ajuda sobre ..." no nome acessível.
- Toque no nome abre e fecha uma linha de 14px em secundário logo abaixo do campo, depois da mensagem de erro. Uma aberta por vez; Esc fecha; trocar de tela ou fechar a linha também.
- Toque de 44px no celular; no computador o nome fica na altura que o rótulo tinha.
- Onde a própria linha já dá o nome (bolas no campo azul, ajuste de peso, água, sal, gordura e fermento na Receita), não há botão nem ajuda.
- O rótulo continua na página, escondido só da vista, e segue dando nome ao campo. Botão nunca dentro de `<label>`.

**Buscar temperatura:** um só em cada tela, no campo azul; a opção do Cronograma não repete. O esboço só mostra a resposta sem rede. Carregando, permissão recusada e temperatura aplicada: não desenhados. As mensagens já existem no código e vão na nota de 14px abaixo do botão.

**Vazio:** não existe na Receita, que abre calculada.

## Movimento

| o que se move | duração | curva |
|---|---|---|
| ajuste que abre e fecha (altura) e a seta | 220ms (200ms na seta dos botões de texto) | `cubic-bezier(.16,1,.3,1)` |
| algarismo que rola até o novo, só os que mudaram | 180ms | `cubic-bezier(.16,1,.3,1)` |
| fundo da linha que mudou | 600ms | `ease-out` |
| gaveta e folha (32px de deslocamento) | 220ms | `cubic-bezier(.16,1,.3,1)` |
| bolinha da chave | 200ms | `cubic-bezier(.16,1,.3,1)` |
| cor de fundo, contorno e texto | 150ms | a padrão do navegador |

- O algarismo sobe quando o valor aumenta e desce quando diminui.
- Nada se move ao abrir a página nem ao rolar.
- Movimento reduzido: tudo troca seco; o fundo da linha fica parado por 600ms e some de uma vez.

## Texto

- Vale o `TEXTOS.md`: um nome para cada coisa, vírgula decimal, nada abreviado, dia por extenso.
- Nome vetado se confere com `node scripts/conferir-textos.cjs`.
- Casas: farinha, água e massa sem decimal; sal e gordura com 1; fermento com 2. Porcentagem com 1 no celular. No computador, sal e gordura com 2 e fermento com 3. Arredonde uma vez só, a partir do valor exato: a Napoletana dá 0,87482, que é 0,87g. A precisão escolhida em Ajustes, Balança, continua mandando.
- Apoio da linha: "63% · 333ml" no celular; "333ml" no computador, onde o 63 já está no campo. Com levas: "915ml/leva". Com integral: "2759g branca e 145g integral".
- Mudou um valor da receita pronta, o nome vira "Personalizada". Trocar só o tipo de fermento não muda o nome.
- Valor fora da faixa: "A receita ainda é a de 70% de água.", com as variações "6 bolas", "220g por bola", "42,6 g/L de sal", "15,8 g/L de gordura", "24h no total, 16h na geladeira", "22 °C de temperatura ambiente", "5% integral", "528g de farinha", "2 levas", "180g no peso 2", "4 °C na geladeira".
- Outros textos da direção: "Integral 0%" e "g de farinha". Texto novo entra no `TEXTOS.md` no mesmo PR.

## Acesso

- **Foco:** contorno de 3px a 2px de distância, na cor de ação; branco no campo azul. Em linha de borda a borda, 4px para dentro.
- **Ordem do Tab:** a da leitura. No computador, painel azul, navegação e receita: são 42 toques até o campo da água, contando os nomes que abrem ajuda.
- **Teclado no campo:** setas para cima e para baixo somam e subtraem um passo; Enter confirma e, no celular, fecha a linha (na linha do tempo, que tem três campos, Enter vai ao campo seguinte e só fecha no último); Esc volta ao último valor bom.
- Fechou a linha, a gaveta ou o cartão, o foco volta ao botão que abriu.
- **Tipo de fermento:** o Tab entra no ligado, as setas trocam.
- **Toque:** 44px no mínimo, 52px no − e no +. `html{touch-action:manipulation}`, porque eles se tocam depressa.
- **Título principal:** "Pizzabronz" é o `h1`, um só visível em cada composição.
- **Nomes:** a linha se chama "Farinha, 528 gramas, ajustar"; − e +, "Diminuir hidratação" e "Aumentar hidratação"; os ícones, "Menu", "Copiar resumo", "Problema ou sugestão".
- O peso é lido uma vez, inteiro. As duas caixas e os algarismos que rolam ficam escondidos do leitor de tela.
- **O que se anuncia:** a mensagem de erro do campo, na hora; "A receita ainda é a de..."; "Copiado"; o resultado de Buscar temperatura; e a massa total ("Massa: 1500g"), uma vez, depois que o ajuste para. Os cinco pesos não são anunciados um a um.

## Telas que o esboço não cobriu

**Regra geral:** cada coisa é uma linha, com nome à esquerda e valor à direita; o que se ajusta abre na linha (celular) ou já está nela (computador); o campo azul leva a pergunta principal da tela, e só ela. Peça nova só quando nenhuma da lista acima serve.

- **Cronograma (planejar o dia):** o campo azul leva data e hora da primeira pizza, geladeira e temperatura. As três opções (No dia, De véspera, Longa) são linhas que abrem, com horas e fermento à direita; "indicada" é texto em 14px, não selo. Aberta ou fechada, a opção tem 12px de respiro em cima e embaixo. As etapas são linhas com a hora no lugar do peso, em 34 / 44px, e a instrução embaixo do nome. "Usar esta receita" é a ação principal e pode ser cheia. A escolha entre Receita e Tempo passa para cá.
- **Ferramentas:** lista de linhas: Temperatura da água, Misturador de farinhas, Glossário e a tabela de fermento. O resultado de cada uma usa a coluna da vírgula. O aviso de água muito fria segue "Duas regras que o Bronza liberou". Sem faixa lateral colorida em aviso.
- **Glossário:** termo em 17 / 20px, definição em 16px, busca com o campo de contorno, filtros em partes ligadas. O vazio usa o texto de hoje, em secundário, sem desenho.
- **Ajustes:** sem campo azul, porque não há quantidade. Grupos com título de seção e linhas de 60 / 76px: chave ou partes ligadas à direita. O item "Cores" sai.
- **Minhas receitas:** a linha da folha "Receitas prontas" (nome, resumo, notas). "Salvar esta receita" é a ação principal. Entrada com o campo de contorno e rótulo de 14px. Apagar segue a regra comum da família. Lista vazia: o texto de hoje.
- **Já misturei a massa:** o campo azul leva fermento usado e horas decorridas. A resposta é uma linha só, "Ainda faltam em ambiente", no tamanho do peso. O resto vira tabela, que no celular não pode passar da largura.
- **Folha impressa:** fica a de hoje (o bloco `@media print`), com as etapas. Troca a letra para Chivo e alinha os pesos pela vírgula. Preto sobre branco, sem o azul.
- **Termos e Privacidade:** barra e pé desta direção, texto em 16px com até 68 caracteres por linha.
- **Janela do aviso de problema:** é comum aos sites e não muda aqui.

## Entrada (`entrar.html`)

Campo azul com a marca e uma receita de exemplo, em linhas, com os pesos encostados na margem direita e o "g" numa coluna só (Bronza, 29/12/2026; a coluna da vírgula fica para a calculadora): 384 px à esquerda no computador; no alto no celular, com três linhas, e só a marca em tela de até 640 px de altura. Ao lado, coluna de 400 px sobre `--superficie`, com um campo por vez. A marca tem 34 px no computador e 28 px no celular, e os pesos do exemplo, 24 e 20 px, para "Entrar" (28 px) ser lido primeiro. O código tem seis quadradinhos de 60 px de altura, em 3 + 3, na largura da coluna, com um campo só por cima. Políticas, © e assinatura no fim da tela.

## Assinatura, pé e símbolo

- O que o Pizzabronz divide com brztt.com, caffè sospeso e Que dia? é só a assinatura "brztt.com", o pé de políticas e o balão de aviso. Cor, letra e símbolo são dele.
- **Assinatura:** "brztt.com" no fim do pé, link para `https://brztt.com`, nome acessível "brztt.com, página inicial". DM Sans 800, 20px, na tinta da página; o ponto é #ff7a1a, um círculo de .17em com margem `0 0 .12em .03em`; o "com" vem menor (.59em), em itálico 400, em `--sec` (desenho no DESIGN.md do brztt-site, "Assinatura brztt.com"). Nunca ao lado do nome Pizzabronz nem maior que ele. O laranja nunca é texto.
- **Pé:** Políticas (Cookies, Termos de uso, Privacidade), "© 2026 Pizzabronz. Todos os direitos reservados.", mínimo de 12px.
- **Ícone do app** (`favicon.svg`): quatro círculos brancos em quadrado sobre #1f3fae, a receita que abre o app. Só no ícone, nunca ao lado do nome. A imagem de compartilhar (`compartilhar.png`) usa o mesmo azul e a mesma letra.

## O que esta direção substituiu

Registro das regras antigas, para ninguém trazê-las de volta.

| saiu | entrou |
|---|---|
| Quatro paletas, Verde-oliva padrão (a mesma do caffè sospeso), ajuste "Cores" e `pizzabronz.palette` | uma identidade só, azul, em claro e escuro |
| Colunas "1 Você marca" e "2 O app calcula" | o ajuste mora na linha; quantidade e tempo, no campo azul |
| Seletor "Modo" no topo | Receita e Tempo se escolhem no Cronograma; os nomes ficam |
| Barra recolhível no computador e botão Ajustes solto no cabeçalho | Receita, Cronograma, Ferramentas, Ajustes e Minhas receitas no alto; no celular, a gaveta |
| Sal, gordura e integral em Opções avançadas na versão enxuta | cada um na própria linha; levas continua em Opções avançadas |
| "Partir da farinha" como chave em Opções avançadas | "Por bolas" e "Por farinha" no ajuste da Farinha |
| Mensagens que apagavam a receita com valor inválido | a mensagem no campo e "A receita ainda é a de..." |
| DM Sans em tudo | Chivo; DM Sans só na assinatura |
| Aviso com faixa lateral colorida | texto direto no fundo, com ícone de 20px |
| Vermelho do balão ligado à paleta no topo | #c8382c no claro e #f0766a no escuro |

## Duas regras que o Bronza liberou em 24/12/2026

- **"Ferramentas" está sempre no menu** (gaveta e alto do computador), na versão enxuta e na completa. A chave "Versão completa" continua valendo para os cartões da receita. Antes, desde 16/12/2026, Ferramentas só aparecia com a chave ligada.
- **Água abaixo de 4 °C:** o número não sai em destaque. No lugar dele entra o aviso que já existe ("Água abaixo de 4 °C: troque parte dela por gelo triturado e confira com termômetro antes de misturar."), e a temperatura calculada desce para a linha da conta. Antes, o destaque mostrava valores como "−4,0 °C". Por ser o destaque, o aviso vai em 16px, peso 600, na cor de erro, com o triângulo de 20px.

## Antes de entrar no código

**Cuidar, porque o esboço não fez**
- "Copiar resumo" leva as etapas de preparo, como o produto faz.
- As datas vêm do relógio e do Cronograma, nunca fixas.
- A conta das opções avançadas é a do código do produto, não a do esboço.
- `pizzabronz.palette` guardado no aparelho se ignora sem erro; valor fora da faixa que já esteja gravado se troca pelo da receita que abre.

**Testar**
- `node scripts/conferir.cjs` e `node scripts/conferir-textos.cjs`.
- 320, 375, 390, 1024, 1280 e 1440px (a composição troca em 1024px).
- Dado extremo: 100 bolas de 2000g (peso com 6 algarismos, que o esboço não desenhou), nome longo em Minhas receitas, "Fermento instantâneo" ao lado de peso grande em 320px.
- Teclado do começo ao fim, movimento reduzido, impressão e o texto que vai para a área de transferência.
- iPhone de verdade e Safari (`:has()`, `overflow-y: clip`, `color-mix()`, folha de baixo, teclado virtual sobre a linha aberta) e leitor de tela: ainda não conferidos.
