# Ligar a conversa com IA (opcional)

Sem isso o escritório funciona e cada bot fica em **modo demonstrativo**.

## Opção 1: pelo seu Supabase, com plano gratuito
1. Crie uma chave em https://aistudio.google.com (Get API key).
   No plano gratuito, o Google pode usar o que você envia para melhorar os produtos dele.
2. No Supabase: **Edge Functions > Deploy a new function > Via Editor**.
   Nome: `conversa`. Cole o arquivo `supabase/functions/conversa/index.ts` e clique em Deploy.
3. Em **Edge Functions > Secrets**, crie:
   - `IA_CHAVE`: a chave do passo 1
   - `EMAILS_PERMITIDOS`: o e-mail com que você entra no site
4. No site, entre com a sua conta, abra uma sala, toque em **Conexão de IA**,
   escolha **Pelo meu servidor** e **Salvar e testar**.

Outros serviços compatíveis (Groq, OpenRouter): crie também `IA_TIPO=openai`,
`IA_URL` e `IA_MODELO`. Os limites gratuitos mudam; confira no site do serviço.

## Opção 2: modelo no seu computador
Instale um programa como o Ollama, baixe um modelo e, no site, escolha
**Modelo no meu computador**. O programa precisa permitir o endereço do seu site
(no Ollama, a variável `OLLAMA_ORIGINS`). Não funciona no celular.

## Nunca
Não coloque chave de IA em `config.js` nem em nenhum arquivo do site.
