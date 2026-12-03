import { useState, useEffect, type Dispatch, type SetStateAction } from "react";
import { User, Check, CheckCircle2, Lock, Landmark, ShieldCheck } from "lucide-react";
import { NavOverView } from "../../components/Settings/NavOverview";
import { apiFetch } from "../../services/api";

/* ==========================================================================
   1. TYPES
   ========================================================================== */

type PersonalInfoFieldsProps = {
    fullName: string;
    setFullName: Dispatch<SetStateAction<string>>;
    email: string;
    setEmail: Dispatch<SetStateAction<string>>;
};

type BankAccountCardProps = {
    rib: string;
    setRib: Dispatch<SetStateAction<string>>;
};

type UserProfile = {
    id: string;
    full_name: string;
    email: string;
    bank_account_id: string | null;
};

/* ==========================================================================
   2. STATIC DATA (replace with API data later)
   ========================================================================== */

/* ==========================================================================
   3. HELPERS
   ========================================================================== */

// "Hicham elfatihi" -> "HE"
const getInitials = (fullName: string) =>
    fullName
        .trim()
        .split(/\s+/)          // split on any spaces
        .filter(Boolean)       // remove empty words (avoids a crash on empty input)
        .slice(0, 2)           // keep the first two words
        .map((word) => word[0].toUpperCase())
        .join("");

/* ==========================================================================
   4. SMALL COMPONENTS: Personal information card
   ========================================================================== */

// Avatar (initials), name, and the "Verified" badge
function ProfileSummary({ fullName }: { fullName: string }) {
    return (
        <div className="flex items-center justify-between px-6 py-5">
            <div className="flex items-center gap-3">
                <div className="relative">
                    <div className="flex h-11 w-11 items-center justify-center rounded-full bg-white text-sm font-semibold text-[#4b6b5a] border border-gray-200">
                        {getInitials(fullName) || <User size={18} />}
                    </div>
                    <span className="absolute -bottom-0.5 -right-0.5 flex h-4 w-4 items-center justify-center rounded-full border-2 border-white bg-sky-500 text-white">
                        <Check size={8} strokeWidth={4} />
                    </span>
                </div>
                <div>
                    <p className="text-sm font-semibold text-[#1c2b24]">
                        {fullName || "Your name"}
                    </p>
                    <p className="text-[11px] text-[#7a867f]">
                        Personal account
                    </p>
                </div>
            </div>
            <span className="inline-flex items-center gap-1 rounded-md border border-[#dfe6dc] bg-[#f1f5ee] px-2 py-1 text-[10px] font-medium text-[#4b6b5a]">
                <CheckCircle2 size={11} /> Verified
            </span>
        </div>
    );
}

// The two inputs: full name + email
function PersonalInfoFields({ fullName, setFullName, email, setEmail }: PersonalInfoFieldsProps) {
    return (
        <div className="grid grid-cols-1 gap-4 px-6 py-5 md:grid-cols-2">
            <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#3d4a43]">Full name</span>
                <input
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Name"
                    className="h-11 w-full rounded-lg border border-[#e4e7e3] bg-[#fbfbf9] px-3.5 text-sm text-[#1c2b24] outline-none focus:border-[#16795a] focus:ring-2 focus:ring-[#16795a]/15"
                />
            </label>
            <label className="block">
                <span className="mb-1.5 block text-xs font-medium text-[#3d4a43]">Email address</span>
                <input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Email"
                    className="h-11 w-full rounded-lg border border-[#e4e7e3] bg-[#fbfbf9] px-3.5 text-sm text-[#1c2b24] outline-none focus:border-[#16795a] focus:ring-2 focus:ring-[#16795a]/15"
                />
            </label>
        </div>
    );
}

// Bottom strip of the personal information card
function PersonalInfoFooter() {
    return (
        <div className="flex items-center justify-between border-t border-[#eceee9] bg-[#fafaf7] px-6 py-3.5">
            <p className="flex items-center gap-1.5 text-[11px] text-[#7a867f]">
                <Lock size={12} /> Your information is only visible to you.
            </p>
        </div>
    );
}

/* ==========================================================================
   5. SMALL COMPONENTS: Bank account card
   ========================================================================== */

