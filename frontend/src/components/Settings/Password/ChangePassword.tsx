import { useState } from "react";
import { LockKeyhole, Eye, EyeOff } from "lucide-react";

const ACCESS_TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiI2YmRmMTcwMi02MmMyLTRhNTgtYmI2OS1lZjQ5OGEwMTJlNTMiLCJyb2xlIjoidXNlciIsImV4cCI6MTc5NTYzMDgxM30.QB2I-1xyxq9N3aUHSeZ6-L4KHJxf1K9BYCCY8WmNYsw"

export default function ChangePassword() {
    const [currentPassword, setCurrentPassword] = useState("");
    const [newPassword, setNewPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const [showCurrent, setShowCurrent] = useState(false);
    const [showNew, setShowNew] = useState(false);
    const [showConfirm, setShowConfirm] = useState(false);

    const updatePassword = async () => {
        try {

            setIsLoading(true);
            const response = await fetch("http://localhost:8000/api/auth/change-password", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${ACCESS_TOKEN}`,
                },
                body: JSON.stringify({
                    current_password: currentPassword,
                    new_password: newPassword,
                    confirm_new_password: confirmPassword
                }),
            });

            const data = await response.json();
            if (!response.ok) {
                throw new Error(
                    data.detail || "Failed to update password"
                );
            }

            console.log(data.message);

            setCurrentPassword("");
            setNewPassword("");
            setConfirmPassword("");
        } catch (err) {
            console.error(err);
        } finally {
            setIsLoading(false);
        }
    }


    return (
        <section className="rounded-xl border border-gray-200 bg-white p-6">
            <div className="flex items-center gap-3">
                <LockKeyhole className="h-5 w-5 text-sky-900" />

                <div>
                    <h2 className="text-base font-semibold text-gray-900">
                        Change Password
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Update your password regularly to keep your account secure.
                    </p>
                </div>
            </div>

            <div className="mt-6 space-y-5">
                {/* Current Password */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        Current Password
                    </label>

                    <div className="relative">
                        <input
                            type={showCurrent ? "text" : "password"}
                            value={currentPassword}
                            onChange={(e) => setCurrentPassword(e.target.value)}
                            placeholder="Enter current password"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-11 text-sm outline-none focus:border-sky-800 focus:ring-2 focus:ring-sky-100"
                        />

                        <button
                            type="button"
                            onClick={() => setShowCurrent(!showCurrent)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                        >
                            {showCurrent ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                {/* New Password */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        New Password
                    </label>

                    <div className="relative">
                        <input
                            type={showNew ? "text" : "password"}
                            value={newPassword}
                            onChange={(e) => setNewPassword(e.target.value)}
                            placeholder="Enter new password"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-11 text-sm outline-none focus:border-sky-800 focus:ring-2 focus:ring-sky-100"
                        />

                        <button
                            type="button"
                            onClick={() => setShowNew(!showNew)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                        >
                            {showNew ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>

                {/* Confirm Password */}
                <div>
                    <label className="mb-2 block text-sm font-medium text-gray-700">
                        Confirm New Password
                    </label>

                    <div className="relative">
                        <input
                            type={showConfirm ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            placeholder="Confirm new password"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 pr-11 text-sm outline-none focus:border-sky-800 focus:ring-2 focus:ring-sky-100"
                        />

                        <button
                            type="button"
                            onClick={() => setShowConfirm(!showConfirm)}
                            className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                        >
                            {showConfirm ? <EyeOff size={18} /> : <Eye size={18} />}
                        </button>
                    </div>
                </div>
            </div>

            <div className="mt-6 flex justify-end">
                <button
                    type="button"
                    onClick={updatePassword}
                    disabled={!currentPassword || !newPassword || !confirmPassword || isLoading}
                    className="rounded-lg bg-sky-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                    {isLoading ? "Updating..." : "Update Password"}
                </button>
            </div>
        </section>
    );
}
