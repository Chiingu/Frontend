import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import Button from "../components/Button";
import Input from "../components/Input";
import TextLink from "../components/TextLink";
import { apiFetch } from "../services/api";

const MIN_PASSWORD_LENGTH = 8;

export default function ResetPassword() {
  const [params] = useSearchParams();
  const token = params.get("token") || "";
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!token) {
      setError("Missing reset token.");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      const data = await apiFetch("/api/auth/password/reset", {
        method: "POST",
        body: JSON.stringify({ token, new_password: password }),
      });
      setMessage(data.message);
    } catch (err) {
      setError(err?.message || "Password reset failed");
    }
  }

  return (
    <main className="flex flex-col items-center justify-center gap-8 px-4 py-8 md:flex-row md:gap-20">
      <div className="max-w-md text-center md:text-left">
        <h1 className="text-3xl font-bold md:text-4xl">Choose a new password</h1>
        <p className="mt-2 text-muted">
          Enter a new password for your AutoWallet account.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-white bg-white/70 p-6 shadow-lg"
      >
        <Input
          id="password"
          label="New password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="new-password"
          required
          minLength={MIN_PASSWORD_LENGTH}
          placeholder="••••••••"
        />
        <Input
          id="confirmPassword"
          label="Confirm password"
          type="password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          autoComplete="new-password"
          required
          placeholder="••••••••"
        />

        {error && <p className="text-xs text-red-500">{error}</p>}
        {message && <p className="text-xs text-forest">{message}</p>}

        <Button type="submit" fullWidth>
          Reset password
        </Button>

        <span className="text-center text-xs leading-snug text-muted select-none">
          Back to <TextLink to="/signin">Sign in</TextLink>.
        </span>
      </form>
    </main>
  );
}
