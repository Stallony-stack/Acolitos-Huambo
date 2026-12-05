// Api.gs — permite que a app alojada no GitHub fale com este projecto.
// Ficheiro NOVO: crie um script chamado "Api" e cole isto. Não mexe no resto.
function doPost(e) {
  let out;
  try {
    const b = JSON.parse(e.postData.contents), a = b.a || [];
    let r;
    if (b.op === "entrar") r = entrar(a[0], a[1]);
    else if (b.op === "pedir") r = pedir(a[0]);
    else if (b.op === "paroquias") r = paroquias();
    else if (b.op === "assinatura") {
      if (!CacheService.getScriptCache().get(b.t)) throw new Error("Sessão expirada. Entre novamente.");
      r = include("Assinatura").replace(/\s/g, "");
    } else r = api(b.t, b.fn, b.a);
    out = {ok: true, r: r};
  } catch (err) {
    out = {ok: false, e: String(err && err.message || err)};
  }
  return ContentService.createTextOutput(JSON.stringify(out)).setMimeType(ContentService.MimeType.JSON);
}
