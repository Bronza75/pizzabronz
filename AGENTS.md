# AGENTS.md — Pizzabronz

Calculadora de massa de pizza com área pessoal no Supabase Bronzatto (`xyswgrknuoligxyjeydd`), banco compartilhado com outros aplicativos. Visão geral e publicação no `README.md`. O app mexe só em `public.pizza_recipes`. Dono e quem decide: o Bronza.

Este arquivo vale para qualquer sessão, inclusive a da nuvem, que só enxerga o repositório. O que mora no computador do Bronza está listado no fim.

**Texto de tela** (botão, rótulo, título, aviso, erro, ajuda, e-mail do site): antes de escrever ou mudar, carregue a skill `bronza:human-writing-style`, leia `nucleo-voz.md` e `texto-de-tela.md` e depois o guia deste site, `TEXTOS.md`. No relato, diga que regra decidiu a redação.

## O que há aqui

O app inteiro é o `index.html`: HTML, CSS e JavaScript num arquivo só, sem build nem dependência instalada; abre direto no navegador (`file://`). O que vai ao ar é só ele, a entrada (`entrar.html`, `api/entrada.mjs`, `api/_entrada.mjs` e `api/_entrada-pizzabronz.mjs`), `favicon.svg`, `compartilhar.png`, `supabase-config.js`, `vercel.json`, `robots.txt`, as duas peças do registro de visitas, `visita.js` e `api/visita.js`, as do aviso de problema, `aviso.js`, `vendor/print-tela.js`, `api/aviso.mjs` e `api/_aviso-lib.mjs`, o aviso de cookies, `aviso-cookies.js`, e as páginas `termos.html` e `privacidade.html` (o resto está no `.vercelignore`). A checagem automática do GitHub (`.github/workflows/conferir.yml`) roda em todo PR: abre a página e exige "Conferência interna OK", confere os nomes do `TEXTOS.md` e roda os testes da trava de publicação. PR com ela vermelha não está pronto.

Para achar código, busque pelo nome; os números de linha mudam a cada mudança:

| O quê | Onde procurar em `index.html` |
|---|---|
| Fórmula de fermentação | de `const YEAST_FACTOR` até `tempEquilibrio` (`idroTerm`, `fracaoFermento`, `horasDeFermento`, `farinhaDeMassa`, `ingredientes`, `logTaxa`, `fatorGeladeira`, `horasEfetivas`) |
| Cronograma | `planejar` |
| Presets | `const PRESETS` |
| Autoconferência | `function selfTest` e o texto "Conferência interna OK" |
| Aviso de limite | "Limite da fórmula" |
| Área pessoal | `SUPABASE_JS`, `configPessoal`, `obterCliente`, `carregarReceitas` |

## Desenho das telas

Toda tela nova ou mudada segue o [`DESIGN.md`](DESIGN.md): cores, letras, espaços, peças com estados e movimento (direção "Lista de pesar", escolhida pelo Bronza em 24/12/2026).

## Endereço

O site é `pizzabronz.brztt.com`. `pizzabronz.com`, `pizzabronz.com.br` (os dois também com www) e `pizzabronz.vercel.app` redirecionam para ele na configuração de domínios da Vercel (com o caminho e a consulta preservados; Bronza, 30/12/2026); o `redirects` do `vercel.json` ficou de reserva. O de `pizzabronz.com` e `www.pizzabronz.com` é definitivo (308), por decisão do Bronza de 31/12/2026; os outros são temporários (307). O endereço longo de cada publicação, antiga inclusive, pede login na Vercel (proteção padrão do projeto, 30/12/2026).

## Registro de visitas

