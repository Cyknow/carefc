// app/auth/callback/page.tsx
import { auth } from "@/app/auth/auth";
import { redirect } from "next/navigation";
import TokenSyncClient from "./TokenSyncClient";

export default async function AuthCallbackPage() {
  const session = await auth();

  // If something went wrong with the Google handshake, kick them back
  if (!session || !session.user) {
    redirect("/auth");
  }

  const googleUser = {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    image: session.user.image,
  };

  return <TokenSyncClient user={googleUser} />;
}


