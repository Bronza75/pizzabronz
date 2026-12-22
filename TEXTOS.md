# TEXTOS.md — Guia de textos do Pizzabronz

Cada coisa do app tem um nome só, igual em toda a página: rótulo, ajuda, aviso, título, o que o leitor de tela anuncia, o resumo de copiar e o relato de erro. Os nomes abaixo foram escolhidos pelo Bronza em 11/12/2026, cartão a cartão.

Mudança de texto respeita este guia. Nome novo, ou troca de nome, entra aqui no mesmo PR, e o que for rejeitado vai para a lista do fim. O teste `node scripts/conferir-textos.cjs` lê essa lista e reprova a página que usar um nome rejeitado; ele roda na checagem "Conferência" do GitHub.

## Nomes

| O quê | Nome | Observação |
|---|---|---|
| Os dois modos do app | **Receita** e **Tempo** | Sempre ditos como modos: "modo Receita", "modo Tempo". O seletor do topo leva o título "Modo" em cima. No modo Receita a primeira janela é "Sua massa" (os campos do cartão: Bolas · Farinha, peso, hidratação, com − e +); no modo Tempo, "Quando sai a primeira pizza?". As duas fecham no X, com Esc ou tocando fora (22/12/2026); a conta de quem já pôs o fermento se chama "Já misturei a massa" e fica dentro do modo Tempo. |
| As duas colunas do computador | Você marca · O app calcula | Numeradas 1 e 2. |
| Navegação principal | Menu · Receita · Cronograma · Ferramentas · Ajustes · Minhas receitas | Barra recolhível no computador e gaveta no celular. Cronograma abre no bloco Quando. |
| Painel de opções extras | Opções avançadas | Botão no fim de Fermentação e fórmula e folha do celular. Na versão enxuta guarda também sal, gordura, farinha integral e levas. O botão "Opções" do topo saiu em 16/12/2026. |
| Receita guardada na conta | Minhas receitas | "Salvar esta receita", "Receita salva.", "Nome da receita". "Massa" fica para a massa de verdade. |
| Receitas de partida | Receitas prontas | O tipo de fermento escolhido fica lembrado no aparelho e vale ao tocar numa receita pronta (16/12/2026; antes, preferência em Ajustes). |
| Bola de massa | Bolas | "Bolas (panetti)" só no rótulo principal; "panetto" e "panetti" só no glossário. |
| Dois tamanhos de bola | Peso 1 · Peso 2 | "Bolas do peso 2", "Peso 2". |
| Gordura | Gordura (azeite) | Igual em toda a página, também no cartão pequeno do celular (decidido em 12/12/2026, em vez de "Azeite"). "Sem gordura (0)" fica. |
| Farinha com integral | Xg branca e Yg integral | No cartão da farinha, no resumo e na impressão: "502g branca e 26g integral". |
| Tipos de fermento | Fresco · Seco ativo · Instantâneo | Nunca "Seco" sozinho. A explicação da conversão pode dizer uma vez "biológico fresco" e "seco instantâneo". A ajuda diz "O fermento seco de pacotinho do mercado é o Instantâneo." |
| Farinha nos dois modos | Farinha total | "Farinha calculada" fica para o número que a conta devolve. |
| Temperatura fora da geladeira | Ambiente, temperatura ambiente | Sem "sala" nem "TA" na tela; TA só como letra da equação. |
| Horas que contam para o fermento | Tempo efetivo | "8h de tempo efetivo". O código continua chamando de `horasEfetivas`. "Horas equivalentes" só em citação de fonte. Desde 12/12/2026 aparece só nos detalhes da receita, nas ferramentas e na fórmula; sai do cronograma, dos cartões e do resumo. |
| Tempo total | Tempo total | "Tempo total que você quer (opcional)" no modo Tempo. |
| Geladeira pela temperatura real | Temperatura real da geladeira | Selo curto: "Geladeira real". "Modelo Q10 próprio". |
| Depois da geladeira | Descanso final | |
| Etapas do cronograma | Misture · Leve à geladeira · Tire e divida a frio · Divida e boleie · Ligue o forno · Asse a primeira | Iguais no cronograma e no resumo de copiar. "Divida e boleie" é a etapa sem geladeira. "Ligue o forno" fica 1h antes da primeira pizza. Cada etapa traz embaixo o como fazer, tirado da ficha da massa do Bronza. |
| Fermento abaixo de 1g | Menos de 1g de fermento | Aviso: "dissolva 1g em 100ml da água da receita, use Xml dessa mistura e complete com água até somar os Yml da receita." (14/12/2026, com o sim do Bronza.) |
| Divisão da massa | Leva | |
| O dia de fazer pizza | Dia de pizza | |
| Folga para o que fica na tigela | Margem de sobra (+2%) | Selo: "+2% de margem". |
| Pizza em assadeira | Assadeira (teglia) | "Teglia" só no glossário. |
| Temperatura da água | Temperatura da água · Temperatura final da massa | DDT só no glossário e no nome de fonte citada. |
| Descrição das paletas | A cor que está na tela | "Verde-sálvia sobre cinza claro", "Verde-folha sobre cinza claro", "Azul-aço sobre cinza claro". Muda junto se a cor mudar. |
| Data e etapas da pizza | Quando | Bloco da aba Cronograma (16/12/2026, primeiro passo da versão enxuta). Junta o que era "Tenho hora marcada", o cartão Cronograma e a faixa da data: a data e a hora da primeira pizza aparecem uma vez, depois as três opções No dia · De véspera · Longa (a sugerida leva o selo "indicada") e uma lista de etapas só. Fechado, o subtítulo diz "Misture ... para assar ...". A lista da opção que ainda não está em uso se chama "Etapas desta opção". |
| Geladeira marcada na hora marcada | Horas de geladeira | Tanto faz · Sem geladeira · 24h · 48h · 72h. Ao lado, "Temperatura ambiente". A opção que não serve diz "Você marcou sem geladeira." ou "Não é a geladeira que você marcou." |
| Plano escolhido na hora marcada | Em uso | Botão "Esta receita está em uso"; aviso "Em uso: Longa, começando ...". |
| Receitas prontas | Em casa (4 pizzas) · Bronza padrão · Napoletana · Clássica | Cada uma com uma linha de descrição abaixo dos números. Os números dizem de quê: "63% de água", "8h no total", "sal 50g/L". |
| Receita calculada | Farinha · Água · Sal · Gordura (azeite) · Fermento fresco, Fermento seco ativo ou Fermento instantâneo | O cartão mostra os pesos nessa ordem, com o nome completo do fermento selecionado. |
| Pesos redondos para a balança | Arredondar | Botão de liga e desliga abaixo dos ingredientes, começa desligado. Ligado, o resumo e a impressão dizem "Pesos arredondados: hidratação real de X%" (e "bolas de Yg" quando o peso muda). Decidido em 12/12/2026. |
| Folha para imprimir | Imprimir | Botão ao lado de "Copiar resumo"; a impressão sai só a receita, numa página. |
| Aviso de problema | Avisar um problema (pé) · Avisar um problema (ajustes) | Abrem a janela comum dos sites (`aviso.js`, 21/12/2026), que guarda "copiar o relato" para quando o envio falha. Sem link para o GitHub na tela; o selo "Conferência interna OK" só aparece quando a conferência falha. |
| Limite de cada opção | Último horário para começar | Nota neutra, sem cor de alerta: "...; depois dele, esta opção não cabe mais." (14/12/2026.) |
| Horas de mexer na massa | Mexer na massa das 7h às 23h | Guardado no aparelho, como a Hora livre. |
| Horário fixo da pessoa | Hora livre | Botão "Na minha hora livre (20h)". |
| Hora da primeira pizza no celular | Asse a primeira: hoje, 13h | No cartão de cima do celular, igual à etapa (14/12/2026; antes "Forno: hoje, 13:00"). |
| Regra da geladeira | A geladeira conta 10% do tempo | A mesma frase em toda a página, também no "Limite da fórmula" e no glossário (14/12/2026). |
| Buscar a temperatura | Buscar temperatura | Botão ao lado da temperatura ambiente, no cartão do celular e no bloco Quando (16/12/2026; junta "Automático" e "Usar a previsão do tempo"). Põe no campo a temperatura de agora; com a pizza nos próximos 16 dias, as opções do Quando usam a previsão das horas da massa. |
| Versão da tela | Versão completa | Chave em Ajustes, grupo Tela, desligada de saída: desligada, a tela é a enxuta. No pé da tela enxuta, "Ver todos os cartões" liga a mesma chave (16/12/2026). |
| Grupos de Ajustes | Tela · Balança · Aparência · Conta e ajuda | "Precisão da balança" em Balança; "Claro ou escuro" e "Cores" em Aparência; "Entrou como ..." e "Sair" em Conta e ajuda. |
| Paletas | Petróleo · Verde · Azul · Verde-oliva | Em Ajustes → Aparência → Cores, com amostras e o nome de cada paleta. Verde-oliva é a padrão. |
| Massa pela farinha | Partir da farinha | Chave em Opções avançadas na versão enxuta, no lugar do seletor Bolas · Farinha do topo de Sua massa (16/12/2026). Na versão completa o seletor continua. |
| Botão de Ajustes no computador | Ajustes | No cabeçalho, ao lado de Minhas receitas; substitui os botões Claro e Opções (16/12/2026). |
| Dia da semana | Por extenso | "segunda 14/12, 10h" nas opções do bloco Quando, como nas etapas. |
| Página | "Pizzabronz · calculadora de fermento para pizza" | Subtítulo: "Fermento, pesos, água e horários da sua massa." |

