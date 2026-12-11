import { Suspense } from "react";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { RegisterForm } from "./register-form";

export default async function RegisterPage() {
  const session = await auth();

  if (session?.user) {
    redirect("/dashboard");
  }

  return (
    <main className="flex flex-1 items-center justify-center px-4 py-10">
      <Suspense
        fallback={
          <div className="w-full max-w-md rounded-2xl border bg-white p-8 text-sm text-[var(--muted)]">
            Loading registration…
          </div>
        }
      >
        <RegisterForm />
      </Suspense>
    </main>
  );
}
