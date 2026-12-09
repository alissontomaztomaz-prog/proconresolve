import { useState } from "react";
import Home from "./Home";
import Soon from "./Soon";
import Relato from "./Relato";

export type PageId = "inicio"|"duvidas"|"relato"|"reclamacoes"|"documentos"|"legislacao"|"config";
const NAV: { id: PageId; label: string; etapa?: number; desc?: string }[] = [
  { id: "inicio", label: "Início" },
  { id: "duvidas", label: "Dúvidas", etapa: 3, desc: "Explicação simples para repassar ao consumidor e triagem de competência (Procon ou outro órgão)." },
  { id: "relato", label: "Relato padrão", etapa: 2, desc: "Converte o relato digitado no estilo padrão do Procon, com anonimização antes de usar a IA." },
  { id: "reclamacoes", label: "Reclamações", etapa: 4, desc: "Cadastro, busca, edição e acompanhamento de status." },
  { id: "documentos", label: "Documentos", etapa: 5, desc: "Modelos com campos preenchíveis, como a notificação à empresa." },
  { id: "legislacao", label: "Legislação", etapa: 5, desc: "Consulta ao CDC e ao Decreto 2.181/1997 a partir de texto oficial validado." },
  { id: "config", label: "Configurações", etapa: 4, desc: "Backup, restauração e exclusão permanente de dados." },
];

export default function App() {
  const [page, setPage] = useState<PageId>("inicio");
  const current = NAV.find((n) => n.id === page)!;
  return (
    <div className="flex min-h-screen">
      <aside className="w-60 shrink-0 bg-navy text-white flex flex-col">
        <div className="px-5 py-6 border-b border-white/10">
          <div className="text-xl font-semibold tracking-tight">Resolve AI</div>
          <div className="text-xs text-white/60 mt-1">Procon Cabedelo</div>
        </div>
        <nav className="flex-1 py-3" aria-label="Principal">
          {NAV.map((n) => (
            <button key={n.id} onClick={() => setPage(n.id)} aria-current={page === n.id ? "page" : undefined}
              className={"w-full text-left px-5 py-2.5 text-sm border-l-4 transition-colors " +
                (page === n.id ? "border-cyan bg-navy-2 font-medium" : "border-transparent text-white/75 hover:bg-navy-2/60")}>
              {n.label}
            </button>
          ))}
        </nav>
        <div className="px-5 py-4 text-xs text-white/50 border-t border-white/10">Ferramenta de apoio. A decisão final é do servidor.</div>
      </aside>
      <main className="flex-1 p-8 max-w-5xl">
        {page === "inicio" ? <Home go={setPage} /> : page === "relato" ? <Relato /> : <Soon title={current.label} etapa={current.etapa!} desc={current.desc!} />}
      </main>
    </div>
  );
}
