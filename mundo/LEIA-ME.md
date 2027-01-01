# My World 2027 — como colocar no ar

## 1. Publicar o site (GitHub Pages)
1. Crie um repositório **novo** (ex.: `planner-2027`). Não use o do My Vision.
2. Envie todos os arquivos e pastas deste zip, mantendo as pastas `css`, `js`, `fontes` e `supabase`.
3. Em **Settings > Pages**, escolha a branch `main` e a pasta `/ (root)`.

Sem os passos abaixo, o site já funciona, guardando os dados só no aparelho.

## 2. Ligar o login (Supabase)
1. No seu projeto Supabase, abra **SQL Editor**, cole o conteúdo de `supabase/schema.sql` e clique em **Run**.
2. O `config.js` já vem com a URL e a chave pública do Supabase que você usa no My Vision. Não precisa mexer.
3. Em **Authentication > URL Configuration**, adicione o endereço do novo site em **Redirect URLs**. Não troque o **Site URL** se quiser manter o login do My Vision.

> Nunca use a chave `service_role / secret`. Ela libera tudo.

## 3. Trazer o que você já tem
No My Vision: **Ajustes** e baixe uma cópia. No planner novo: **Ajustes > Trazer o My Vision**.
Não envie essa cópia para o GitHub: ela tem seus dados pessoais.

## Bom saber
- Quem administra o Supabase consegue ver o conteúdo no painel.
- Lembretes só aparecem com o site aberto.
- Para ligar a conversa com IA (opcional, há plano gratuito), siga o arquivo `BOTS.md`.
