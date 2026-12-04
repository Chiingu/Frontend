import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole, Settings, ShieldCheck } from "lucide-react";
import Button from "../components/Button";
import Highlights from "../components/Highlights";
import Input from "../components/Input";
import { useProfile } from "../lib/profile";
import { apiFetch } from "../services/api";

const highlights = [
  {
    Icon: ShieldCheck,
    title: "Your money stays in your bank",
    text: "AutoWallet records each split. It never moves money.",
  },
  {
    Icon: LockKeyhole,
    title: "Only the last 4 digits",
    text: "The full account number is never stored.",
  },
  {
    Icon: Settings,
    title: "Change details anytime",
    text: "Update your name or linked account later in Settings.",
  },
];

export default function Onboarding() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const { updateProfile } = useProfile();

  const [fullName, setFullName] = useState("");
  const [rib, setRib] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!state?.email || !state?.password) {
    return <Navigate to="/signup" replace />;
  }

  const last4 = rib.replace(/\D/g, "").slice(-4);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const user = await apiFetch("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: state.email,
          password: state.password,
          bank_account_id: rib.trim(),
        }),
      });

      await apiFetch("/api/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: state.email,
          password: state.password,
        }),
      });

      updateProfile({
        firstName: user.full_name,
        email: user.email,
        accountLast4: user.bank_account_id.slice(-4),
      });

      navigate("/onboarding/envelopes", { replace: true });
    } catch (err) {
      setError(err?.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex flex-col items-center justify-center gap-8 px-4 py-8 md:flex-row md:gap-20">
      <div className="max-w-md text-center md:text-left">
        <h1 className="text-3xl font-bold md:text-4xl">Set up your AutoWallet</h1>
        <p className="mt-2 text-muted">
          Add your name and the account your clients pay into—it takes less than
          a minute.
        </p>
        <Highlights items={highlights} />
      </div>

      <form
        onSubmit={handleSubmit}
        className="flex w-full max-w-md flex-col gap-4 rounded-2xl border border-white bg-white/70 p-6 shadow-lg"
      >
        <Input
          id="fullName"
          label="Full name"
          autoComplete="name"
          required
          minLength={2}
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="e.g. Chris Redfield"
        />

        <Input
          id="rib"
          label="Account number (RIB)"
          inputMode="numeric"
          required
          minLength={3}
          value={rib}
          onChange={(e) => setRib(e.target.value)}
          placeholder="•••• •••• •••• 4821"
        />

        <p className="text-xs text-muted">
          Will be saved as{" "}
          <strong className="font-medium">•••• {last4 || "____"}</strong>
        </p>

        {error && <p className="text-xs text-red-500">{error}</p>}

        <Button type="submit" disabled={loading} fullWidth>
          {loading ? "Creating account…" : "Continue"}
        </Button>
      </form>
    </main>
  );
}
