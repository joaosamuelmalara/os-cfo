import { Controller, Post, Body } from "@nestjs/common"

class CreateImportDto {
  source: string
  payload: any
}

@Controller("import")
export class ImportController {
  @Post("queue")
  queueExtract(@Body() dto: CreateImportDto) {
    return {
      jobId: `job-${Date.now()}`,
      queued: true,
      source: dto.source,
    }
  }
}