Cada abertura da página avisa `api/visita.js` (pelo `visita.js` da raiz), que grava uma linha em `brztt.visitas`, a tabela de visitas da casa no banco Bronzatto, com o site `pizzabronz.com`. O painel é um só, em `brztt.com/visitas`; o plano mora no repositório brztt-site (`.scratch/visitas/plano.md`, Issue 558 de lá). Vai a página, o site de onde a pessoa veio, o país, o tipo de aparelho e a campanha do link; não vai endereço de rede, nome nem nada da área pessoal. A função é a única peça com servidor do app e precisa de três variáveis na Vercel, criadas pelo Bronza: `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `PIZZABRONZ_SEGREDO`. Faltando uma, responde e não grava. `PIZZABRONZ_VISITAS` com `desligado` para tudo. Só o endereço do site conta, `pizzabronz.brztt.com` (e `pizzabronz.com`, que redireciona para ele), e os dois gravam o mesmo nome, `pizzabronz.com`, sem contar um ao outro como origem: `pizzabronz.vercel.app`, prévia e arquivo aberto do disco ficam fora. Testes: `node --test scripts/visita-teste.cjs`.

## Porta da calculadora (27/12/2026)

`middleware.js` fecha a página da calculadora (`/`, `/index`, `/index.html`) a quem não tem acesso no brztt.com, por decisão do Bronza. Quem chega sem o cookie vai a `brztt.com/api/ferramentas-passe` (`site/api/ferramentas-passe.js` do brztt-site): quem tem convite da calculadora ou a área Pizza volta com um passe de um minuto, que vira o cookie `pizzabronz_acesso`, de 12 horas; quem não tem vai à entrada do próprio site, `/entrar` (seção abaixo). O segredo `PIZZABRONZ_PASSE` é o mesmo nos dois projetos da Vercel e liga a porta: sem a variável, a página segue aberta; apagá-la e publicar de novo reabre. Termos, privacidade, ícones, prévia e funções ficam livres. O cabeçalho `x-claude-chave` também abre. Este repositório é público: o código da calculadora se lê no GitHub mesmo com a porta fechada. Teste: `node --test scripts/porta-teste.mjs`.

## Entrada por e-mail com código (29/12/2026)

`entrar.html` é a entrada do site, no padrão comum dos sites fechados (vault, `20 - Dev/Padrões comuns/Sites - entrada por e-mail com código`): a pessoa digita o e-mail do convite, recebe um código de seis números, que vale 10 minutos, e fica dentro por 30 dias.

- **Quem entra** se decide num lugar só, o painel `brztt.com/convidados`: convite da calculadora, área Pizza ou o site inteiro (`podeAbrir`, a mesma regra de `permissaoDe` do brztt-site; mudou lá, muda aqui). O convite sai do painel; não há cadastro aqui.
- **`api/_entrada.mjs`** é a peça comum, igual ao `lib/entrada.ts` dos outros sites sem os tipos: mudança nela começa lá e se copia para cá. O que é deste site mora em `api/_entrada-pizzabronz.mjs` (regra de quem entra, cookies, e-mail do código); a função é `api/entrada.mjs`. O desenho do e-mail é o único de todos os sites, em `api/_molde-email.mjs`, igual em todos: mudar aqui é mudar lá.
- **Dois cookies**: `pizzabronz_acesso`, de 12 horas, é o que o `middleware.js` confere; `pizzabronz_convidado`, de 30 dias, guarda o e-mail assinado e renova o primeiro em `/api/entrada?passo=voltar`, com nova consulta ao cadastro. Acesso tirado no painel cai em até 12 horas, como já era.
- **Variáveis**: `PIZZABRONZ_PASSE` (assina), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BREVO_API_KEY` e `BREVO_REMETENTE`, todas já criadas para a porta, as visitas e o aviso. Faltando uma, a tela diz que a entrada está fora do ar.
- Teste: `node --test scripts/entrada-teste.mjs`. Para ver a tela: `node scripts/entrada-teste.mjs --servir`, que usa banco e correio de mentira e escreve o código no terminal.

## Problema ou sugestão (21/12/2026)

