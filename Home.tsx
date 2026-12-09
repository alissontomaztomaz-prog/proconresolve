import { useLiveQuery } from "dexie-react-hooks";
import { db } from "./db";
import { EM_ANDAMENTO, FINALIZADAS } from "./types";
import type { PageId } from "./App";

export default function Home({ go }: { go: (p: PageId) => void }) {
  const all = useLiveQuery(() => db.complaints.toArray(), []);
  const total = all?.length ?? 0;
  const andamento = all?.filter((c) => EM_ANDAMENTO.includes(c.status)).length ?? 0;
  const finalizadas = all?.filter((c) => FINALIZADAS.includes(c.status)).length ?? 0;
  const stats = [["Reclamações registradas", total], ["Em andamento", andamento], ["Finalizadas", finalizadas]] as const;
  return (
    <section>
      <h1 className="text-2xl font-semibold text-navy">Início</h1>
      <p className="mt-1 text-sm text-slate-600">Números calculados a partir das reclamações cadastradas neste computador.</p>
      <div className="mt-6 grid grid-cols-3 gap-4">
        {stats.map(([label, n]) => (
          <div key={label} className="bg-white border border-line rounded-md p-5">
            <div className="text-3xl font-semibold text-navy">{all ? n : "–"}</div>
            <div className="mt-1 text-sm text-slate-600">{label}</div>
          </div>
        ))}
      </div>
      <h2 className="mt-10 text-sm font-semibold text-navy">Ferramentas principais</h2>
      <div className="mt-3 grid grid-cols-2 gap-4">
        {([["duvidas","Dúvidas","Explique de forma simples e veja se o caso é do Procon."],["relato","Relato padrão","Transforme o relato digitado no texto do Procon."]] as const).map(([id, t, d]) => (
          <button key={id} onClick={() => go(id)} className="text-left bg-white border border-line hover:border-blue rounded-md p-5">
            <div className="font-medium text-navy">{t}</div>
            <div className="mt-1 text-sm text-slate-600">{d}</div>
          </button>
        ))}
      </div>
    </section>
  );
}
