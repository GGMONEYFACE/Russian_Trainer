import { Suspense } from "react";
import { redirect } from "next/navigation";
import { RegisterForm } from "@/components/RegisterForm";
import { emailVerificationEnabled } from "@/lib/mail";
import { safeNext } from "@/lib/paths";
import { getCurrentUser } from "@/lib/session";

export const metadata = {
  title: "Create an account",
  description: "Create a Russian Trainer account to save missed items and practice progress.",
};

async function RegisterGate({ nextPath }: { nextPath: string }) {
  const user = await getCurrentUser();
  if (user) redirect(user.role === "instructor" ? "/classrooms" : nextPath);
  return <RegisterForm nextPath={nextPath} />;
}

async function RegisterContent({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const params = await searchParams;
  return <RegisterGate nextPath={safeNext(params.next)} />;
}

export default function RegisterPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  return (
    <div className="auth-page">
      <h1>Create an account</h1>
      <p>
        {emailVerificationEnabled()
          ? "We'll email you a link to confirm the account."
          : "Create an account to save your practice."}
      </p>
      <Suspense fallback={<p>Loading…</p>}>
        <RegisterContent searchParams={searchParams} />
      </Suspense>
    </div>
  );
}
