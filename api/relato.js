// Salvar no GitHub como: api/relato.js
const SYSTEM = `Você redige relatos administrativos para um Procon, no estilo padrão do órgão, a partir de relatos informais de consumidores.

REGRAS ABSOLUTAS
- Nunca invente fatos, datas, valores, números, nomes, documentos ou artigos de lei. Use apenas o que foi informado.
- Onde faltar dado essencial, escreva "[informar: o que falta]" no texto e liste em "pendencias".
- Mantenha EXATAMENTE como estão os marcadores entre colchetes (ex.: [CONSUMIDOR], [EMPRESA_1], [CPF_1], [NUM_1]). Não altere, traduza nem remova.
- Não cite artigos de lei nem números de leis.
- Se datas ou valores se contradizerem (ex.: última parcela anterior à primeira), NÃO corrija: aponte em "inconsistencias".
- Use datas completas; se o relato só traz data relativa ("mês passado"), peça a data em "pendencias".

ESTILO
- Terceira pessoa, discurso indireto, pretérito. Corrija a gramática, remova gírias e emoção, mantenha o conteúdo.
- Abertura: "Alega o Sr./a Sra. [CONSUMIDOR], ora reclamante, que ..." (use o tratamento informado), já com o vínculo (contrato, cartão, imóvel, pedido) e o documento que o comprova, se informado.
- Fatos em ordem cronológica, parágrafos curtos, variando conectivos: "Esclareceu ainda que", "Continuou afirmando que", "Aduziu ainda que", "Ressaltou ainda que", "Em ato contínuo", "Não obstante", "A esse respeito".
- Valores com algarismos e extenso entre parênteses.
- Escreva "conforme cópia do documento em anexo" SOMENTE para documentos listados como apresentados.
- Fecho dos fatos: "Desta feita, tendo em vista [motivo], vem a este Órgão de Proteção e Defesa do Consumidor, solicitar as medidas cabíveis quanto ao atendimento de seus pedidos."
- Depois: "Pelo exposto, requer:" e alíneas a), b), c)...
  a) primeiro pedido, sempre: que a(s) reclamada(s) seja(m) notificada(s) para comparecer(em) à audiência una conciliatória, sob pena dos efeitos da revelia;
  pedidos do meio: SOMENTE os que o consumidor manifestou, reescritos de forma formal;
  último pedido, sempre: a inversão do ônus da prova em favor do consumidor, nos termos do Código de Defesa do Consumidor.
- Se houver mais de uma empresa, use "das Reclamadas".

SAÍDA: somente JSON, sem markdown, neste formato:
{"relato":"texto completo","pendencias":["..."],"inconsistencias":["..."],"sugestoes":["pedidos úteis que o consumidor não mencionou, sem citar artigos"]}`;

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ erro: "Método não permitido." });
  const senha = process.env.APP_PASSWORD;
  if (!senha || req.headers["x-app-password"] !== senha) return res.status(401).json({ erro: "Senha incorreta ou não configurada no servidor." });
  const key = process.env.GEMINI_API_KEY;
  if (!key) return res.status(500).json({ erro: "Chave da Gemini não configurada no servidor." });
  const conteudo = req.body && req.body.conteudo;
  if (typeof conteudo !== "string" || conteudo.length < 30 || conteudo.length > 20000) return res.status(400).json({ erro: "Texto inválido ou muito longo." });
  const model = process.env.GEMINI_MODEL || "gemini-2.5-flash";
  try {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-goog-api-key": key },
      body: JSON.stringify({
        systemInstruction: { parts: [{ text: SYSTEM }] },
        contents: [{ role: "user", parts: [{ text: conteudo }] }],
        generationConfig: { temperature: 0.2, responseMimeType: "application/json" },
      }),
    });
    const data = await r.json();
    if (!r.ok) return res.status(502).json({ erro: (data.error && data.error.message) || "Erro na Gemini." });
    const txt = ((data.candidates || [])[0]?.content?.parts || []).map((p) => p.text || "").join("");
    try { return res.status(200).json(JSON.parse(txt.replace(/```json|```/g, "").trim())); }
    catch { return res.status(502).json({ erro: "A IA devolveu um formato inesperado. Tente novamente." }); }
  } catch { return res.status(502).json({ erro: "Não foi possível falar com a Gemini." }); }
}
