# Pizzabronz

Calculadora de massa de pizza napoletana: receita por leva, cronograma de trás para a frente, temperatura da água e modo inverso (quanto tempo falta pelo fermento já usado).

A fermentação usa uma fórmula própria. As conversões de fermento seco ativo (40% do fresco) e de fermento seco instantâneo (um terço do fresco) também são convenções deste app.

Use online em [pizzabronz.brztt.com](https://pizzabronz.brztt.com) (pizzabronz.com redireciona para lá).

## Como rodar

Abra o arquivo `index.html` no navegador. Aberta do computador, a calculadora não precisa de conta, de instalação nem de internet. Em pizzabronz.brztt.com ela abre a quem tem acesso no brztt.com (AGENTS.md, "Porta da calculadora").

Para conferir uma mudança sem abrir a tela, rode `node scripts/conferir.cjs` (precisa do Playwright com o Chromium). Ele exige o "Conferência interna OK" da página, o mesmo que a checagem do GitHub confere em todo PR.

## Área pessoal

A área pessoal guarda as massas de quem entrou: nome, notas e os campos da calculadora. Não há cadastro na página. Só entra quem já tiver usuário no projeto Supabase Bronzatto, o mesmo projeto do site Bronzatto.

A tabela é `public.pizza_recipes` (não misturar com o restante do projeto). Cada usuário autenticado só lê, grava, altera e apaga as próprias linhas. O papel `anon` não recebe acesso à tabela. A migração está em `supabase/migrations/20261206022615_create_pizza_recipes.sql`, cópia da fila do banco compartilhado no brztt-site (regra no `AGENTS.md`).

O arquivo `supabase-config.js` já aponta para o projeto Bronzatto, com a URL e a chave pública (publishable). Não coloque a chave **service_role** nem a **secret** no repositório nem no arquivo de configuração.

As configurações de Auth deste projeto são compartilhadas com o site Bronzatto. Não desligue o cadastro público da organização só por causa do Pizzabronz. A página do Pizzabronz não oferece criar conta. O dono cria o próprio usuário no painel: [Authentication > Users](https://supabase.com/dashboard/project/xyswgrknuoligxyjeydd/auth/users).

## Como publicar

O único caminho para publicar em produção é o script `scripts/publicar.sh`. No Windows, o Codex e os demais assistentes rodam `python scripts/publicar.py`. Não publique pela CLI da Vercel nem pelo painel, pulando este script.

Antes de publicar, o script faz duas checagens:

1. Consulta o último deploy de produção na Vercel. Se ele tiver menos de 2 horas e vier de um commit ou de uma origem diferente do HEAD local, recusa.
2. Com o PC acessível, lê as últimas linhas do Registro dos assistentes e a trava `IN_PROGRESS` no topo de `C:\Users\Alexandre\Cowork-Ativo\pizza\TASKS.md`. Recusa se, nas últimas 2 horas, outro agente escreveu sobre o Pizzabronz no Registro ou deixou uma trava.

A recusa diz quem publicou ou travou, quando, e o que fazer: juntar o trabalho ou perguntar ao Bronza. A opção `--forcar` só pode ser usada com o ok escrito do Bronza, em `--ok-bronza`.

Se o PC estiver desligado, o script avisa e só segue com `--sem-pc`. No computador do Grok Bot, que não lê o PC direto, gere a checagem no PC e passe o arquivo:

```bash
python scripts/publicar.py --gerar-checagem checagem-pc.json
python scripts/publicar.py --checagem checagem-pc.json
```

Para só conferir, sem publicar:

```bash
python scripts/publicar.py --so-checar
```

Cada deploy feito pelo script grava o commit e o nome do agente no meta da Vercel, para a próxima checagem conseguir comparar com o HEAD. O nome vem de `--agente` ou da variável `PIZZABRONZ_AGENTE`; no Claude Code, sem nenhum dos dois, é `Claude`. Sem nome, o script recusa.