O "Problema ou sugestão" do pé e o "Problema ou sugestão" dos ajustes abrem a janela comum dos sites (`aviso.js`, raiz), no lugar do antigo "Copiar relato" (o relato para copiar ficou dentro da janela, para quando o envio falha). Vai a `api/aviso.mjs` o texto, o print opcional, a tela, o aparelho, os últimos erros e as entradas e o resultado da calculadora, que o `index.html` entrega por `window.brzAvisoMais` (`dadosDoAviso`; nada da área pessoal, regra de `REPORT_FORA`). A função usa `api/_aviso-lib.mjs`, o mesmo arquivo de todos os sites (o `_` deixa fora das funções da Vercel): grava em `brztt.avisos` com `site = pizzabronz.com` (as variáveis do Supabase do registro de visitas) e manda e-mail com o print pelo Brevo (`BREVO_API_KEY`, `BREVO_REMETENTE`) ao `AVISO_PARA`; sem elas, só grava. As variáveis são do Bronza. `AVISO=desligado` desliga. Teste: `node --test scripts/aviso-teste.mjs` (roda na checagem). Padrão comum aos sites do Bronza (vault `20 - Dev/Padrões comuns/Sites - avisar um problema`); mudar aqui é mudar lá antes. A Privacidade nomeia o aviso desde a versão 2. Desde 22/12/2026 o balão com "!" fica no topo, em vermelho (`--aviso-vermelho`: `#c8382c`; `#f0766a` no escuro) e por último: o `index.html` deixa o lugar (`data-aviso-lugar`) e o `aviso.js` põe o botão ali; o lugar muda entre a barra do celular e o menu do alto no computador. A janela tem "Tirar print da tela" (`vendor/print-tela.js`, modern-screenshot, MIT, carregado só no clique).

## Como conferir uma mudança

1. Rode `node scripts/conferir.cjs`: abre `index.html` sem tela e sai com erro se não aparecer "✓ Conferência interna OK" ou se a página der erro de JavaScript. O texto vem do `selfTest()`, que roda a cada abertura; na tela, o selo fica escondido e só aparece quando a conferência falha.
2. Se mexeu em texto: siga o `TEXTOS.md` (um nome só para cada coisa, avisos em uma frase, nada abreviado) e rode `node scripts/conferir-textos.cjs`, que reprova nome rejeitado pelo guia. Nome novo ou trocado entra no `TEXTOS.md` no mesmo PR.
3. Confira a tela em 320, 390 e 1440 px de largura.
4. O `selfTest()` confere também os casos abaixo, calculados pelo próprio código (07/12/2026, reconferidos em 10/12/2026), não por fonte externa: servem para pegar mudança sem querer na fórmula ou nos ingredientes. Caso que falha é sinal para parar e perguntar ao Bronza, nunca para ajustar o valor esperado.

| Caso | Entrada | Esperado (g) |
|---|---|---|
| Bronza padrão | 22 × 220 g, 63%, sal 42,6 g/L, gordura 15,8 g/L, 22 °C, 8 h | farinha 2903,8; água 1829,4; sal 77,93; gordura 28,9; fresco 4,77; seco ativo 1,91; instantâneo 1,59 |
| Clássica | 1 × 200 g, 65%, sal 50 g/L, 20 °C, 24 h | farinha 118,9; água 77,3; sal 3,86; fresco 0,06 |
| Quatro pizzas | 4 × 250 g, 60%, sal 50 g/L, 20 °C, 8 h | farinha 613,5; água 368,1; sal 18,4; fresco 1,28; seco 0,51; instantâneo 0,43 |
| Com geladeira | igual ao anterior, 18 °C, 24 h totais, 18 h na geladeira (regra de 10%) | fresco 1,72 |

   Se mexeu no que a pessoa vê ou faz na tela (linha do dia, Cronograma, Desfazer, atalhos, voltar do navegador): `node --test scripts/uso-teste.cjs`, que usa a página como no celular e no computador, com o relógio parado em 24/12/2026, 16h05.
5. Se mexeu em `visita.js` ou `api/visita.js`: `node --test scripts/visita-teste.cjs`. No aviso de problema: `node --test scripts/aviso-teste.mjs`.
6. Se mexeu em `scripts/publicar.py`: `python3 -X utf8 scripts/publicar.py --testar`. Não publica nada.

A área pessoal não se testa na nuvem: precisa da biblioteca do Supabase em `cdn.jsdelivr.net` (versão fixa 2.120.0), que a rede da nuvem hoje bloqueia, e de um usuário criado à mão no projeto Bronzatto. Mudança nela se diz no PR como não testada.

