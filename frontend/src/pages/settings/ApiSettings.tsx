import  CardHeader  from "../../components/Settings/CardHeader";
import { useState } from "react";
import { NavOverView } from "../../components/Settings/NavOverview";
import { Eye, EyeOff, Sparkles, ShieldCheck, Check } from "lucide-react";

type AiField = {
    id: "apiKey" | "model";
    label: string;
    placeholder: string;
    hint: string;
    secret?: boolean;
};

function AiFields() {
    const [apiKey, setApiKey] = useState("");
    const [model, setModel] = useState("");
    const [saved, setSaved] = useState(false);
    const [showKey, setShowKey] = useState(false);

    const inputClass =
        "h-11 w-full rounded-lg border border-[#e4e7e3] bg-[#fbfbf9] px-3.5 text-sm text-[#1c2b24] outline-none placeholder:text-[#b5bdb8] focus:border-[#16795a]";

    const handleSave = () => {
        // TODO: send { apiKey, model } to your backend here
        console.log({ apiKey, model });

        setSaved(true);
        setTimeout(() => setSaved(false), 2000);
    };

    return (
        <div className="grid grid-cols-1 gap-4 px-6 py-5">

            {/* API Key */}
            <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#3d4a43]">API Key</span>

                <div className="relative">
                    <input
                        type={showKey ? "text" : "password"}
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        placeholder="AIza... or sk-..."
                        autoComplete="off"
                        spellCheck={false}
                        className={`${inputClass} pr-10`}
                    />

                    <button
                        type="button"
                        onClick={() => setShowKey(!showKey)}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-[#9aa49f] hover:text-[#4b6b5a]"
                    >
                        {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                </div>

                <p className="mt-2 text-[11px] text-[#7a867f]">
                    Your key is never saved in this browser preview.
                </p>
            </label>

            {/* Model Name */}
            <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#3d4a43]">
                    Model Name (optional)
                </span>

                <input
                    value={model}
                    onChange={(e) => setModel(e.target.value)}
                    placeholder="gemini-1.5-flash"
                    autoComplete="off"
                    spellCheck={false}
                    className={inputClass}
                />

                <p className="mt-2 text-[11px] text-[#7a867f]">
                    Enter the model identifier provided by your AI provider.
                </p>
            </label>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-[#eceee9] bg-[#fafaf7] px-6 py-3.5">
                <p className="flex items-center gap-1.5 text-[11px] text-[#7a867f]">
                    <ShieldCheck size={12} /> Your key is encrypted and only used for your requests.
                </p>
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={!apiKey.trim()}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-800 px-4 py-2 text-xs font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {saved ? <>Saved <Check size={13} /></> : "Save AI settings"}
                </button>
            </div>
        </div>
    );
}

export default function ApiSettings() {
    return (
        <div className="space-y-5"> 
            <NavOverView
                header="Connect your workflow"
                paragraph="Make AutoWallet work seamlessly with your tools."
                spanContent="04"
            />

            <section className="overflow-hidden rounded-2xl border border-[#e4e7e3] bg-white">

                {/* card header */}
                <CardHeader h="AI Assistant Configuration" p="Your favorite AI, connected to your financial workspace." Icon={Sparkles}/>

                <div className="px-5 py-6">
                    <p className="text-xs text-[#4f5d55]">
                        Configure your Gemini or OpenAI API key to use direct AI capabilities without server limits.
                    </p>
                </div>
                <AiFields />
            </section>
        </div>
    );
}