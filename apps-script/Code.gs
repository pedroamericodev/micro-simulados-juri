// Recebe o resultado do Micro-Simulados e grava uma linha na planilha vinculada.
// Deploy: Extensões > Apps Script na planilha, colar este arquivo, Implantar > Nova implantação >
// App da Web, executar como "Eu", acesso "Qualquer pessoa". Copiar a URL /exec para RESULT_ENDPOINT em app.js.
// Só escreve (doPost); não há doGet, então a URL pública não expõe os dados.

const HEADERS = ["recebido", "id", "nome", "modelo", "role", "inicio", "fim", "acertos", "erros", "brancos", "pct",
  "tempoTotalS", "perdasFoco", "foraS", "respostas", "link"];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const d = JSON.parse(e.postData.contents);
    const sh = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    if (sh.getLastRow() === 0) sh.appendRow(HEADERS);
    const ids = sh.getLastRow() > 1 ? sh.getRange(2, 2, sh.getLastRow() - 1, 1).getValues().flat() : [];
    if (!ids.includes(d.id)) {
      sh.appendRow([new Date(), ...HEADERS.slice(1).map((k) => String(d[k] ?? "").slice(0, 5000))]);
    }
    return ContentService.createTextOutput("ok");
  } finally {
    lock.releaseLock();
  }
}
