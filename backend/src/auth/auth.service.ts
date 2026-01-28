import { Injectable, UnauthorizedException } from "@nestjs/common"
import { JwtService } from "@nestjs/jwt"

interface AuthUser {
  id: string
  email: string
  name: string
  roles: string[]
  password: string
}

@Injectable()
export class AuthService {
  private readonly users: AuthUser[] = [
    {
      id: "user-cfo",
      email: "cfo@oscfo.test",
      name: "CFO Executivo",
      password: "Test1234",
      roles: ["cfo"],
    },
    {
      id: "user-analyst",
      email: "analista@oscfo.test",
      name: "Analista Financeiro",
      password: "Test1234",
      roles: ["analyst"],
    },
  ]

  constructor(private jwtService: JwtService) {}

  async validateUser(email: string, password: string) {
    const user = this.users.find((u) => u.email === email && u.password === password)
    if (!user) {
      throw new UnauthorizedException("Email ou senha inválidos")
    }
    const { password: _pwd, ...result } = user
    return result
  }

  async login(email: string, password: string) {
    const user = await this.validateUser(email, password)
    return {
      access_token: this.jwtService.sign(
        { sub: user.id, email: user.email, roles: user.roles },
        { expiresIn: process.env.JWT_EXPIRATION || "3600s" }
      ),
      user,
    }
  }
}
