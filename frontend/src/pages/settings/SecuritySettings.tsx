import { useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Fingerprint, ArrowLeft, ShieldCheck } from "lucide-react";
import { NavOverView } from "../../components/Settings/NavOverview";
import ChangePassword from "../../components/Settings/Password/ChangePassword";
import { apiFetch } from "../../services/api";

/* ==========================================================================
   Shared styles
   ========================================================================== */

const cardClass = "rounded-xl border border-gray-200 bg-white p-6";
const primaryButton =
    "rounded-lg bg-sky-900 px-4 py-2 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50";
const secondaryButton =
    "rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50";

function ErrorText({ message }: { message: string }) {
    if (!message)
        return null;
    return <p className="mt-3 text-sm text-red-500">{message}</p>;
}

/* ==========================================================================
   Step 1: intro card with the "Set up 2FA" button
   ========================================================================== */

type IntroProps = {
    onStarted: (provisioningUri: string) => void;
};

function TwoFactorIntro({ onStarted }: IntroProps) {
    const [error, setError] = useState("");

    const handleSetup = async () => {
        setError("");
        try {
            const data = await apiFetch<{ provisioning_uri: string }>("/api/auth/2fa/setup", {
                method: "POST",
            });
            onStarted(data.provisioning_uri);
        } catch (err) {
            setError((err as Error).message);
        }
    };

    return (
        <section className={cardClass}>
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-base font-semibold text-gray-900">
                        Two-Factor Authentication
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Add an extra layer of security to your account.
                    </p>
                </div>

                <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-medium text-gray-600">
                    Not enabled
                </span>
            </div>

            <div className="mt-5 flex gap-3 rounded-lg bg-gray-50 p-4">
                <Fingerprint className="h-6 w-6 shrink-0 text-gray-500" />
                <div>
                    <h3 className="text-sm font-medium text-gray-900">
                        Protect your account
                    </h3>
                    <p className="mt-1 text-sm text-gray-500">
                        Two-factor authentication adds an additional
                        verification step when you sign in.
                    </p>
                </div>
            </div>

            <button type="button" onClick={handleSetup} className={`mt-5 ${primaryButton}`}>
                Set up 2FA
            </button>

            <ErrorText message={error} />
        </section>
    );
}

/* ==========================================================================
   Step 2: scan the QR code and enter the 6-digit code
   ========================================================================== */

type SetupProps = {
    provisioningUri: string;
    onCancel: () => void;
    onVerified: (recoveryCodes: string[]) => void;
};

function TwoFactorSetup({ provisioningUri, onCancel, onVerified }: SetupProps) {
    const [code, setCode] = useState("");
    const [error, setError] = useState("");

    const handleVerify = async () => {
        setError("");
        try {
            const data = await apiFetch<{ recovery_codes: string[] }>("/api/auth/2fa/verify", {
                method: "POST",
                body: JSON.stringify({ code }),
            });
            onVerified(data.recovery_codes);
        } catch (err) {
            setError((err as Error).message);
        }
    };

    return (
        <section className={cardClass}>
            <button
                type="button"
                onClick={onCancel}
                className="mb-5 flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900"
            >
                <ArrowLeft size={16} />
                Back
            </button>

            <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-sky-900" />
                <h2 className="text-lg font-semibold text-gray-900">
                    Set up Two-Factor Authentication
                </h2>
            </div>

            <p className="mt-2 text-sm text-gray-500">
                Follow these steps to secure your account with an
                authenticator app.
            </p>

            {/* 1. QR code */}
            <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-900">
                    1. Scan this QR code
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    Open Google Authenticator or another authenticator
                    app and scan the QR code below.
                </p>

                <div className="mt-4 flex justify-center rounded-lg border border-dashed border-gray-300 bg-gray-50 p-8">
                    <div className="flex h-40 w-40 items-center justify-center bg-white">
                        <QRCodeSVG value={provisioningUri} size={160} />
                    </div>
                </div>
            </div>

            {/* 2. Verification code */}
            <div className="mt-6">
                <h3 className="text-sm font-semibold text-gray-900">
                    2. Enter your verification code
                </h3>
                <p className="mt-1 text-sm text-gray-500">
                    Enter the 6-digit code generated by your
                    authenticator app.
                </p>

                <input
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))}
                    placeholder="000000"
                    className="mt-3 w-full rounded-lg border border-gray-300 px-4 py-3 text-center tracking-[0.5em] outline-none focus:border-sky-800 focus:ring-2 focus:ring-sky-100"
                />
            </div>

            <ErrorText message={error} />

            <div className="mt-6 flex justify-end gap-3">
                <button type="button" onClick={onCancel} className={secondaryButton}>
                    Cancel
                </button>
                <button
                    type="button"
                    onClick={handleVerify}
                    disabled={code.length !== 6}
                    className={primaryButton}
                >
                    Verify and Enable
                </button>
            </div>
        </section>
    );
}

/* ==========================================================================
   Step 3: 2FA enabled, show the recovery codes (only shown once)
   ========================================================================== */

type DoneProps = {
    recoveryCodes: string[];
    onDone: () => void;
};

function TwoFactorDone({ recoveryCodes, onDone }: DoneProps) {
    return (
        <section className={cardClass}>
            <div className="flex items-center gap-3">
                <ShieldCheck className="h-6 w-6 text-green-600" />
                <h2 className="text-lg font-semibold text-gray-900">2FA enabled</h2>
            </div>

            <p className="mt-2 text-sm text-gray-500">
                Save these recovery codes somewhere safe. Each one can be used
                once if you lose your phone. They won't be shown again.
            </p>

            <ul className="mt-4 grid grid-cols-2 gap-2 font-mono text-sm">
                {recoveryCodes.map((code) => (
                    <li key={code} className="rounded bg-gray-50 px-3 py-2">
                        {code}
                    </li>
                ))}
            </ul>

            <button type="button" onClick={onDone} className={`mt-5 ${primaryButton}`}>
                Done
            </button>
        </section>
    );
}

/* ==========================================================================
   Main page
   ========================================================================== */

type Step = "intro" | "setup" | "done";

export default function SecuritySettings() {

    const [step, setStep] = useState<Step>("intro");
    const [provisioningUri, setProvisioningUri] = useState("");
    const [recoveryCodes, setRecoveryCodes] = useState<string[]>([]);

    return (
        <div className="space-y-5">
            <NavOverView
                header="Keep your account protected"
                paragraph="A few simple steps for a more secure workspace."
                spanContent="02"
            />

            {step === "intro" && (
                <TwoFactorIntro
                    onStarted={(uri) => {
                        setProvisioningUri(uri);
                        setStep("setup");
                    }}
                />
            )}

            {step === "setup" && (
                <TwoFactorSetup
                    provisioningUri={provisioningUri}
                    onCancel={() => setStep("intro")}
                    onVerified={(codes) => {
                        setRecoveryCodes(codes);
                        setStep("done");
                    }}
                />
            )}

            {step === "done" && (
                <TwoFactorDone
                    recoveryCodes={recoveryCodes}
                    onDone={() => {
                        setRecoveryCodes([]);
                        setStep("intro");
                    }}
                />
            )}

            <ChangePassword />
        </div>
    );
}
