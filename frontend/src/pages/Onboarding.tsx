import { useState } from "react";
import { Navigate, useLocation, useNavigate } from "react-router-dom";
import { LockKeyhole, Settings, ShieldCheck } from "lucide-react";
import Button from "../components/Button";
import Highlights from "../components/Highlights";
import Input from "../components/Input";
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

  const [fullName, setFullName] = useState("");
  const [rib, setRib] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  if (!state?.email || !state?.password) {
    return <Navigate to="/signup" replace />;
  }

  const last4 = rib.replace(/\D/g, "").slice(-4);

  async function handleSubmit(e)
  {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      // Replace "/auth/signup" with your exact FastAPI endpoint
      await apiFetch("/auth/signup", {
        method: "POST",
        body: JSON.stringify({
          full_name: fullName.trim(),
          email: state.email,
          password: state.password,
          bank_account_id: rib.trim(),
        }),
      });

      navigate("/onboarding/rules", { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex items-center justify-center gap-20">
      <div>
        <h1 className="text-4xl font-bold">Set up your AutoWallet</h1>
        <p className="text-muted">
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
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          placeholder="e.g. Chris Redfield"
        />

        <Input
          id="rib"
          label="Account number (RIB)"
          inputMode="numeric"
          required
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