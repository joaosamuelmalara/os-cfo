import { Injectable } from "@nestjs/common"

@Injectable()
export class EducationService {
  getLessons() {
    return [
      {
        title: "Runway",
        what: "Meses que o caixa aguenta com o burn atual.",
        why: "Indica quanto tempo você tem antes de replanejar.",
        action: "Revise despesas e forecast mensal.",
      },
      {
        title: "Margem de Contribuição",
        what: "Quanto sobra depois dos custos variáveis.",
        why: "Mostra quanto você pode investir em crescimento.",
        action: "Negocie fornecedores ou aumente preço.",
      },
    ]
  }
}
