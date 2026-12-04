import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, SlidersHorizontal, Split } from "lucide-react";
import Button from "../components/Button";
import Highlights from "../components/Highlights";
import Input from "../components/Input";
import TextLink from "../components/TextLink";
import { apiFetch } from "../services/api";

const highlights = [
  {
    Icon: Split,
    title: "Every payment, split automatically",
    text: "Rent, tax and savings are set aside the moment a client pays.",
  },
  {
    Icon: ShieldCheck,
    title: "Your money stays in your bank",
    text: "AutoWallet records the split. It never moves money.",
  },
  {
    Icon: SlidersHorizontal,
    title: "Rules you control",
    text: "Change percentages and limits whenever you like.",
  },
];

export default function Signin() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(e)
  {
    e.preventDefault();
    setError("");
    try
    {
      await apiFetch("/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email: email.trim(), password }),
      });
      navigate("/home", { replace: true });
    }
    catch (err) { setError(err?.message || "Sign in failed"); }
  }

  return (
    <main className="flex flex-col items-center justify-center gap-8 px-4 py-8 md:flex-row md:gap-20">
      <div className="max-w-md text-center md:text-left">
        <h1 className="text-3xl font-bold md:text-4xl">Sign in to AutoWallet</h1>
        <p className="mt-2 text-muted">
          Welcome back. View your envelopes, rules and incoming payments.
        </p>
        <Highlights items={highlights} />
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
        <Input
          id="password"
          label="Password"
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          autoComplete="current-password"
          required
          placeholder="••••••••"
          action={
            <TextLink to="/forgot-password" className="text-xs">Forgot password?</TextLink>
          }
        />

        {error && <p className="text-xs text-red-500">{error}</p>}

        <Button type="submit" fullWidth>Sign in </Button>

        <span className="text-center text-xs leading-snug text-muted select-none">
          Don't have an account? <TextLink to="/signup">Create one</TextLink>.
        </span>
      </form>
    </main>
  );
}
