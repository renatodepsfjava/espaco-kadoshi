# Configurar o Google Sheets para o popup de contato

O popup de captura de contato (nome, telefone, email, serviço) envia os dados
pro endpoint `/api/contato`, que grava uma linha numa planilha do Google Sheets.
Pra isso funcionar, você precisa criar uma "Service Account" no Google e
compartilhar a planilha com ela. São uns 10 minutos, feito uma vez só.

## 1. Criar a planilha

1. Crie uma planilha nova no [Google Sheets](https://sheets.google.com).
2. Renomeie a primeira aba para `Contatos` (ou o nome que preferir).
3. Na primeira linha, adicione os cabeçalhos: `Nome | Telefone | Email | Serviço | Data`.
4. Copie o **ID da planilha** da URL — é a parte entre `/d/` e `/edit`:
   `https://docs.google.com/spreadsheets/d/ESSE_PEDAÇO_AQUI/edit`

## 2. Criar a Service Account (conta de serviço)

1. Acesse o [Google Cloud Console](https://console.cloud.google.com/).
2. Crie um projeto novo (ou use um existente).
3. No menu, vá em **APIs e Serviços → Biblioteca**, procure por **Google Sheets API**
   e clique em **Ativar**.
4. Vá em **APIs e Serviços → Credenciais → Criar Credenciais → Conta de Serviço**.
5. Dê um nome qualquer (ex: `espaco-kadoshi-sheets`) e finalize a criação.
6. Clique na conta de serviço criada → aba **Chaves** → **Adicionar Chave → Criar nova chave → JSON**.
7. Um arquivo `.json` será baixado — guarde-o com cuidado, ele não pode ser compartilhado
   nem commitado no git.

## 3. Compartilhar a planilha com a Service Account

1. Abra o arquivo `.json` baixado e copie o valor de `client_email`
   (algo como `espaco-kadoshi-sheets@seu-projeto.iam.gserviceaccount.com`).
2. Na planilha criada no passo 1, clique em **Compartilhar** e cole esse email,
   dando permissão de **Editor**.

## 4. Configurar as variáveis de ambiente

### Localmente (pra testar com `npm run dev`)

1. Copie `.env.local.example` para `.env.local` (esse arquivo é ignorado pelo git).
2. Preencha com os valores do `.json` baixado:
   - `GOOGLE_SERVICE_ACCOUNT_EMAIL` → o `client_email` do JSON
   - `GOOGLE_PRIVATE_KEY` → o `private_key` do JSON (mantenha as aspas e os `\n`)
   - `GOOGLE_SHEET_ID` → o ID copiado no passo 1
   - `GOOGLE_SHEET_RANGE` → `Contatos!A:E` (ou o nome da sua aba)

### Em produção (Vercel)

1. No painel do projeto na Vercel, vá em **Settings → Environment Variables**.
2. Adicione as mesmas quatro variáveis acima com os mesmos valores.
3. Faça um novo deploy pra elas entrarem em vigor.

## Importante

- Nunca commite o arquivo `.json` da Service Account nem o `.env.local` no git.
- Essa Service Account só tem acesso à planilha que você compartilhou com ela —
  não acesso geral à sua conta Google.
