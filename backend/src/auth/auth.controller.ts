import { Body, Controller, Post } from "@nestjs/common"
import { AuthService } from "./auth.service"

class LoginDto {
  email: string
  password: string
}

@Controller("auth")
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post("login")
  async login(@Body() payload: LoginDto) {
    return this.authService.login(payload.email, payload.password)
  }
}
