import SettingsNavigation from "./SettingsNavigation";
import { Outlet } from 'react-router-dom';

function SettingsHeader() {

    return (
        <div className="flex items-start justify-between">
            <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#789078]">
                    Your worksapce, you way
                </p>

                <h1 className="mt-3 font-bold text-3xl text-[#20332c]">
                    Settings.
                </h1>

                <p className="mt-2 text-sm text-gray-500">
                    Manage your profile, security, notifications and preferences.
                </p>
            </div>

            {/* Privacy indicator */}
            <div className="hidden gap-2 rounded-md border border-[#dce5d4] bg-[#f3f6ed] px-3 py-2 text-xs text-[#6e8666] sm:flex">
                <span>🔒</span>
                Private & secure
            </div>
        </div>
    );
}

export default function Settings() {
    return (
        <div className="min-h-full bg-field  rounded-2xl">
            <div className="mx-auto max-w-6xl px-6 py-10">

                {/* Settings Header */}
                <SettingsHeader />

                {/* Navigation */}
                <SettingsNavigation />

                <div className="mt-8">
                    <Outlet />
                </div>
            </div>
        </div>
    );
}