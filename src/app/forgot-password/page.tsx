import { ForgotForm } from "@/components/ForgotForm";

export const metadata = {
  title: "Reset password",
  description: "Email yourself a link to choose a new Russian Trainer password.",
};

export default function ForgotPasswordPage() {
  return (
    <div className="auth-page">
      <h1>Reset password</h1>
      <p>Enter the email on the account. The reset link opens the sign-in page after you choose a new password.</p>
      <ForgotForm />
    </div>
  );
}
