export { auth as middleware } from "@/app/auth/auth"

export const config = {
  // Protects /dashboard and everything inside it
  matcher: ["/dashboard/:path*"],
}