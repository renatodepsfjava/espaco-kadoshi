import crypto from "node:crypto";

const SHEETS_SCOPE = "https://www.googleapis.com/auth/spreadsheets";
const TOKEN_URL = "https://oauth2.googleapis.com/token";

function base64url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

async function obterTokenDeAcesso() {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const chavePrivada = (process.env.GOOGLE_PRIVATE_KEY || "").replace(/\\n/g, "\n");

  if (!email || !chavePrivada) {
    throw new Error("Credenciais do Google não configuradas (GOOGLE_SERVICE_ACCOUNT_EMAIL / GOOGLE_PRIVATE_KEY).");
  }

  const agora = Math.floor(Date.now() / 1000);
  const header = base64url(JSON.stringify({alg: "RS256", typ: "JWT"}));
  const claims = base64url(
    JSON.stringify({
      iss: email,
      scope: SHEETS_SCOPE,
      aud: TOKEN_URL,
      iat: agora,
      exp: agora + 3600,
    })
  );

  const assinador = crypto.createSign("RSA-SHA256");
  assinador.update(`${header}.${claims}`);
  assinador.end();
  const assinatura = assinador.sign(chavePrivada).toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");

  const jwt = `${header}.${claims}.${assinatura}`;

  const resposta = await fetch(TOKEN_URL, {
    method: "POST",
    headers: {"Content-Type": "application/x-www-form-urlencoded"},
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: jwt,
    }),
  });

  const dados = await resposta.json();
  if (!resposta.ok) {
    throw new Error(`Falha ao autenticar com o Google: ${JSON.stringify(dados)}`);
  }
  return dados.access_token;
}

function sanitizarCelula(valor) {
  // Evita que um valor começando com =, +, -, @ ou tab seja interpretado
  // como fórmula pelo Google Sheets (USER_ENTERED avalia fórmulas).
  if (/^[=+\-@\t]/.test(valor)) {
    return `'${valor}`;
  }
  return valor;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({error: "Método não permitido. Use POST."});
  }

  const {nome, telefone, email, servico} = req.body;

  if (!nome || !telefone || !email || !servico) {
    return res.status(400).json({error: "Preencha nome, telefone, email e serviço."});
  }

  const sheetId = process.env.GOOGLE_SHEET_ID;
  const aba = process.env.GOOGLE_SHEET_RANGE || "Contatos!A:E";

  if (!sheetId) {
    return res.status(500).json({error: "GOOGLE_SHEET_ID não configurado."});
  }

  try {
    const accessToken = await obterTokenDeAcesso();

    const dataHora = new Date().toLocaleString("pt-BR", {timeZone: "America/Sao_Paulo"});

    const resposta = await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${sheetId}/values/${encodeURIComponent(aba)}:append?valueInputOption=USER_ENTERED`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${accessToken}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          values: [[nome, telefone, email, servico, dataHora].map(sanitizarCelula)],
        }),
      }
    );

    const resultado = await resposta.json();
    if (!resposta.ok) {
      throw new Error(`Falha ao gravar na planilha: ${JSON.stringify(resultado)}`);
    }

    return res.status(200).json({ok: true});
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({error: "Não foi possível salvar o contato. Tente novamente."});
  }
}
