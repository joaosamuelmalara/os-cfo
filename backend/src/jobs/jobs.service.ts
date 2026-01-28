import { Injectable } from "@nestjs/common"
import { InjectQueue } from "@nestjs/bull"
import { Queue } from "bull"

@Injectable()
export class JobsService {
  constructor(@InjectQueue("imports") private importQueue: Queue) {}

  async enqueueImport(payload: Record<string, unknown>) {
    await this.importQueue.add(payload, { removeOnComplete: true })
    return { queued: true }
  }
}
