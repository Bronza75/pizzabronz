# Pizzabronz

Calculadora de massa de pizza napoletana: receita por leva, cronograma de trás para a frente, temperatura da água e modo inverso (quanto tempo falta pelo fermento já usado).

A fermentação usa uma fórmula própria. As conversões de fermento seco ativo (40% do fresco) e de fermento seco instantâneo (um terço do fresco) também são convenções deste app.

Use online em [pizzabronz.com](https://pizzabronz.com). O app também está em [pizzabronz.vercel.app](https://pizzabronz.vercel.app).

## Como rodar

Abra o arquivo `index.html` no navegador. A calculadora pública não precisa de conta, de instalação nem de internet.

## Área pessoal

A área pessoal guarda as massas de quem entrou: nome, notas e os campos da calculadora. Não há cadastro na página. Só entra quem já tiver usuário no projeto Supabase Bronzatto, o mesmo projeto do site Bronzatto.

A tabela é `public.pizza_recipes` (não misturar com o restante do projeto). Cada usuário autenticado só lê, grava, altera e apaga as próprias linhas. O papel `anon` não recebe acesso à tabela. A migração está em `supabase/migrations/20261206014800_create_pizza_recipes.sql`.

O arquivo `supabase-config.js` já aponta para o projeto Bronzatto, com a URL e a chave pública (publishable). Não coloque a chave **service_role** nem a **secret** no repositório nem no arquivo de configuração.

As configurações de Auth deste projeto são compartilhadas com o site Bronzatto. Não desligue o cadastro público da organização só por causa do Pizzabronz. A página do Pizzabronz não oferece criar conta. O dono cria o próprio usuário no painel: [Authentication > Users](https://supabase.com/dashboard/project/xyswgrknuoligxyjeydd/auth/users).
