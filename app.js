/* Micro-Simulados Júri: página estática, sem backend. Estado em localStorage. */
(() => {
  "use strict";
  const $app = document.getElementById("app");
  const M = window.MODELS, Q = window.QUESTIONS, SRC = window.SOURCES;
  const LETTERS = "ABCDE";
  // URL do Web App do Google Apps Script (apps-script/Code.gs). Vazio desliga o envio.
  const RESULT_ENDPOINT = "https://script.google.com/macros/s/AKfycby5eOLA1_HJaR3vS5ICyOgs-c8hvLBVgcogDMbyF3AQ5I7aFFARPlobyJ9DgHdLpwM/exec";

  // ---------- util ----------
  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const store = {
    get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
    del(k) { try { localStorage.removeItem(k); } catch {} },
  };
  const b64e = (o) => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const b64d = (s) => { try { s = s.replace(/-/g, "+").replace(/_/g, "/"); return JSON.parse(decodeURIComponent(escape(atob(s)))); } catch { return null; } };
  const rid = () => Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, "0")).join("");
  const fmt = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`; };
  const secs = (ms) => `${Math.round(ms / 1000)} s`;
  const clock = (t) => new Date(t).toLocaleTimeString("pt-BR");
  const dt = (t) => new Date(t).toLocaleString("pt-BR", { dateStyle: "short", timeStyle: "short" });
  const base = () => location.href.split("#")[0];
  let toastTimer;
  function toast(msg) {
    document.querySelector(".toast")?.remove();
    const el = document.createElement("div"); el.className = "toast"; el.textContent = msg;
    document.body.appendChild(el); clearTimeout(toastTimer); toastTimer = setTimeout(() => el.remove(), 4000);
  }
  async function copy(text) {
    try { await navigator.clipboard.writeText(text); toast("Link copiado."); }
    catch { prompt("Copie o link:", text); }
  }
  const bc = "BroadcastChannel" in window ? new BroadcastChannel("ms-live") : null;
  const ping = () => bc?.postMessage(1);

  // ---------- tema ----------
  const theme = store.get("ms:theme", "dark");
  document.documentElement.dataset.theme = theme;
  function toggleTheme() {
    const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
    document.documentElement.dataset.theme = t; store.set("ms:theme", t); route();
  }

  // ---------- som (tic-tac) ----------
  let actx = null;
  const isMuted = () => store.get("ms:mute", false);
  function tick(n, urgent) {
    if (isMuted()) return;
    try {
      actx ||= new (window.AudioContext || window.webkitAudioContext)();
      if (actx.state === "suspended") actx.resume();
      const o = actx.createOscillator(), g = actx.createGain(), t = actx.currentTime;
      o.type = "square"; o.frequency.value = n % 2 ? 1500 : 1100;
      g.gain.setValueAtTime(urgent ? 0.06 : 0.03, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.03);
      o.connect(g).connect(actx.destination); o.start(t); o.stop(t + 0.035);
    } catch {}
  }

  // ---------- sessões ----------
  const total = (m) => M[m].perQuestion * Q[m].length;
  const stKey = (id) => `ms:sess:${id}`;
  function parseTok(tok) {
    const p = b64d(tok);
    if (!p || !M[p.m] || !p.id) return null;
    return p;
  }
  function makeTok({ m, n, hours }) {
    return { id: rid(), m, n: (n || "").trim().slice(0, 60), exp: hours ? Date.now() + hours * 3600e3 : 0 };
  }
  const links = (t) => {
    const tok = b64e(t);
    return { student: `${base()}#/s/${tok}`, guest: `${base()}#/g/${tok}` };
  };

  // Avança questões cujo prazo já venceu (inclusive com a aba fechada).
  function reconcile(st, now = Date.now()) {
    const per = M[st.m].perQuestion * 1000, qs = Q[st.m];
    let changed = false;
    while (!st.finished && st.idx < qs.length && now >= st.qStart + per) {
      st.answers[st.idx] = { c: -1, t: per, expired: true };
      st.events.push({ t: st.qStart + per, type: "expired", q: st.idx });
      st.qStart += per; st.idx++; changed = true;
    }
    if (!st.finished && st.idx >= qs.length) finish(st, Math.min(now, st.qStart)), (changed = true);
    return changed;
  }
  function finish(st, t = Date.now()) {
    if (st.finished) return;
    if (st.away) closeAway(st, t);
    st.finished = t; st.events.push({ t, type: "finished" });
  }
  function closeAway(st, t) {
    const dur = Math.max(0, t - st.away.t);
    st.events.push({ t, type: "back", q: st.away.q, dur, kind: st.away.kind });
    st.awayMs = (st.awayMs || 0) + dur; st.away = null;
  }
  const save = (st) => { store.set(stKey(st.id), st); ping(); liveState(st); };

  // ---------- ao vivo (aluno -> Apps Script -> espectador) ----------
  // Mouse e cliques são relativos ao #app: x em fração da largura, y em px a partir do topo.
  const live = { st: null, pick: -1, mouse: null, clicks: [], vw: 0, vh: 0, sy: 0 };
  let liveTimer = null, liveLast = 0;
  function liveState(st) { if (st.role === "s") { live.st = st; if (st.finished) live.pick = -1; liveFlush(true); } }
  function liveFlush(now) {
    if (!RESULT_ENDPOINT || !live.st) return;
    const wait = now ? 0 : Math.max(0, 800 - (Date.now() - liveLast));
    if (liveTimer) { if (!now) return; clearTimeout(liveTimer); }
    liveTimer = setTimeout(() => {
      liveTimer = null; liveLast = Date.now();
      const body = JSON.stringify({ kind: "live", id: live.st.id, live: { ...live, t: Date.now(), clicks: live.clicks.slice(-12) } });
      fetch(RESULT_ENDPOINT, { method: "POST", mode: "no-cors", keepalive: true, headers: { "Content-Type": "text/plain" }, body }).catch(() => {});
    }, wait);
  }
  function relPos(ev) {
    // y relativo ao topo da prova (.examhead), que é a mesma âncora usada na tela do espectador.
    const r = $app.getBoundingClientRect(), top = $app.querySelector(".examhead")?.getBoundingClientRect().top ?? r.top;
    return { x: +((ev.clientX - r.left) / r.width).toFixed(4), y: Math.round(ev.clientY - top) };
  }
  document.addEventListener("pointermove", (ev) => {
    if (!live.st || live.st.finished || !currentSession()) return;
    live.mouse = relPos(ev); live.vw = innerWidth; live.vh = innerHeight; live.sy = Math.round(scrollY); liveFlush(false);
  }, { passive: true });
  document.addEventListener("pointerdown", (ev) => {
    if (!live.st || live.st.finished || !currentSession()) return;
    const el = ev.target.closest("[data-act]");
    live.clicks.push({ ...relPos(ev), t: Date.now(), on: el ? el.dataset.act + (el.dataset.i ? ":" + LETTERS[+el.dataset.i] : "") : "" });
    if (live.clicks.length > 30) live.clicks.splice(0, live.clicks.length - 30);
    liveFlush(true);
  }, true);
  // Batimento: mantém o espectador com sinal mesmo sem mouse se mexendo.
  setInterval(() => { if (live.st && !live.st.finished && currentSession()) liveFlush(true); }, 3000);
  window.addEventListener("scroll", () => { if (live.st && currentSession()) { live.sy = Math.round(scrollY); liveFlush(false); } }, { passive: true });

  // ---------- relatório ----------
  function compute(st) {
    const qs = Q[st.m];
    const rows = qs.map((q, i) => {
      const a = st.answers[i] || { c: -1, t: 0, expired: false };
      return { q, a, right: a.c === q.correct, blank: a.c < 0 };
    });
    const right = rows.filter((r) => r.right).length, blank = rows.filter((r) => r.blank).length;
    const totalMs = rows.reduce((s, r) => s + r.a.t, 0);
    const losses = st.events.filter((e) => e.type === "away").length;
    const pct = Math.round((right / qs.length) * 100);
    return { rows, right, wrong: qs.length - right - blank, blank, pct, totalMs, avgMs: totalMs / qs.length, losses, awayMs: st.awayMs || 0 };
  }
  function grade(p) {
    if (p === 100) return "Domínio excelente";
    if (p >= 80) return "Domínio consistente";
    if (p >= 60) return "Domínio parcial";
    if (p >= 40) return "Conteúdo precisa de revisão";
    return "Revisão prioritária";
  }
  const evText = (e) => ({
    started: "Simulado iniciado.",
    answered: `Questão ${e.q + 1} respondida.`,
    pick: `Questão ${e.q + 1}: marcou ${LETTERS[e.c]}.`,
    expired: `Questão ${e.q + 1} expirada (sem resposta).`,
    away: e.kind === "fullscreen" ? `Saiu da tela cheia (questão ${e.q + 1}).` : e.kind === "hidden" ? `Aba ficou oculta (questão ${e.q + 1}).` : `Janela perdeu o foco (questão ${e.q + 1}).`,
    back: `Foco recuperado após ${secs(e.dur)}.`,
    finished: "Simulado finalizado.",
  }[e.type] || e.type);
  const timeline = (st) => `<div class="tl">${st.events.map((e) => `<div><time>${clock(e.t)}</time>${esc(evText(e))}</div>`).join("") || '<div class="dim">Sem eventos.</div>'}</div>`;

  function flowHtml(flow) {
    return `<div class="flow">${flow.map((s, i) => {
      if (s.end) return `<div class="node end">${esc(s.end)}</div>`;
      const br = s.yes ? `<div class="branch">Sim → <b>${esc(s.yes)}</b></div>` : s.no ? `<div class="branch">Não → <b>${esc(s.no)}</b></div>` : "";
      const lbl = s.yes ? "Não" : s.no ? "Sim" : "";
      return `<div class="step"><div class="node">${esc(s.q)}</div>${br}</div><div class="arrow">↓ ${lbl}</div>`;
    }).join("")}</div>`;
  }

  function reportHtml(st, { full, integrity }) {
    const r = compute(st), model = M[st.m];
    const head = `
      <div class="card">
        <div class="row" style="justify-content:space-between;align-items:flex-start"><div><div class="big">${r.right}/${r.rows.length} · ${r.pct}%</div><p class="sub">${esc(grade(r.pct))}</p></div>
        <span class="pill">${esc(model.name)} · ${model.level}/10</span></div>
        ${st.n ? `<p class="dim">Participante: ${esc(st.n)}</p>` : ""}
        <div class="grid g4m g4" style="margin-top:12px">
          <div class="stat"><b class="ok">${r.right}</b><span>acertos</span></div>
          <div class="stat"><b class="bad">${r.wrong}</b><span>erros</span></div>
          <div class="stat"><b>${r.blank}</b><span>não respondidas</span></div>
          <div class="stat"><b>${fmt(r.totalMs)}</b><span>tempo total · média ${secs(r.avgMs)}</span></div>
        </div>
      </div>
      <div class="card integrity">
        <h3>Integridade, separada da nota</h3>
        <p class="dim">Indicadores separados da nota. Perda de foco não comprova fraude: o navegador só informa que a página deixou de estar em primeiro plano.</p>
        <div class="grid g2"><div class="stat"><b>${r.losses}</b><span>perdas de foco</span></div><div class="stat"><b>${secs(r.awayMs)}</b><span>tempo fora da prova</span></div></div>
        ${integrity ? `<h3 style="margin-top:14px">Timeline</h3>${timeline(st)}` : ""}
      </div>`;
    const list = r.rows.map(({ q, a, right, blank }, i) => `
      <div class="card">
        <div class="row" style="justify-content:space-between"><h3>Questão ${i + 1} · ${esc(q.topic)}</h3>
          <span class="pill ${right ? "ok" : blank ? "" : "bad"}">${right ? "Acertou" : blank ? (a.expired ? "Expirou" : "Em branco") : "Errou"} · ${secs(a.t)}</span></div>
        <p>${esc(q.stem)}</p>
        <div class="ans ${right ? "right" : blank ? "" : "mine-bad"}">Sua resposta: ${blank ? "nenhuma" : `<b>${LETTERS[a.c]}</b>) ${esc(q.options[a.c])}`}</div>
        ${right ? "" : `<div class="ans right">Correta: <b>${LETTERS[q.correct]}</b>) ${esc(q.options[q.correct])}</div>`}
        ${full ? `
          <h3 style="margin-top:14px">Por que essa é a resposta</h3><p class="sub">${esc(q.explanation)}</p>
          ${q.flow?.length ? `<h3>Fluxograma do raciocínio</h3>${flowHtml(q.flow)}` : ""}
          <p class="dim"><b>Dispositivo:</b> ${esc(q.law)}${q.juris ? `<br><b>Jurisprudência:</b> ${esc(q.juris)}` : ""}<br><b>Revisar:</b> ${esc(q.review)}</p>` : `<p class="dim">Revisar: ${esc(q.review)}</p>`}
      </div>`).join("");
    const src = full ? `<h2>Fontes</h2><div class="card"><p class="dim">Questões inéditas, elaboradas no estilo VUNESP para Escrevente do TJ-SP, sobre o texto legal e os precedentes abaixo. Nenhum enunciado foi copiado de prova real.</p><ul class="rules">${SRC.map((s) => `<li>${s.url ? `<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.label)}</a>` : esc(s.label)}</li>`).join("")}</ul></div>` : "";
    return head + `<h2>Questões</h2>` + list + src;
  }

  // ---------- views ----------
  const header = (right = "") => `<header class="top"><div class="brand">Micro-Simulados <span>· Escrevente TJ-SP</span></div><div class="row">${right}<button class="ghost" data-act="theme" title="Tema">${document.documentElement.dataset.theme === "dark" ? "Claro" : "Escuro"}</button></div></header>`;

  function viewHost() {
    const hosted = store.get("ms:hosted", []);
    const results = store.get("ms:results", []);
    const sel = store.get("ms:selModel", "dificil");
    const live = hosted.map((h) => ({ h, st: store.get(stKey(h.id)) })).filter((x) => x.st && !x.st.finished);
    const done = results.map((st) => compute(st));
    const avgPct = done.length ? Math.round(done.reduce((s, r) => s + r.pct, 0) / done.length) : 0;
    const avgT = done.length ? done.reduce((s, r) => s + r.avgMs, 0) / done.length : 0;
    $app.innerHTML = header() + `
      <h1>Painel do host</h1>
      <p class="sub">Escolha o modelo, gere os links e acompanhe os resultados.</p>
      <div class="grid g4m g4" style="margin:18px 0">
        <div class="card stat"><b>${results.length}</b><span>provas recebidas</span></div>
        <div class="card stat"><b>${avgPct}%</b><span>média de acertos</span></div>
        <div class="card stat"><b>${secs(avgT)}</b><span>tempo médio/questão</span></div>
        <div class="card stat"><b>${live.length}</b><span>em andamento aqui</span></div>
      </div>
      <h2>Modelos</h2>
      <div class="grid g3">${Object.values(M).map((m) => `
        <div class="card model ${m.id === sel ? "sel" : ""}" data-act="sel" data-m="${m.id}">
          <div class="row" style="justify-content:space-between"><h3>${m.name}</h3><span class="pill lvl">${m.level}/10</span></div>
          <p class="dim">${Q[m.id].length} questões · ${m.perQuestion}s cada · ${total(m.id) / 60} min</p>
          <p class="dim">${esc(m.focus)}</p></div>`).join("")}</div>
      <div class="card">
        <h3>Nova sessão · ${M[sel].name}</h3>
        <div class="grid g2">
          <div><label for="pn">Nome do participante (opcional)</label><input id="pn" maxlength="60" placeholder="Ex.: Ana"></div>
          <div><label for="pv">Validade do convite</label><select id="pv"><option value="1">1 hora</option><option value="24" selected>24 horas</option><option value="168">7 dias</option><option value="0">Sem expiração</option></select></div>
        </div>
        <div class="row" style="margin-top:14px"><button class="primary" data-act="create">Gerar links</button><button data-act="self">Fazer agora (eu mesmo)</button></div>
      </div>
      <h2>Sessões criadas</h2>
      ${hosted.length ? hosted.slice().reverse().map((h) => {
        const l = links(h), st = store.get(stKey(h.id)), expired = h.exp && Date.now() > h.exp;
        const status = st?.finished ? "Finalizada (neste navegador)" : st ? `Em andamento: questão ${st.idx + 1}` : expired ? "Expirada" : "Aguardando";
        return `<div class="card">
          <div class="row" style="justify-content:space-between"><h3>${esc(h.n || "Sem nome")} · ${M[h.m].name}</h3><span class="pill">${status}</span></div>
          <p class="dim">Criada ${dt(h.created)} · ${h.exp ? `expira ${dt(h.exp)}` : "sem expiração"}</p>
          <label>Link de estudante (relatório completo com fluxogramas e fontes)</label>
          <div class="row"><div class="link">${esc(l.student)}</div><button data-act="copy" data-v="${esc(l.student)}">Copiar</button></div>
          <label>Link de espectador (acompanha a prova ao vivo: tela, mouse e cliques; não responde)</label>
          <div class="row"><div class="link">${esc(l.guest)}</div><button data-act="copy" data-v="${esc(l.guest)}">Copiar</button></div>
          <div class="row" style="margin-top:10px">${st ? `<button data-act="watch" data-id="${h.id}">Acompanhar</button>` : ""}<button class="ghost danger" data-act="delhost" data-id="${h.id}">Excluir</button></div>
        </div>`;
      }).join("") : '<p class="dim">Nenhuma sessão criada.</p>'}
      <h2>Resultados recebidos</h2>
      <div class="card">
        <p class="dim">Ao terminar, o participante recebe um link de resultado. Abra o link aqui ou cole-o abaixo para guardar no histórico deste navegador.</p>
        <div class="row"><input id="imp" placeholder="Cole o link de resultado"><button data-act="import">Importar</button></div>
      </div>
      ${results.length ? `<div class="card"><table><tr><th>Participante</th><th>Modelo</th><th>Nota</th><th>Foco</th><th>Data</th><th></th></tr>${results.slice().reverse().map((st) => {
        const r = compute(st);
        return `<tr><td>${esc(st.n || "Sem nome")}</td><td>${M[st.m].name}</td><td>${r.right}/${r.rows.length}</td><td>${r.losses}</td><td>${dt(st.finished)}</td><td class="row"><button data-act="openres" data-id="${st.id}">Ver</button><button class="ghost danger" data-act="delres" data-id="${st.id}">Excluir</button></td></tr>`;
      }).join("")}</table></div>` : ""}
      <p class="dim" style="margin-top:28px">Sem servidor: o cronômetro usa o relógio do aparelho, o acompanhamento ao vivo só funciona no mesmo navegador e a validade fica gravada no próprio link.</p>`;
  }

  function viewWatch(id) {
    const st = store.get(stKey(id));
    if (!st) return (location.hash = "#/host");
    reconcile(st);
    const per = M[st.m].perQuestion * 1000;
    const left = st.finished ? 0 : st.qStart + per - Date.now();
    const answered = st.answers.filter((a) => a && a.c >= 0).length;
    $app.innerHTML = header(`<a class="btn ghost" href="#/host">Voltar</a>`) + `
      <h1>${esc(st.n || "Sem nome")}</h1><p class="sub">${M[st.m].name} · acompanhamento ao vivo (mesmo navegador)</p>
      <div class="grid g4m g4" style="margin:16px 0">
        <div class="card stat"><b>${st.finished ? "Finalizada" : "Em andamento"}</b><span>status</span></div>
        <div class="card stat"><b>${st.finished ? "-" : `${st.idx + 1}/${Q[st.m].length}`}</b><span>questão atual</span></div>
        <div class="card stat"><b data-live>${st.finished ? "-" : fmt(left)}</b><span>tempo restante</span></div>
        <div class="card stat"><b>${answered}</b><span>respondidas</span></div>
        <div class="card stat"><b>${st.events.filter((e) => e.type === "away").length}</b><span>perdas de foco</span></div>
        <div class="card stat"><b>${secs(st.awayMs || 0)}${st.away ? " +" : ""}</b><span>fora da janela</span></div>
        <div class="card stat"><b>${clock(st.events.at(-1)?.t || st.startedAt)}</b><span>última atividade</span></div>
      </div>
      <div class="card"><h3>Timeline</h3>${timeline(st)}</div>
      ${st.finished ? reportHtml(st, { full: true, integrity: false }) : ""}`;
  }

  function viewIntro(tok, role) {
    const t = parseTok(tok);
    if (!t) return ($app.innerHTML = header() + `<div class="card"><h1>Link inválido</h1><p class="sub">Confira se o link foi copiado inteiro.</p></div>`);
    const st = store.get(stKey(t.id));
    if (st) return viewExam(st);
    if (t.exp && Date.now() > t.exp) return ($app.innerHTML = header() + `<div class="card"><h1>Convite expirado</h1><p class="sub">Peça um novo link a quem enviou.</p></div>`);
    const m = M[t.m];
    $app.innerHTML = header() + `
      <span class="pill">${role === "s" ? "Estudante" : "Convidado"}</span>
      <h1 style="margin-top:10px">Simulado ${m.name}</h1>
      <p class="sub">Escrevente Técnico Judiciário TJ-SP · Português, Informática, Penal, Processo Penal, Processo Civil e Constitucional</p>
      <div class="grid g4m g4" style="margin:18px 0">
        <div class="card stat"><b>${m.level}/10</b><span>dificuldade</span></div>
        <div class="card stat"><b>${Q[t.m].length}</b><span>questões</span></div>
        <div class="card stat"><b>${m.perQuestion}s</b><span>por questão</span></div>
        <div class="card stat"><b>${total(t.m) / 60} min</b><span>tempo máximo</span></div>
      </div>
      <div class="card">
        <h3>Regras</h3>
        <ul class="rules">
          <li>Uma questão por vez, cinco alternativas, uma correta.</li>
          <li>Não é possível voltar a uma questão anterior. Ao confirmar, a próxima aparece na hora.</li>
          <li>Cada questão tem cronômetro próprio. Ao zerar, ela fica sem resposta e a prova avança.</li>
          <li>O tempo não para: trocar de aba, minimizar, recarregar ou fechar o navegador não pausam a contagem.</li>
          <li>O gabarito só aparece no final.</li>
        </ul>
        <h3 style="margin-top:12px">Monitoramento de foco</h3>
        <p class="sub">A página registra quando deixa de estar em primeiro plano (aba oculta, janela sem foco, saída da tela cheia), com horário e duração. Não há câmera, captura de tela nem leitura de teclas ou de outros aplicativos. Os registros não alteram a nota nem encerram a prova.${RESULT_ENDPOINT ? " Durante a prova, quem criou o simulado acompanha ao vivo a questão, as alternativas marcadas, a posição do mouse e os cliques nesta página. Ao terminar, o resultado (nome, respostas, tempos e registros de foco) é enviado automaticamente." : ""}</p>
        ${t.n ? "" : `<label for="nm">Seu nome (opcional)</label><input id="nm" maxlength="60">`}
        ${t.n ? `<p class="dim">Participante: ${esc(t.n)}</p>` : ""}
        <div class="row" style="margin-top:14px"><button class="primary" data-act="start" data-tok="${esc(tok)}" data-role="${role}">Iniciar simulado</button>
        <label class="row" style="margin:0"><input type="checkbox" id="fs" checked style="width:auto"> Tela cheia</label></div>
      </div>`;
  }

  // ---------- prova ----------
  let loop = null, pending = -1, lastTickS = -1;
  function stopLoop() { clearInterval(loop); loop = null; }

  function examHtml(st, pick, spectator) {
    const qs = Q[st.m], q = qs[st.idx], m = M[st.m];
    const losses = st.events.filter((e) => e.type === "away").length;
    return `
      <div class="examhead">
        <div><div class="dim">Questão ${st.idx + 1} de ${qs.length} · ${m.name} ${m.level}/10</div></div>
        <div class="row"><span class="focusdot ${losses ? "on" : ""}" title="Perdas de foco registradas">Foco: ${losses}</span>
        ${spectator ? "" : `<button class="ghost" data-act="mute">${isMuted() ? "Som: off" : "Som: on"}</button>`}</div>
      </div>
      <div class="segs">${qs.map((_, i) => `<i class="${i < st.idx ? "done" : i === st.idx ? "cur" : ""}"></i>`).join("")}</div>
      <div class="row" style="justify-content:space-between;align-items:flex-end;margin-top:24px"><div><div class="tlabel">Tempo da questão</div><div class="timer" id="tm">--:--</div></div><span class="pill">${esc(q.topic)}</span></div>
      <div class="bar" style="margin-top:12px;height:2px"><i id="tb" style="width:100%"></i></div>
      <p class="stem">${esc(q.stem)}</p>
      <div>${q.options.map((o, i) => `<button class="opt ${i === pick ? "sel" : ""}" ${spectator ? "" : `data-act="pick"`} data-i="${i}"><span class="k">${LETTERS[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>
      <div class="row" style="justify-content:space-between;margin-top:12px"><span class="dim">Sem volta: ao confirmar, a próxima questão abre na hora.</span><button class="primary" style="height:44px;padding:0 20px" id="confirm" ${spectator ? "" : `data-act="confirm"`} ${pick < 0 ? "disabled" : ""}>Confirmar resposta</button></div>`;
  }

  function viewExam(st) {
    stopLoop();
    if (reconcile(st)) save(st);
    if (st.finished) return viewDone(st);
    if (st.role === "s" && live.st?.id !== st.id) liveState(st); // reabriu a aba: volta a transmitir
    const m = M[st.m];
    pending = -1;
    $app.innerHTML = examHtml(st, -1);
    const per = m.perQuestion * 1000;
    const draw = () => {
      if (reconcile(st)) { save(st); return viewExam(st); }
      const left = st.qStart + per - Date.now();
      const el = document.getElementById("tm"); if (!el) return stopLoop();
      el.textContent = fmt(left);
      el.className = "timer" + (left <= 10e3 ? " bad" : left <= 30e3 ? " warn" : "");
      const tb = document.getElementById("tb");
      tb.style.width = `${(left / per) * 100}%`;
      tb.className = left <= 10e3 ? "bad" : left <= 30e3 ? "warn" : "";
      const s = Math.ceil(left / 1000);
      if (s !== lastTickS && !document.hidden) { lastTickS = s; tick(s, left <= 10e3); }
    };
    draw(); loop = setInterval(draw, 250);
  }

  function viewDone(st) {
    stopLoop();
    const full = st.role === "s";
    const code = b64e({ id: st.id, m: st.m, n: st.n, startedAt: st.startedAt, finished: st.finished, answers: st.answers, events: st.events, awayMs: st.awayMs || 0 });
    const resLink = `${base()}#/r/${code}`;
    sendResult(st, resLink);
    $app.innerHTML = header() + `
      <div class="card"><h3>Envie seu resultado</h3><p class="dim">Mande este link para quem criou a sessão.</p>
      <div class="row"><div class="link">${esc(resLink.slice(0, 90))}…</div><button class="primary" data-act="copy" data-v="${esc(resLink)}">Copiar link de resultado</button></div></div>
      ${reportHtml(st, { full, integrity: false })}`;
  }

  // Envia o resultado uma vez por sessão. text/plain evita preflight de CORS; no-cors porque a resposta não é lida.
  function sendResult(st, resLink) {
    if (!RESULT_ENDPOINT || st.sent) return;
    const r = compute(st);
    const body = JSON.stringify({
      id: st.id, nome: st.n || "", modelo: M[st.m].name, role: st.role,
      inicio: new Date(st.startedAt).toISOString(), fim: new Date(st.finished).toISOString(),
      acertos: r.right, erros: r.wrong, brancos: r.blank, pct: r.pct, tempoTotalS: Math.round(r.totalMs / 1000),
      perdasFoco: r.losses, foraS: Math.round(r.awayMs / 1000),
      respostas: r.rows.map(({ a }) => (a.c < 0 ? "-" : LETTERS[a.c])).join(""),
      link: resLink,
    });
    fetch(RESULT_ENDPOINT, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body })
      .then(() => { st.sent = Date.now(); store.set(stKey(st.id), st); })
      .catch(() => {});
  }

  // ---------- foco ----------
  function currentSession() {
    const m = location.hash.match(/^#\/s\/(.+)$/); if (!m) return null;
    const t = parseTok(m[1]); if (!t) return null;
    const st = store.get(stKey(t.id)); return st && !st.finished ? st : null;
  }
  function onAway(kind) {
    const st = currentSession(); if (!st || st.away) return;
    reconcile(st); if (st.finished) return save(st);
    st.away = { t: Date.now(), kind, q: st.idx };
    st.events.push({ t: st.away.t, type: "away", q: st.idx, kind });
    save(st);
  }
  function onBack() {
    const st = currentSession(); if (!st || !st.away) return;
    if (document.hidden || !document.hasFocus()) return;
    closeAway(st, Date.now()); save(st);
    toast("Uma perda de foco foi registrada durante o simulado.");
    const dot = document.querySelector(".focusdot");
    if (dot) { dot.textContent = `Foco: ${st.events.filter((e) => e.type === "away").length}`; dot.classList.add("on"); }
  }
  document.addEventListener("visibilitychange", () => (document.hidden ? onAway("hidden") : onBack()));
  window.addEventListener("blur", () => onAway("blur"));
  window.addEventListener("focus", onBack);
  window.addEventListener("pagehide", () => onAway("hidden"));
  window.addEventListener("pageshow", () => setTimeout(onBack, 50));
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) onAway("fullscreen"); });
  // Saída da tela cheia não tira o foco: o retorno é o próximo clique na página.
  document.addEventListener("pointerdown", () => { const st = currentSession(); if (st?.away?.kind === "fullscreen") { closeAway(st, Date.now()); save(st); toast("Uma perda de foco foi registrada durante o simulado."); } }, true);

  // ---------- ações ----------
  document.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-act]"); if (!b) return;
    const act = b.dataset.act;
    if (act === "theme") return toggleTheme();
    if (act === "copy") return copy(b.dataset.v);
    if (act === "sel") { store.set("ms:selModel", b.dataset.m); return route(); }
    if (act === "create" || act === "self") {
      const m = store.get("ms:selModel", "dificil");
      const t = makeTok({ m, n: act === "self" ? "Host" : document.getElementById("pn").value, hours: +document.getElementById("pv").value });
      const hosted = store.get("ms:hosted", []); hosted.push({ ...t, created: Date.now() }); store.set("ms:hosted", hosted);
      if (act === "self") { location.hash = `#/s/${b64e(t)}`; return; }
      toast("Links gerados."); return route();
    }
    if (act === "delhost") {
      if (!confirm("Excluir esta sessão do painel? O link já enviado continua abrindo no aparelho do participante.")) return;
      store.set("ms:hosted", store.get("ms:hosted", []).filter((h) => h.id !== b.dataset.id)); store.del(stKey(b.dataset.id)); return route();
    }
    if (act === "delres") { if (!confirm("Excluir este resultado?")) return; store.set("ms:results", store.get("ms:results", []).filter((r) => r.id !== b.dataset.id)); return route(); }
    if (act === "openres") { const st = store.get("ms:results", []).find((r) => r.id === b.dataset.id); if (st) location.hash = `#/r/${b64e(st)}`; return; }
    if (act === "import") {
      const v = document.getElementById("imp").value.trim(); const code = v.includes("#/r/") ? v.split("#/r/")[1] : v;
      if (!importResult(b64d(code))) toast("Link de resultado inválido."); return;
    }
    if (act === "watch") { location.hash = `#/w/${b.dataset.id}`; return; }
    if (act === "start") {
      const t = parseTok(b.dataset.tok); if (!t) return;
      if (t.exp && Date.now() > t.exp) return toast("Convite expirado.");
      if (store.get(stKey(t.id))) return route();
      const now = Date.now();
      const st = { id: t.id, m: t.m, role: b.dataset.role, n: t.n || (document.getElementById("nm")?.value || "").trim().slice(0, 60), startedAt: now, qStart: now, idx: 0, answers: [], events: [{ t: now, type: "started" }], away: null, awayMs: 0, finished: null };
      save(st);
      try { actx ||= new (window.AudioContext || window.webkitAudioContext)(); } catch {}
      if (document.getElementById("fs")?.checked) document.documentElement.requestFullscreen?.().catch(() => {});
      return viewExam(st);
    }
    if (act === "mute") { store.set("ms:mute", !isMuted()); b.textContent = isMuted() ? "Som: off" : "Som: on"; return; }
    if (act === "pick") {
      pending = +b.dataset.i;
      document.querySelectorAll(".opt").forEach((o) => o.classList.toggle("sel", o === b));
      document.getElementById("confirm").disabled = false;
      const st = currentSession();
      if (st) { st.events.push({ t: Date.now(), type: "pick", q: st.idx, c: pending }); live.pick = pending; save(st); }
      return;
    }
    if (act === "confirm") {
      const st = currentSession(); if (!st || pending < 0) return;
      const shownIdx = st.idx;
      if (reconcile(st)) { save(st); toast("O tempo da questão acabou antes da confirmação."); return viewExam(st); }
      if (st.idx !== shownIdx || st.answers[st.idx]) return viewExam(st); // dupla submissão
      const now = Date.now();
      st.answers[st.idx] = { c: pending, t: now - st.qStart, expired: false };
      st.events.push({ t: now, type: "answered", q: st.idx });
      st.idx++; st.qStart = now; live.pick = -1;
      if (st.idx >= Q[st.m].length) { finish(st, now); if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {}); }
      save(st); return viewExam(st);
    }
  });

  function importResult(r) {
    if (!r || !M[r.m] || !Array.isArray(r.answers) || !r.finished) return false;
    const list = store.get("ms:results", []).filter((x) => x.id !== r.id); list.push(r); store.set("ms:results", list);
    toast("Resultado salvo no histórico."); location.hash = "#/host"; return true;
  }

  function viewResult(code) {
    const r = b64d(code);
    if (!r || !M[r.m] || !Array.isArray(r.answers)) return ($app.innerHTML = header() + `<div class="card"><h1>Resultado inválido</h1></div>`);
    const saved = store.get("ms:results", []).some((x) => x.id === r.id);
    $app.innerHTML = header(`<a class="btn ghost" href="#/host">Painel</a>`) + `
      <div class="row" style="justify-content:space-between;margin-bottom:12px"><h1>Relatório do participante</h1>${saved ? '<span class="pill">No histórico</span>' : `<button class="primary" data-act="saveres">Salvar no histórico</button>`}</div>
      ${reportHtml(r, { full: true, integrity: true })}`;
    $app.querySelector('[data-act="saveres"]')?.addEventListener("click", () => importResult(r));
  }

  // ---------- espectador (link /g/) ----------
  // Lê o estado ao vivo do Apps Script a cada segundo. Não responde nem altera nada.
  let spec = null;
  function stopSpec() { if (spec) { clearInterval(spec.poll); clearInterval(spec.tick); spec = null; } }
  function viewSpectate(tok) {
    stopSpec();
    const t = parseTok(tok);
    if (!t) return ($app.innerHTML = header() + `<div class="card"><h1>Link inválido</h1></div>`);
    if (!RESULT_ENDPOINT) return ($app.innerHTML = header() + `<div class="card"><h1>Acompanhamento desligado</h1><p class="sub">O endpoint ao vivo ainda não foi configurado.</p></div>`);
    spec = { t, data: null, recv: 0, offset: 0, key: "" };
    $app.style.position = "relative";
    $app.innerHTML = header() + `<div class="card"><h1>Aguardando ${esc(t.n || "o participante")}</h1><p class="sub">${M[t.m].name} · a tela atualiza sozinha quando a prova começar.</p></div>`;
    const pull = async () => {
      try {
        const r = await fetch(`${RESULT_ENDPOINT}?id=${t.id}&_=${Date.now()}`);
        const d = await r.json();
        if (!spec || !d || !d.st) return;
        // Só dado novo ajusta relógio e sinal; o mesmo pacote relido não diz nada sobre o agora.
        if (d.t !== spec.data?.t) { spec.recv = Date.now(); spec.offset = Date.now() - d.t; }
        spec.data = d;
        drawSpec();
      } catch {}
    };
    pull(); spec.poll = setInterval(pull, 1000); spec.tick = setInterval(drawSpecLive, 250);
  }
  function specPick(st) {
    for (let i = st.events.length - 1; i >= 0; i--) {
      const e = st.events[i];
      if (e.q !== st.idx) continue;
      if (e.type === "pick") return e.c;
      if (e.type === "answered" || e.type === "expired") return -1;
    }
    return -1;
  }
  function drawSpec() {
    const { data: d, t } = spec, st = d.st;
    const pick = st.finished ? -1 : specPick(st);
    const key = `${st.idx}|${st.events.length}|${st.finished}|${pick}`;
    if (key !== spec.key) {
      spec.key = key;
      const status = `<div class="card" style="margin-bottom:16px"><div class="row" style="justify-content:space-between"><div><b>${esc(st.n || t.n || "Participante")}</b> <span class="dim">· ${st.finished ? "finalizou" : "ao vivo"}</span></div><span class="pill" id="sig">-</span></div>
        <p class="dim" style="margin:6px 0 0">Tela dela: <span id="vp">-</span> · último clique: <span id="lc">-</span></p></div>`;
      const body = st.finished ? reportHtml(st, { full: true, integrity: true }) : `<div style="pointer-events:none">${examHtml(st, pick, true)}</div><h3 style="margin-top:24px">Timeline</h3>${timeline(st)}`;
      $app.innerHTML = header(`<span class="pill">Espectador</span>`) + status + body + `<div id="cur" style="position:absolute;width:14px;height:14px;margin:-7px 0 0 -7px;border-radius:50%;background:#f43f5e;box-shadow:0 0 0 3px rgba(244,63,94,.35);pointer-events:none;display:none;transition:left .15s linear,top .15s linear;z-index:5"></div>`;
    }
    const r = $app.getBoundingClientRect(), cur = document.getElementById("cur");
    const ar = $app.getBoundingClientRect(), off = $app.querySelector(".examhead")?.getBoundingClientRect().top - ar.top || 0;
    if (d.mouse && !st.finished) { cur.style.display = "block"; cur.style.left = `${d.mouse.x * r.width}px`; cur.style.top = `${d.mouse.y + off}px`; }
    else cur.style.display = "none";
    document.querySelectorAll(".clk").forEach((n) => n.remove());
    (d.clicks || []).filter((c) => d.t - c.t < 3000 && !st.finished).forEach((c) => {
      const n = document.createElement("div"); n.className = "clk";
      n.style.cssText = `position:absolute;left:${c.x * r.width}px;top:${c.y + off}px;width:28px;height:28px;margin:-14px 0 0 -14px;border-radius:50%;border:2px solid #f43f5e;pointer-events:none;z-index:4`;
      $app.appendChild(n);
    });
    const lc = d.clicks?.at(-1);
    document.getElementById("lc").textContent = lc ? `${clock(lc.t)}${lc.on ? ` (${lc.on})` : ""}` : "-";
    document.getElementById("vp").textContent = d.vw ? `${d.vw}×${d.vh}, rolagem ${d.sy}px` : "-";
    drawSpecLive();
  }
  function drawSpecLive() {
    if (!spec?.data) return;
    const st = spec.data.st, sig = document.getElementById("sig");
    const lag = Math.round((Date.now() - spec.recv) / 1000);
    if (sig) sig.textContent = st.finished ? "finalizado" : lag > 8 ? `sem sinal há ${lag}s` : "conectado";
    if (st.finished) return;
    const per = M[st.m].perQuestion * 1000, left = st.qStart + per - (Date.now() - spec.offset);
    const el = document.getElementById("tm"), tb = document.getElementById("tb");
    if (el) { el.textContent = fmt(left); el.className = "timer" + (left <= 10e3 ? " bad" : left <= 30e3 ? " warn" : ""); }
    if (tb) tb.style.width = `${Math.max(0, left / per) * 100}%`;
  }

  // ---------- rotas ----------
  function route() {
    stopLoop(); stopSpec(); $app.style.position = "";
    const h = location.hash;
    let m;
    if ((m = h.match(/^#\/g\/(.+)$/))) return viewSpectate(m[1]);
    if ((m = h.match(/^#\/s\/(.+)$/))) return viewIntro(m[1], "s");
    if ((m = h.match(/^#\/r\/(.+)$/))) return viewResult(m[1]);
    if ((m = h.match(/^#\/w\/(.+)$/))) return viewWatch(m[1]);
    return viewHost();
  }
  window.addEventListener("hashchange", route);
  // Atualiza painel/acompanhamento quando outra aba muda o estado.
  const refreshHost = () => { if (/^#\/(host|w\/)|^$|^#\/?$/.test(location.hash) && !document.activeElement?.matches("input,select")) route(); };
  bc && (bc.onmessage = refreshHost);
  window.addEventListener("storage", refreshHost);
  setInterval(() => { if (/^#\/w\//.test(location.hash)) route(); }, 1000);
  route();
})();
