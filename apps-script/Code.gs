// Backend do Micro-Simulados: estado ao vivo (CacheService) e resultado final (planilha).
// Deploy: Extensões > Apps Script na planilha, colar este arquivo, Implantar > Nova implantação >
// App da Web, executar como "Eu", acesso "Qualquer pessoa". Copiar a URL /exec para RESULT_ENDPOINT em app.js.
// Leitura (doGet) só devolve o estado ao vivo de um id; o id é aleatório (128 bits) e só existe nos links da sessão.
// A planilha não é exposta por nenhuma rota.

const HEADERS = ["recebido", "id", "nome", "modelo", "role", "inicio", "fim", "acertos", "erros", "brancos", "pct",
  "tempoTotalS", "perdasFoco", "foraS", "respostas", "link"];
const LIVE_TTL = 6 * 3600; // segundos (máximo do CacheService)
const ID_RE = /^[0-9a-f]{32}$/;

function doPost(e) {
  const d = JSON.parse(e.postData.contents);
  if (!ID_RE.test(String(d.id))) return text("bad id");
  if (d.kind === "live") {
    const v = JSON.stringify(d.live);
    if (v.length < 90000) CacheService.getScriptCache().put("live:" + d.id, v, LIVE_TTL);
    return text("ok");
  }
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().flat() : [];
    if (!ids.includes(d.id)) {
      sh.appendRow([new Date(), ...HEADERS.slice(1).map((k) => String(d[k] ?? "").slice(0, 5000))]);
    }
    return text("ok");
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  const id = String(e.parameter.id || "");
  if (!ID_RE.test(id)) return json({ error: "bad id" });
  const v = CacheService.getScriptCache().get("live:" + id);
  return ContentService.createTextOutput(v || "null").setMimeType(ContentService.MimeType.JSON);
}

const text = (s) => ContentService.createTextOutput(s);
const json = (o) => ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
