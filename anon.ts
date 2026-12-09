export interface Anon { text: string; map: Record<string, string> }
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
const STOP = new Set(["da", "de", "do", "das", "dos", "e"]);

export function anonymize(raw: string, o: { consumidor: string; empresas: string[]; outros: string[] }): Anon {
  const map: Record<string, string> = {};
  let text = raw;
  const byName = (nome: string, tag: string) => {
    const n = nome.trim();
    if (!n) return;
    map[tag] = n;
    text = text.replace(new RegExp(esc(n), "gi"), tag);
  };
  const cons = o.consumidor.trim();
  byName(cons, "[CONSUMIDOR]");
  cons.split(/\s+/).filter((t) => t.length >= 4 && !STOP.has(t.toLowerCase()))
    .forEach((t) => { text = text.replace(new RegExp(`\\b${esc(t)}\\b`, "gi"), "[CONSUMIDOR]"); });
  o.empresas.forEach((e, i) => byName(e, `[EMPRESA_${i + 1}]`));
  o.outros.forEach((e, i) => byName(e, `[NOME_${i + 1}]`));
  const counters: Record<string, number> = {};
  const sub = (re: RegExp, kind: string) => {
    const seen: Record<string, string> = {};
    text = text.replace(re, (m) => {
      if (!seen[m]) { counters[kind] = (counters[kind] ?? 0) + 1; seen[m] = `[${kind}_${counters[kind]}]`; map[seen[m]] = m; }
      return seen[m];
    });
  };
  sub(/\b\d{2}\.?\d{3}\.?\d{3}\/?\d{4}-?\d{2}\b/g, "CNPJ");
  sub(/\b\d{3}\.?\d{3}\.?\d{3}-?\d{2}\b/g, "CPF");
  sub(/[\w.+-]+@[\w-]+(\.[\w-]+)+/g, "EMAIL");
  sub(/\b(?:\d{4}[ -]){3}\d{4}\b/g, "CARTAO");
  sub(/(?:\(\d{2}\)\s?|\b\d{2}\s)9?\d{4}-?\d{4}\b|\b9?\d{4}-\d{4}\b/g, "TELEFONE");
  sub(/\b\d{9,}\b/g, "NUM");
  return { text, map };
}

export function restore(s: string, map: Record<string, string>): string {
  return Object.keys(map).sort((a, b) => b.length - a.length).reduce((acc, k) => {
    const v = k === "[CONSUMIDOR]" ? map[k].toUpperCase() : map[k];
    return acc.split(k).join(v);
  }, s);
}

export function resumo(map: Record<string, string>): string[] {
  const c: Record<string, number> = {};
  Object.keys(map).forEach((k) => { const t = k.slice(1).split("_")[0].replace("]", ""); c[t] = (c[t] ?? 0) + 1; });
  return Object.entries(c).map(([t, n]) => `${n} × ${t}`);
}