## Robôs de IA (15/12/2026)

O `robots.txt` barra os robôs de treino de IA (GPTBot, ClaudeBot, Google-Extended, Applebot-Extended, CCBot) e deixa os buscadores entrarem; leva `Content-Usage: train-ai=n`, que o `vercel.json` repete como cabeçalho em toda resposta. Padrão comum aos sites do Bronza (vault, `20 - Dev/Padrões comuns`); mudar aqui é mudar lá antes.

## Como entregar

- Trabalho em ramo próprio, com PR para a `main`. Juntar na `main` espera o ok do Bronza. Exceção: a versão semanal da Privacidade, só com as frases de `docs/privacidade-pendencias.md`, se junta e se publica com as checagens verdes, sem esperar ok (Bronza, 01/01/2027; padrão comum, vault, `20 - Dev/Padrões comuns/Sites - privacidade uma vez por semana`).
- Mensagem de commit e texto do PR em português, dizendo o que muda e por quê, no estilo do histórico (`git log`).
- Publicar se faz só pelo `scripts/publicar.py` (README, "Como publicar"), e fica fora da sessão da nuvem: o script recusa sem acesso ao computador do Bronza, e a nuvem não tem token da Vercel. Quem publica, depois do merge, é o Bronza ou um assistente no computador dele.
- Juntar na `main` não publica sozinho: o PR 5 entrou na `main` em 09/12/2026 e a produção seguiu no deploy de 08/12 até a publicação pelo script em 10/12/2026.

## O que a sessão faz sozinha

- Layout, cores, espaçamento, ordem de campos, ícones, texto de interface que não seja alerta nem orientação de preparo, `README.md`, este arquivo.

## O que espera o sim do Bronza

- Fórmula, constantes, conversões de fermento (seco ativo = 40% do fresco, instantâneo = 1/3) e limites de entrada (hidratação, sal, gordura, temperatura ambiente, horas totais, geladeira).
- Texto que orienta o preparo ou a temperatura: alertas de água e de DDT, o aviso "Limite da fórmula", qualquer texto novo do tipo. O app não tem alerta de segurança alimentar; alerta novo desse tipo também é decisão dele.
- Mudar ou tirar caso de conferência do `selfTest()`.
- Área pessoal: tabela, políticas de acesso, `supabase-config.js`, cadastro, Auth (que é compartilhado com o site Bronzatto).
- Registro de visitas: o que se grava, as variáveis da Vercel e ligar ou desligar.
- Merge na `main`, publicação, domínio (`pizzabronz.brztt.com`, `pizzabronz.com`, `pizzabronz.vercel.app`), configuração da Vercel.

## Texto e dados

- Português do Brasil, em todo texto do app, do código comentado, dos commits e dos PRs.
- Números como o app mostra: vírgula decimal, gramas, ml e °C.
- O repositório é público: nada de chave `service_role` ou `secret`, token, e-mail pessoal, receita privada ou dado de usuário.

## Migration nova

- O SQL entra primeiro na fila do banco compartilhado, em `supabase/migrations/` do repositório `Developer/brztt-site`, e se aplica só pelo `supabase/bronzatto-migrations.ps1` de lá, com o ok do Bronza; procedimento no `supabase/README.md` do brztt-site. Versão aplicada fora da fila (ferramenta do Supabase, Editor SQL) trava a aplicação dos outros aplicativos: foi o caso desta tabela, registrada depois no PR 447 do brztt-site.
- Aplicada, a cópia em `supabase/migrations/<versão>_<nome>.sql` daqui leva o carimbo que o banco registrou e o texto da fila, byte a byte.

## O que só existe no computador do Bronza

A sessão da nuvem não lê nada disto. Se a tarefa depende de algum item, pare e diga no PR ou na conversa o que faltou, sem supor o conteúdo.

