# Pizzabronz

Calculadora de massa de pizza napoletana: receita por leva, cronograma de trás para a frente, temperatura da água e modo inverso (quanto tempo falta pelo fermento já usado).

A fermentação usa uma fórmula própria. As conversões de fermento seco ativo (40% do fresco) e de fermento seco instantâneo (um terço do fresco) também são convenções deste app.

Use online em [pizzabronz.com](https://pizzabronz.com). Enquanto o domínio próprio termina de apontar, o app também está em [pizzabronz.vercel.app](https://pizzabronz.vercel.app).

## Como rodar

Abra o arquivo `index.html` no navegador. A calculadora pública não precisa de conta, de instalação nem de internet.

## Área pessoal

A área pessoal guarda as massas de quem entrou: nome, notas e os campos da calculadora. Não há cadastro na página. Só entra quem já tiver usuário criado no Supabase.

Enquanto `supabase-config.js` estiver com os placeholders, o botão **Minhas massas** mostra "não configurado" e a calculadora pública segue igual.

### Configurar o Supabase

1. Crie um projeto em [supabase.com](https://supabase.com).
2. Em **Authentication → Sign In / Providers**, deixe o acesso por e-mail e senha ligado.
3. Desligue o cadastro público (**Allow new users to sign up**). A página não oferece criar conta.
4. Em **Authentication → Users**, crie o seu usuário e marque o e-mail como confirmado.
5. No **SQL Editor**, rode o arquivo `supabase/migrations/20261206014800_create_recipes.sql`.
6. Em **Project Settings → API**, copie a URL do projeto e a chave **anon** (pública; nos projetos novos o nome é **publishable**).
7. Cole os dois valores em `supabase-config.js`, no lugar de `YOUR_PROJECT_REF` e `YOUR_SUPABASE_ANON_KEY`.

Não coloque a chave **service_role** nem a **secret** no repositório nem no arquivo de configuração. Elas não são usadas pelo site. A tabela `recipes` tem RLS: cada usuário autenticado só lê, grava, altera e apaga as próprias linhas. O papel `anon` não recebe acesso à tabela.

Publique de novo. A calculadora continua abrindo sem login. **Minhas massas** passa a pedir e-mail e senha e, depois da entrada, lista, abre, salva e exclui as massas da conta.
