"use client"

export type LessonCard = {
  title: string
  what: string
  why: string
  how?: string
  interpretation?: string
  mistakes?: string
  when?: string
  example?: string
  action: string
  level: string
}

const defaultLessons: LessonCard[] = [
  {
    title: "Runway",
    what: "Meses que o caixa aguenta se o burn continuar igual.",
    why: "Mostra quanto tempo você tem para reverter o ciclo antes de cortar custos.",
    how: "Caixa disponível ÷ (Despesas - Receitas).",
    interpretation: "Runway > 6 meses = conforto; < 3 exige corte.",
    mistakes: "Ignorar despesas recorrentes ou receitas atrasadas.",
    when: "Revisar sempre que contratar ou liberar novo gasto.",
    example: "Caixa de R$ 120k com burn de R$ 20k => 6 meses.",
    action: "Planeje ajustes ou reheja despesas.",
    level: "Básico",
  },
  {
    title: "Margem de Contribuição",
    what: "Quanto sobra de cada venda para cobrir custos fixos.",
    why: "Define quanto você pode pagar em despesas com segurança.",
    how: " (Receitas - Custos variáveis) ÷ Receitas.",
    interpretation: "Margem negativa significa vendas deficitárias.",
    mistakes: "Misturar custos fixos com variáveis.",
    when: "Monitorar após promoções ou novos preços.",
    example: "Venda de R$ 10k com R$ 4k de variáveis => 60%.",
    action: "Reajuste preço ou reduza custos variáveis.",
    level: "Intermediário",
  },
  {
    title: "Inadimplência",
    what: "Contas a receber vencidas.",
    why: "Afeta o caixa e fere o planejamento mensal.",
    how: "Total vencido ÷ total projetado.",
    interpretation: "Aumenta pressão sobre liquidez.",
    mistakes: "Deixar de entrar em contato com clientes atrasados.",
    when: "Avisar, renegociar ou provisionar perda.",
    example: "10% dos recebíveis vencidos => ações imediatas.",
    action: "Acione cobrança e registre acordos.",
    level: "Básico",
  },
]

export default function EducationPanel({
  lessons = defaultLessons,
}: {
  lessons?: LessonCard[]
}) {
  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Aprenda aqui</p>
          <h3 className="text-xl font-bold text-neutral-900">Trilha CFO</h3>
        </div>
        <span className="rounded-full border border-primary-200 bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700">
          Nível: Básico → Intermediário
        </span>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        {lessons.map((lesson) => (
          <div key={lesson.title} className="rounded-2xl border border-neutral-200 bg-white p-5 shadow-sm">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold text-neutral-500">{lesson.level}</p>
              <span className="text-[0.65rem] font-semibold uppercase tracking-widest text-neutral-400">Micro-aula</span>
            </div>
            <h4 className="mt-2 text-lg font-bold text-neutral-900">{lesson.title}</h4>
            <p className="text-sm text-neutral-600">{lesson.what}</p>
            <div className="mt-3 space-y-1 text-sm text-neutral-600">
              <p>
                <strong>Por que importa:</strong> {lesson.why}
              </p>
              <p>
                <strong>Como calcular:</strong> {lesson.how}
              </p>
              <p>
                <strong>Como interpretar:</strong> {lesson.interpretation}
              </p>
              <p>
                <strong>Erros comuns:</strong> {lesson.mistakes}
              </p>
              <p>
                <strong>Quando agir:</strong> {lesson.when}
              </p>
              <p>
                <strong>Exemplo:</strong> {lesson.example}
              </p>
              <p>
                <strong>Ação:</strong> {lesson.action}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
