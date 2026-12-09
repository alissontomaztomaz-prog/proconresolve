export default function Soon({ title, etapa, desc }: { title: string; etapa: number; desc: string }) {
  return (
    <section>
      <h1 className="text-2xl font-semibold text-navy">{title}</h1>
      <div className="mt-6 bg-white border border-line rounded-md p-6 max-w-xl">
        <p className="text-sm text-slate-700">{desc}</p>
        <p className="mt-4 text-sm font-medium text-blue">Será construído na etapa {etapa}.</p>
      </div>
    </section>
  );
}
