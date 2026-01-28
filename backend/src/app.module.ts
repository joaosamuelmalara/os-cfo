import { Module } from "@nestjs/common"
import { BullModule } from "@nestjs/bull"
import { AuthModule } from "./auth/auth.module"
import { ImportModule } from "./import/import.module"
import { KpiModule } from "./kpi/kpi.module"
import { EducationModule } from "./education/education.module"
import { JobsModule } from "./jobs/jobs.module"

@Module({
  imports: [
    BullModule.forRoot({
      redis: {
        host: process.env.REDIS_HOST || "localhost",
        port: Number(process.env.REDIS_PORT) || 6379,
      },
    }),
    AuthModule,
    ImportModule,
    KpiModule,
    EducationModule,
    JobsModule,
  ],
})
export class AppModule {}
