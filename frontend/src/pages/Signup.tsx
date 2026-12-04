import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ShieldCheck, SlidersHorizontal, Split } from "lucide-react";
import Button from "../components/Button";
import Highlights from "../components/Highlights";
import Input from "../components/Input";
import TextLink from "../components/TextLink";

const MIN_PASSWORD_LENGTH = 8;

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

export default function Signup()
{
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [confirmError, setConfirmError] = useState("");

  function handleSubmit(e)
  {
    e.preventDefault();
    if (password !== confirmPassword)
    {
      setConfirmError("Passwords do not match.");
      return;
    }
    navigate("/onboarding", { state: { email: email.trim(), password } });
  }

  return (
    <main className="flex flex-col items-center justify-center gap-8 px-4 py-8 md:flex-row md:gap-20">
      <div className="max-w-md text-center md:text-left">
        <h1 className="text-3xl font-bold md:text-4xl">Create your AutoWallet account</h1>
        <p className="mt-2 text-muted">
          It takes about two minutes. Then every client payment is split for you.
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
          onChange={(e) => {
            setPassword(e.target.value);
            if (confirmError) setConfirmError("");
          }}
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
          onChange={(e) => {
            setConfirmPassword(e.target.value);
            if (confirmError) setConfirmError("");
          }}
          autoComplete="new-password"
          required
          placeholder="••••••••"
          error={confirmError}
        />

        <label className="flex cursor-pointer items-start gap-2.5 text-xs leading-snug text-muted select-none">
          <input
            type="checkbox"
            name="terms"
            required
            className="mt-0.5 size-4 cursor-pointer accent-accent"
          />
          <span className="relative top-0.5 right-1.5">
            I agree to the <TextLink to="/terms">Terms of Service</TextLink> and{" "}
            <TextLink to="/privacy">Privacy Policy</TextLink>.
          </span>
        </label>

        <Button type="submit" fullWidth>
          Create account
        </Button>

        <span className="text-center text-xs leading-snug text-muted select-none">
          Already have an account? <TextLink to="/signin">Sign in</TextLink>.
        </span>
      </form>
    </main>
  );
}
