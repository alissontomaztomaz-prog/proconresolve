import { useState } from "react";
import { anonymize, restore, resumo, type Anon } from "./anon";

type Res = { relato: string; pendencias?: string[]; inconsistencias?: string[]; sugestoes?: string[] };
const lines = (s: string) => s.split("\n").map((x) => x.trim()).filter(Boolean);
const inp = "w-full border border-line rounded-md px-3 py-2 text-sm bg-white";
const lab = "block text-sm font-medium text-navy mb-1";
const btn = "rounded-md px-4 py-2 text-sm font-medium text-white bg-blue hover:bg-navy-2 disabled:opacity-50";

export default function Relato() {
  const [trat, setTrat] = useState("Sr.");
  const [nome, setNome] = useState("");
  const [empresas, setEmpresas] = useState("");
  const [outros, setOutros] = useState("");
  const [bruto, setBruto] = useState("");
  const [pedidos, setPedidos] = useState("");
  const [docs, setDocs] = useState("");
  const [senha, setSenha] = useState(sessionStorage.getItem("senha") ?? "");
  const [prev, setPrev] = useState<Anon | null>(null);
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState("");
  const [res, setRes] = useState<Res | null>(null);
  const [texto, setTexto] = useState("");
  const [copiado, setCopiado] = useState(false);

  function preparar() {
    setErro(""); setRes(null);
    if (!nome.trim() || !bruto.trim()) { setErro("Preencha o nome do consumidor e o relato."); return; }
    const conteudo = [
      `TRATAMENTO: ${trat}`, `CONSUMIDOR: ${nome}`,
      `EMPRESAS RECLAMADAS: ${lines(empresas).join("; ") || "(não informada)"}`,
      `DOCUMENTOS APRESENTADOS: ${lines(docs).join("; ") || "(nenhum informado)"}`,
      `PEDIDOS DO CONSUMIDOR: ${pedidos.trim() || "(não informados)"}`,
      "RELATO BRUTO:", bruto,
    ].join("\n");
    setPrev(anonymize(conteudo, { consumidor: nome, empresas: lines(empresas), outros: lines(outros) }));
  }

  async function enviar() {
    if (!prev) return;
    setBusy(true); setErro("");
    sessionStorage.setItem("senha", senha);
    try {
      const r = await fetch("/api/relato", { method: "POST", headers: { "Content-Type": "application/json", "x-app-password": senha }, body: JSON.stringify({ conteudo: prev.text }) });
      const j = await r.json();
      if (!r.ok) throw new Error(j.erro || "Falha ao gerar o relato.");
      setRes(j); setTexto(restore(j.relato, prev.map));
    } catch (e) { setErro(e instanceof Error ? e.message : "Erro inesperado."); }
    finally { setBusy(false); }
  }

  const lista = (t: string, itens?: string[]) => itens && itens.length > 0 && prev && (
    <div className="mt-4"><div className="text-sm font-semibold text-navy">{t}</div>
      <ul className="mt-1 list-disc pl-5 text-sm text-slate-700 space-y-1">{itens.map((i, k) => <li key={k}>{restore(i, prev.map)}</li>)}</ul></div>
  );

  return (
    <section>
      <h1 className="text-2xl font-semibold text-navy">Relato padrão</h1>
      <p className="mt-1 text-sm text-slate-600">Digite o relato como o consumidor contou. Os dados pessoais são ocultados antes de qualquer envio à IA.</p>
      <div className="mt-6 grid grid-cols-2 gap-4 bg-white border border-line rounded-md p-5">
        <div className="col-span-2 grid grid-cols-[110px_1fr] gap-4">
          <div><label className={lab}>Tratamento</label><select className={inp} value={trat} onChange={(e) => setTrat(e.target.value)}><option>Sr.</option><option>Sra.</option></select></div>
          <div><label className={lab}>Nome do consumidor</label><input className={inp} value={nome} onChange={(e) => setNome(e.target.value)} /></div>
        </div>
        <div><label className={lab}>Empresa(s) reclamada(s), uma por linha</label><textarea className={inp} rows={3} value={empresas} onChange={(e) => setEmpresas(e.target.value)} /></div>
        <div><label className={lab}>Outros nomes a ocultar (vizinho, atendente…), um por linha</label><textarea className={inp} rows={3} value={outros} onChange={(e) => setOutros(e.target.value)} /></div>
        <div className="col-span-2"><label className={lab}>Relato do consumidor (pode ser informal)</label><textarea className={inp} rows={9} value={bruto} onChange={(e) => setBruto(e.target.value)} /></div>
        <div><label className={lab}>O que o consumidor deseja (opcional)</label><textarea className={inp} rows={3} value={pedidos} onChange={(e) => setPedidos(e.target.value)} /></div>
        <div><label className={lab}>Documentos apresentados, um por linha (opcional)</label><textarea className={inp} rows={3} value={docs} onChange={(e) => setDocs(e.target.value)} /></div>
        <div className="col-span-2 flex items-center gap-4">
          <button className={btn} onClick={preparar}>Preparar envio</button>
          {erro && <span className="text-sm text-red-700">{erro}</span>}
        </div>
      </div>

      {prev && (
        <div className="mt-6 bg-white border border-line rounded-md p-5">
          <div className="text-sm font-semibold text-navy">Confira o que será enviado à IA</div>
          <p className="mt-1 text-xs text-slate-600">Ocultado automaticamente: {resumo(prev.map).join(", ") || "nada"}. Nomes de terceiros e endereços escritos no relato não são detectados sozinhos: se aparecerem abaixo, volte e inclua em "Outros nomes a ocultar".</p>
          <pre className="mt-3 max-h-64 overflow-auto bg-mist border border-line rounded-md p-3 text-xs whitespace-pre-wrap">{prev.text}</pre>
          <div className="mt-3 flex items-end gap-4">
            <div><label className={lab}>Senha de acesso</label><input type="password" className={inp} value={senha} onChange={(e) => setSenha(e.target.value)} /></div>
            <button className={btn} disabled={busy || !senha} onClick={enviar}>{busy ? "Gerando…" : "Confirmar e gerar relato"}</button>
          </div>
        </div>
      )}

      {res && (
        <div className="mt-6 bg-white border border-line rounded-md p-5">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-navy">Relato gerado (editável)</div>
            <button className={btn} onClick={() => { navigator.clipboard.writeText(texto); setCopiado(true); setTimeout(() => setCopiado(false), 2000); }}>{copiado ? "Copiado" : "Copiar texto"}</button>
          </div>
          <textarea className={inp + " mt-3 font-serif"} rows={22} value={texto} onChange={(e) => setTexto(e.target.value)} />
          {lista("Informações que faltam", res.pendencias)}
          {lista("Possíveis inconsistências no relato", res.inconsistencias)}
          {lista("Pedidos sugeridos pela IA (confirmar com o consumidor)", res.sugestoes)}
          <p className="mt-4 text-xs text-slate-500">Texto gerado por IA: revise antes de usar. A decisão final é do servidor.</p>
        </div>
      )}
    </section>
  );
}