## Como escrever

- **Avisos em uma frase só.** O que falta ou está fora, dois-pontos, o que fazer: "Falta um dado: preencha ...". Avisos que orientam o preparo (água fria ou quente, "Limite da fórmula", horários que não fecham) mudam só com o sim do Bronza.
- **Nada abreviado.** Fica só unidade e sigla: g, ml, h, min, °C, %, W, Q10. Onde não cabe, palavra mais curta, não abreviação.
- **Horas sem casas decimais.** "2h", "5h30", "45min"; nunca "2,00h" nem "2,0h". Número decimal sempre com vírgula, também dentro dos campos ("42,6").
- **Unidade colada ao número.** "220g", "22°C", "8h", "30min", "50g/L". A unidade ao lado do campo editável é peça de formulário e fica separada.
- **Sem "&".** Nome com conector perde o conector: "Aço", "Fórmula".
- Fora deste guia: a fórmula, os números e o aviso "Conferência interna OK".

## Nomes rejeitados

Lido pelo `scripts/conferir-textos.cjs`. Uma linha por padrão: expressão regular do JavaScript, `⇒`, o nome certo. `[tela]` no fim confere só o texto que aparece na página aberta, para padrões que também são nome de variável no código; sem a marca, confere também o `index.html` (sem CSS e comentários).

