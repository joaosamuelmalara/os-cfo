import { withAuth } from "next-auth/middleware"

export default withAuth({
  pages: {
    signIn: "/login",
  },
})

export const config = {
  matcher: ["/dashboard/:path*", "/contas/:path*", "/transacoes/:path*", "/importar/:path*", "/conciliacao/:path*", "/ap-ar/:path*"]
}
