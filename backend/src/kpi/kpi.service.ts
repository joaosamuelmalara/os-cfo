import { Injectable } from "@nestjs/common"

@Injectable()
export class KpiService {
  getInsights() {
    return {
      headline: "Runway está saudável, mas atenção à conciliação.",
      actions: [
        "Reforce recebíveis antes do próximo vencimento",
        "Atualize o forecast em 24h",
      ],
    }
  }
}