```rejeitados
Quanto tempo falta ⇒ modo Tempo
Calcular receita ⇒ modo Receita
[Mm]odo inverso|Cálculo inverso|\(inverso\) ⇒ modo Tempo
Na bancada|na bancada' ⇒ Opções avançadas
[nd]o Avançado ⇒ nas opções avançadas
Ajustes e aparência ⇒ Ajustes
Cronograma de trás para a frente ⇒ Cronograma
>Agenda< ⇒ Cronograma
>Ajustar< ⇒ Opções
Minhas massas|Nome da massa|Salvar massa|Massa salva|Massa excluída|Nenhuma massa salva ⇒ Minhas receitas, receita
Estilos prontos|Do estilo|Receita de partida|trocar de estilo ⇒ Receitas prontas
Panetti por leva ⇒ Bolas por leva
[Gg]rupo [AB]\b ⇒ Peso 1, Peso 2
Azeite / gord|Azeite ou gordura ⇒ Gordura (azeite)
Biológico fresco|Seco instantâneo ⇒ Fresco, Instantâneo
Farinha na massa ⇒ Farinha total
\bTemp\. ⇒ Temperatura
\(TA\)|\bh TA\b|em TA\b ⇒ ambiente
\bsala\b ⇒ ambiente [tela]
[Hh]oras efetivas|h efetivas|Hora efetiva|\befet\.|fermentação efetiva ⇒ tempo efetivo
Horas totais|horas totais|Total real ⇒ Tempo total
Geladeira real no lugar|Q10 nosso ⇒ Temperatura real da geladeira, Q10 próprio
Após geladeira|Ambiente após|Tempo final de bancada|tempo após geladeira ⇒ Descanso final
Misturar a massa|Entrar na geladeira|Sair da geladeira e dividir|Sair e dividir|Dividir e bolear|Primeira pizza ⇒ etapas no imperativo
[Bb]atelada ⇒ leva
[Ff]ornada|[Pp]izzada ⇒ dia de pizza
Reserva de tigela|\+2% tigela ⇒ Margem de sobra (+2%)
Pizza em assadeira ⇒ Assadeira (teglia)
Temperatura da água \(DDT\)|>Massa final< ⇒ Temperatura da água, Temperatura final da massa
Complete os dados|Complete os campos|Informe os gramas|Peso inválido|Fora da faixa (usual|comum) ⇒ aviso em uma frase
\bInst\.|% far\.|% int\.|\bp/ |\bun\. ⇒ por extenso
\d (g|ml|h|min|°C)\b ⇒ unidade colada ao número [tela]
 & |&amp; ⇒ nome sem conector [tela]
Papel quente|Folha fresca, creme|Farinha clara, grafite ⇒ a cor que está na tela
\d+,\d+h\b ⇒ horas sem casas decimais (2h, 5h30) [tela]
>Gordura< ⇒ Gordura (azeite)
Reportar no GitHub|Copiar relato de problema ⇒ Avisar um problema
\bblend\b ⇒ mistura
\bex\.|\bvs\. ⇒ por extenso
tempo após a geladeira ⇒ Descanso final
é nosso ⇒ próprio
>Auto< ⇒ Buscar temperatura
\b(dom|seg|ter|qua|qui|sex|sáb) \d{2}/ ⇒ dia da semana por extenso [tela]
Tenho hora marcada ⇒ Quando
Trocar data ⇒ campos de data no bloco Quando
Usar a previsão do tempo|Atualizar a previsão do tempo|Usar temperatura local automática ⇒ Buscar temperatura
Fermento ao escolher receita pronta ⇒ tipo de fermento lembrado no aparelho
```