- A pasta do projeto pizza (`C:\Users\Alexandre\Cowork-Ativo\pizza`): base de fichas de massa, decisões e pendências do Bronza (`TASKS.md`), trava `IN_PROGRESS` lida pelo script de publicação.
- O Registro dos assistentes, no vault do Obsidian, também lido pelo script.
- O repositório `brztt-site` e a fila de migrations do banco compartilhado, se não estiverem ligados à sessão.
- A conta da Vercel e o painel do Supabase.

## Pé, Termos e Privacidade (15/12/2026)

`/termos` e `/privacidade` são `termos.html` e `privacidade.html`, HTML estático com o texto aprovado pelo Bronza (o `cleanUrls` do `vercel.json` tira o `.html`). O pé do `index.html` ganhou, abaixo da linha que já existia, o bloco Políticas (Cookies, que leva a `/privacidade#cookies`, Termos de uso e Privacidade) e a linha "© 2026 Pizzabronz. Todos os direitos reservados."; as duas páginas repetem o mesmo pé. Padrão comum aos sites do Bronza (vault, `20 - Dev/Padrões comuns`); mudar aqui é mudar lá antes.

## Acesso do Claude (22/12/2026)

`api/claude-entrar.mjs` devolve a sessão do usuário `claude@pratoexato.app`. Pede o cabeçalho `x-claude-chave`, igual à variável `CLAUDE_CHAVE` do projeto na Vercel; sem ele responde 404, e apagar a variável corta o acesso. Para conferir o site no ar: `ferramentas/ve-sites.js`, no brztt-site. Padrão comum (vault, `20 - Dev/Padrões comuns/Sites - acesso do Claude`); mudar aqui é mudar lá antes. Antes de apagar ou alterar dado como administrador, peça o ok do Bronza.

## Compartilhar e copiar (22/12/2026)

O resumo que se copia termina com "Pizzabronz · pizzabronz.brztt.com". O link do site leva a prévia `compartilhar.png` (vai ao ar; etiquetas `og:` no `index.html`). Padrão comum aos sites do Bronza (vault `20 - Dev/Padrões comuns/Sites - compartilhar e copiar`); mudar aqui é mudar lá antes.

## Cartões e privacidade (31/12/2026)

- **Cartão de leitura que abre e fecha nasce aberto**, e o que o leitor fecha continua fechado no navegador dele; fontes, menus, filtros e ajustes seguem fechados (Bronza, 31/12/2026). Padrão comum (vault, `20 - Dev/Padrões comuns/Sites - cartões que nascem abertos`); mudar aqui é mudar lá antes.
- **Mudou o que o app guarda de uma pessoa** (dado, prazo ou tipo de serviço que o recebe): no mesmo PR, um item em `docs/privacidade-pendencias.md`. A versão nova da Privacidade sai uma vez por semana, com tudo o que estiver na lista, e não no PR (Bronza, 31/12/2026). Padrão comum (vault, `20 - Dev/Padrões comuns/Sites - privacidade uma vez por semana`); mudar aqui é mudar lá antes.
- **Aviso de cookies (31/12/2026):** `aviso-cookies.js`, igual em todos os sites, mostra no pé da tela a faixa (no celular, cartão; 01/01/2027) com "Recusar" e "Aceitar" e guarda a resposta no cookie `brz_cookies`, por 180 dias; as cores são os `data-*` da tag. Cookie de medição ou de anúncio só carrega por `window.brzCookiesFila.push(fn)`, chamada depois da resposta, e medição nova sobe o `data-pergunta`. O botão de mudar a resposta entra sozinho no fim da parte de cookies da Privacidade. Padrão comum (vault, `20 - Dev/Padrões comuns/Sites - pé de página, privacidade e cookies`); mudar aqui é mudar lá antes.
- **Digitar no celular (02/01/2027):** em aparelho de toque, campo de digitar tem 16 px ou mais, porque abaixo disso o iPhone amplia a página e a deixa ampliada. Janela com campo cabe no pedaço de tela que sobra com o teclado aberto, e o botão de enviar fica à vista: o teclado do iPhone só aparece no `visualViewport` (molde em `aviso.js`, igual em todos os sites). Padrão comum (vault, `20 - Dev/Padrões comuns/Sites - digitar no celular`); mudar aqui é mudar lá antes.
