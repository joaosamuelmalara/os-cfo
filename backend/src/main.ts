import { NestFactory } from "@nestjs/core"
import { AppModule } from "./app.module"
import dotenv from "dotenv"

async function bootstrap() {
  dotenv.config({ path: ".env" })
  const app = await NestFactory.create(AppModule)
  app.enableShutdownHooks()
  await app.listen(parseInt(process.env.PORT || "4000", 10))
  console.log(`NestJS backend listening on port ${process.env.PORT || 4000}`)
}

void bootstrap()
