import { useState } from "react";
import Button from "../components/Button";
import Input from "../components/Input";
import TextLink from "../components/TextLink";
import { apiFetch } from "../services/api";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");
    try {
      const data = await apiFetch("/api/auth/password/forgot", {
        method: "POST",
        body: JSON.stringify({ email: email.trim() }),
      });
      setMessage(data.message);
    } catch (err) {
      setError(err?.message || "Request failed");
    }
  }

  return (
    <main className="flex flex-col items-center justify-center gap-8 px-4 py-8 md:flex-row md:gap-20">
      <div className="max-w-md text-center md:text-left">
        <h1 className="text-3xl font-bold md:text-4xl">Reset your password</h1>
        <p className="mt-2 text-muted">
          Enter your email address and we&apos;ll send you a link to set a new password.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-white bg-white/70 p-6 shadow-lg"
      >
        <Input
          id="email"
          label="Email address"
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="email"
          required
          placeholder="carlic@example.com"
        />

        {error && <p className="text-xs text-red-500">{error}</p>}
        {message && <p className="text-xs text-forest">{message}</p>}

        <Button type="submit" fullWidth>
          Send reset link
        </Button>

        <span className="text-center text-xs leading-snug text-muted select-none">
          Remembered your password? <TextLink to="/signin">Sign in</TextLink>.
        </span>
      </form>
    </main>
  );
}
