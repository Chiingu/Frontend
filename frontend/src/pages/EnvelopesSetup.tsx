import { useNavigate } from "react-router-dom";
import { Home, Landmark, PiggyBank, ShoppingBag, Wallet} from "lucide-react";
import Button from "../components/Button";
import Input from "../components/Input";
import TextLink from "../components/TextLink";
import Highlights from "../components/Highlights";
import type { HighlightsProps } from "./Signin";

export default function EnvelopesRulesSetup()
{

  const highlights: HighlightsProps[] = [
    {
      Icon: Home,
      title: "Rent",
      text: "Set aside first until your monthly target is covered.",
    },
    {
      Icon: Landmark,
      title: "Tax",
      text: "Held automatically after rent on every incoming payment.",
    },
    {
      Icon: PiggyBank,
      title: "Savings",
      text: "Builds your reserve up to your monthly cap.",
    },
    {
      Icon: ShoppingBag,
      title: "Free to spend",
      text: "Available for everyday spending after Rent, Tax, and Savings.",
    },
    {
      Icon: Wallet,
      title: "Main",
      text: "Catches anything your rules do not allocate.",
    },
  ];

  const navigate = useNavigate()
  
  function updateRule()
  {
    
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>)
  {
    event.preventDefault();
    // Later: save rules to your backend here before navigating
    navigate("/home");
  }

  return (
    <main className="flex justify-center items-center gap-20">
      <div>
        <h1 className="font-bold text-4xl"> Five envelopes, your rules </h1>
        <p className=" text-muted">
          Rules run from top to bottom on every payment. Adjust the starter
          numbers now or change them any time later.
        </p>
        <Highlights items={highlights} />
      </div>
      <form onSubmit={handleSubmit} className="flex w-full max-w-md flex-col gap-5 rounded-2xl border border-white bg-white/70 p-6 shadow-lg">
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Home className=" bg-blue-100 text-blue-600 rounded-lg"/>
              <h2 className="text-sm font-semibold">Rent</h2>
            </div>
            <span className="text-xs text-muted">Fixed amount first</span>
          </div>
          <Input
            id="rentAmount"
            name="rentAmount"
            label="Monthly amount (MAD)"
            type="number"
            required
            min={0}
            defaultValue= "3000"
          />
        </div>
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Landmark className=" bg-orange-100 text-orange-600"/>
              <h2 className="text-sm font-semibold">Tax</h2>
            </div>
            <span className="text-xs text-muted">After rent</span>
          </div>
          <Input
            id="taxPercentage"
            name="taxPercentage"
            label="Percentage (%)"
            type="number"
            required
            min={0}
            max={100}
            defaultValue="15"
          />
        </div>
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <PiggyBank className="bg-green-100 text-green-600" aria-hidden />
              <h2 className="text-sm font-semibold">Savings</h2>
            </div>
            <span className="text-xs text-muted">Build your reserve</span>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <Input
              id="savingsPercentage"
              name="savingsPercentage"
              label="Percentage (%)"
              type="number"
              required
              min={0}
              max={100}
              defaultValue="20"
            />
            <Input
              id="savingsLimit"
              name="savingsLimit"
              label="Monthly limit (MAD)"
              type="number"
              required
              min={0}
              defaultValue="2000"
            />
          </div>
        </div>
        <div className="flex flex-col gap-2 border-t border-line pt-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <ShoppingBag className="bg-purple-100 text-purple-600"/>
              <h2 className="text-sm font-semibold">Free to spend</h2>
            </div>
            <span className="text-xs text-muted">After rent</span>
          </div>
          <Input
            id="taxPercentage"
            name="taxPercentage"
            label="Percentage (%)"
            type="number"
            required
            min={0}
            max={100}
            defaultValue="15"
          />
        </div>

        <div className="flex gap-2 p-4 text-xs text-muted">
          <Wallet className="mt-0.5 size-4 shrink-0 bg-gray-100 text-gray-600"/>
          <p>
            <strong className="font-semibold">Main:</strong>{" "}
            Everything left after Rent, Tax, and Savings goes to Free (
            {"needs to be calculated"} MAD on a 10,000 MAD payment). Anything
            unallocated stays in Main.
          </p>
        </div>
        <div className="flex items-center justify-between">
          <TextLink to="/onboarding" className="text-sm"> ← Back </TextLink>
          <Button type="submit">Go to Home</Button>
        </div>
      </form>
    </main>
  );
}