function BankAccountCard({ rib, setRib }: BankAccountCardProps) {
    return (
        <section className="overflow-hidden rounded-2xl border border-[#e4e7e3] bg-sand-light">

            {/* Card header */}
            <div className="flex items-center justify-between px-6 pt-6">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dfe6dc] bg-[#f1f5ee] text-[#4b6b5a]">
                        <Landmark size={16} />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-[#1c2b24]">Bank account</h3>
                        <p className="text-xs text-[#7a867f]">A home for your incoming payments.</p>
                    </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-md border border-[#dfe6dc] bg-sand-light px-2 py-1 text-[10px] font-medium text-[#4b6b5a]">
                    <span className="h-1.5 w-1.5 rounded-full bg-sand-light" />
                    {rib ? "Account provided" : "No account provided"}
                </span>
            </div>

            {/* RIB input (digits only) */}
            <div className="px-6 py-5">
                <label className="block">
                    <span className="mb-1.5 block text-xs font-medium text-[#3d4a43]">Bank account number (RIB)</span>
                    <input
                        value={rib}
                        onChange={(e) => setRib(e.target.value.replace(/\D/g, ""))}
                        placeholder="Enter your RIB"
                        className="h-11 w-full rounded-lg border border-[#e4e7e3] bg-[#fbfbf9] px-3.5 text-sm text-[#1c2b24] outline-none focus:border-[#16795a] focus:ring-2 focus:ring-[#16795a]/15"
                    />
                </label>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between border-t border-[#eceee9] bg-[#fafaf7] px-6 py-3.5">
                <p className="flex items-center gap-1.5 text-[11px] text-[#7a867f]">
                    <ShieldCheck size={12} /> Your banking details stay private.
                </p>
            </div>
        </section>
    );
}

/* ==========================================================================
   6. MAIN PAGE: Account settings
   - holds ALL the state (fullName, email, rib)
   - one "Save changes" button saves everything
   ========================================================================== */


export default function AccountSettings() {

    // Current values in the inputs
    const [fullName, setFullName] = useState("");
    const [email, setEmail] = useState("");
    const [rib, setRib] = useState("");
    const [isSaving, setIsSaving] = useState(false);   // true while the request is running
    const [isLoading, setIsLoading] = useState(false);   // true while the request is running
    const [error, setError] = useState("");            // error message to show the user

    // Last values that were saved (used to know if something changed)
    const [savedValues, setSavedValues] = useState({
        fullName: "",
        email: "",
        rib: "",
    });

    // true when at least one input is different from the saved values
    const hasChanges =
        fullName !== savedValues.fullName ||
        email !== savedValues.email ||
        rib !== savedValues.rib;

    const handleSave = async () => {
        setIsSaving(true);
        setError("");

        try {
            await apiFetch("/api/auth/update-info", {
                method: "PATCH",
                body: JSON.stringify({
                    new_full_name: fullName,
                    new_email: email,
                    new_account_id: rib,
                }),
            });
            setSavedValues({ fullName, email, rib });

        } catch (err) {
            setError(err instanceof Error ? err.message : "Something went wrong.");
        } finally {
            setIsSaving(false);
        }
    };

    useEffect(() => {
        const fetchUserInfo = async () => {
            setIsLoading(true);
            try {
                const data = await apiFetch<UserProfile>("/api/auth/me");

                const userData = {
                    fullName: data.full_name,
                    email: data.email,
                    rib: data.bank_account_id ?? "",
                };

                setFullName(userData.fullName);
                setEmail(userData.email);
                setRib(userData.rib)
                setSavedValues(userData);

            } catch (err) {
                setError(err instanceof Error ? err.message : 'Something went wrong');
            } finally {
                setIsLoading(false);
            }
        }
        fetchUserInfo();
    }, [])

    return (
        <div className="space-y-5">

            {isLoading && (
                <p className="text-sm text-gray-500">
                    Loading account information...
                </p>
            )}

            {error && (
                <p className="text-sm text-red-500">
                    {error}
                </p>
            )}

            <NavOverView header="Account overview" paragraph="The essentials that make this account yours." spanContent="01" />

            {/* Personal information card */}
            <section className="overflow-hidden rounded-2xl border border-[#e4e7e3] bg-sand-light">

                {/* Card header */}
                <div className="flex items-center gap-3 px-6 pt-6">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dfe6dc] bg-[#f1f5ee] text-[#4b6b5a]">
                        <User size={16} />
                    </div>
                    <div>
                        <h3 className="text-sm font-semibold text-[#1c2b24]">Personal information</h3>
                        <p className="text-xs text-[#7a867f]">Your personal details and how we can reach you.</p>
                    </div>
                </div>

                <ProfileSummary fullName={fullName} />

                <div className="mx-6 border-t border-[#eceee9]" />

                <PersonalInfoFields
                    fullName={fullName}
                    setFullName={setFullName}
                    email={email}
                    setEmail={setEmail}
                />

                <PersonalInfoFooter />
            </section>

            {/* Bank account card */}
            <BankAccountCard rib={rib} setRib={setRib} />

            {/* Single save button for the whole page */}
            <div className="flex justify-end">
                <button
                    type="button"
                    onClick={handleSave}
                    disabled={!hasChanges || isSaving || isLoading}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-sky-700 px-5 py-2.5 text-xs font-medium text-white hover:bg-sky-800 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isSaving ? "Saving..." : <>Save changes<Check size={13} /></>}
                </button>
            </div>

        </div>
    );
}