// Servidor local apenas para desenvolvimento (não usado em produção/Vercel).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const rootDir = path.dirname(fileURLToPath(import.meta.url));
const port = Number(process.argv[2] || process.env.PORT || 3010);

carregarEnvLocal();

function carregarEnvLocal() {
  const envPath = path.join(rootDir, ".env.local");
  if (!fs.existsSync(envPath)) return;

  const linhas = fs.readFileSync(envPath, "utf-8").split("\n");

  for (let i = 0; i < linhas.length; i++) {
    const limpa = linhas[i].trim();
    if (!limpa || limpa.startsWith("#")) continue;

    const igual = limpa.indexOf("=");
    if (igual === -1) continue;

    const chave = limpa.slice(0, igual).trim();
    let valor = limpa.slice(igual + 1).trim();

    const aspa = valor.startsWith('"') ? '"' : valor.startsWith("'") ? "'" : null;

    if (aspa) {
      // Suporta valores com aspas que se estendem por várias linhas
      // (ex: chave privada colada com quebras de linha reais em vez de \n).
      // A aspa de fechamento é a primeira depois da de abertura; qualquer coisa
      // depois dela na mesma linha (ex: vírgula de um JSON colado por engano) é ignorada.
      let fimAspa = valor.indexOf(aspa, 1);
      while (fimAspa === -1 && i + 1 < linhas.length) {
        i++;
        valor += "\n" + linhas[i].trimEnd();
        fimAspa = valor.indexOf(aspa, 1);
      }
      if (fimAspa !== -1) {
        valor = valor.slice(1, fimAspa);
      }
    }

    if (!(chave in process.env)) process.env[chave] = valor;
  }
}

const mimeTypes = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
};

async function handleApi(req, res, nomeFuncao) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  let body = {};
  try {
    body = JSON.parse(Buffer.concat(chunks).toString("utf-8") || "{}");
  } catch {
    body = {};
  }

  const fakeReq = { method: req.method, body };
  const fakeRes = {
    _status: 200,
    status(code) {
      this._status = code;
      return this;
    },
    json(payload) {
      res.writeHead(this._status, { "Content-Type": "application/json; charset=utf-8" });
      res.end(JSON.stringify(payload));
    },
  };

  const mod = await import(pathToFileUrl(path.join(rootDir, "api", `${nomeFuncao}.js`)) + `?t=${Date.now()}`);
  await mod.default(fakeReq, fakeRes);
}

function pathToFileUrl(p) {
  return "file:///" + p.replace(/\\/g, "/");
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);

  if (url.pathname.startsWith("/api/")) {
    const nomeFuncao = url.pathname.slice("/api/".length);
    const apiDir = path.join(rootDir, "api");
    const arquivoApi = path.join(apiDir, `${nomeFuncao}.js`);

    const nomeValido = /^[a-zA-Z0-9_-]+$/.test(nomeFuncao);
    const dentroDoDiretorio = arquivoApi.startsWith(apiDir + path.sep);

    if (!nomeValido || !dentroDoDiretorio || !fs.existsSync(arquivoApi)) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Endpoint não encontrado." }));
      return;
    }

    try {
      await handleApi(req, res, nomeFuncao);
    } catch (err) {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: String(err) }));
    }
    return;
  }

  let filePath = path.join(rootDir, url.pathname === "/" ? "index.html" : url.pathname);
  if (!filePath.startsWith(rootDir)) {
    res.writeHead(403);
    res.end("Forbidden");
    return;
  }

  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Não encontrado");
      return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { "Content-Type": mimeTypes[ext] || "application/octet-stream" });
    res.end(data);
  });
});

server.listen(port, () => {
  console.log(`espaco-kadoshi rodando em http://localhost:${port}`);
});
