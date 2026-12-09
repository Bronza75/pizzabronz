# AGENTS.md — Pizzabronz

Calculadora de massa de pizza com área pessoal no Supabase Bronzatto (`xyswgrknuoligxyjeydd`), banco compartilhado com outros aplicativos. Visão geral e publicação no `README.md`. O app mexe só em `public.pizza_recipes`.

## Migration nova

- O SQL entra primeiro na fila do banco compartilhado, em `supabase/migrations/` do repositório `Developer/brztt-site`, e se aplica só pelo `supabase/bronzatto-migrations.ps1` de lá, com o ok do Bronza; procedimento no `supabase/README.md` do brztt-site. Versão aplicada fora da fila (ferramenta do Supabase, Editor SQL) trava a aplicação dos outros aplicativos: foi o caso desta tabela, registrada depois no PR 447 do brztt-site.
- Aplicada, a cópia em `supabase/migrations/<versão>_<nome>.sql` daqui leva o carimbo que o banco registrou e o texto da fila, byte a byte.
