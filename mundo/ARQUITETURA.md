# Planner 2027 (novo) — arquitetura

Produto novo, em pasta própria. O My Vision continua como está.

| Camada | Escolha | Por quê |
|---|---|---|
| Frontend | HTML, CSS e JavaScript sem etapa de build, um arquivo por responsabilidade | Publica direto no GitHub Pages; fácil de manter |
| Autenticação | Supabase Auth (e-mail e senha), via API REST | Já existe um projeto Supabase |
| Banco | Postgres (Supabase), tabela `planner_registros` | Um registro por item; novos módulos não exigem migração |
| Permissões | Row Level Security: cada pessoa só lê e grava o que é dela | A chave `anon` é pública por natureza |
| Persistência | Grava no aparelho primeiro e sincroniza depois | Funciona sem internet |
| Arquivos | Imagens reduzidas no aparelho agora; Supabase Storage na etapa de biblioteca | PDFs e documentos não cabem no registro |
| IA (etapa das assistentes) | Supabase Edge Function que chama a API da Anthropic | A chave paga fica no servidor, nunca no site |
| 3D | Motor próprio em WebGL2 (`js/tresd.js`), cenas em `js/salas.js` | Tridimensional de verdade, sem bibliotecas nem arquivos externos |

## Organização do código
- `js/nucleo.js` — utilidades, datas e repetição
- `js/dados.js` — armazenamento, lixeira, cópia e importação do My Vision
- `js/nuvem.js` — login e sincronização
- `js/telas.js` — agenda, metas, revisão, escritórios, ajustes
- `js/vida.js` — abertura, painel do início, roda da vida, hábitos, conquistas e finanças
- `js/vivo.js` — escritório vivo: personagens articuladas, rotinas, painel de cada uma
- `js/treino.js` — espaço da treinadora: ficha, plano semanal por regras, registro, evolução, autocuidado
- `js/predio.js` (prédio com recepção e salas), `js/central.js` (central e automações), `js/diario.js`, `js/bots.js` (um bot por sala, motor único), `js/enfeites.js`, `css/detalhes.css`
- `supabase/functions/conversa` — ponte opcional para a IA; ver BOTS.md
- `css/mundo.css` — linguagem visual baseada na referência em vídeo
- `js/leitura.js` — diário de leitura, estante, trechos e o ano
- `js/tresd.js` / `js/salas.js` — motor 3D e os oito escritórios
- `css/estilo.css` e `fontes/` — direção de arte (licenças em `fontes/LICENCAS.txt`)
- `js/app.js` — navegação, formulários e ações

## Comunicação entre módulos
Todos leem a mesma fonte (`Dados`). Tarefa aponta para meta; o progresso da meta e o painel saem dos mesmos registros.

## Limites
- Quem administra o Supabase consegue ver o conteúdo no painel.
- Em conflito entre dois aparelhos, vale a alteração mais recente de cada item.
- Lembretes só aparecem com o site aberto.

## Etapas
1. Feita: identidade, navegação, capa, agenda, metas, login, importação.
2. Feita: reformulação visual, diário de leitura e os oito escritórios em 3D.
3. Conversas com as oito assistentes (exige chave de API paga).
4. Feita em parte: finanças, hábitos, roda da vida, conquistas e a linguagem visual do vídeo. Faltam recepção e escritório em 3D, lago, faculdade, carreira, diário, conhecimento, pesquisa, projetos e audiovisual.
- `js/bonecas.js`: anima a imagem original inteira de cada personagem (respiração, balanço, cabeça e piscada), sem recortar membros.
- `js/planta.js`: escritório ilustrado (a imagem `personagens/escritorio.webp`) com movimentos suaves.

- `modelos/`: os modelos 3D das sete (sombreador `turma.glsl` e o gerador `turma.py`). Os quadros de movimento ficam em `personagens/<id>-{parada,oi,passos,acao}.webp`.
- `js/sede.js`: a sede grande (imagem `personagens/sede.webp`, cena em `modelos/sede.glsl`), com as sete andando nas salas.
