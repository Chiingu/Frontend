import { NavOverView } from "../../components/Settings/NavOverview";
import  CardHeader  from "../../components/Settings/CardHeader";
import { CSVLink } from "react-csv";
import { useState } from "react";

import {
    Download,
    FileJson,
    FileSpreadsheet,
    Lock,
    Trash2,
    type LucideIcon,
} from "lucide-react";


// Static test data
const EXPORT_DATA = [
    { id: 1, client: "Ahmed Benali",   amount: 1200, currency: "MAD", status: "paid",    date: "2026-10-03" },
    { id: 2, client: "Sara El Idrissi", amount: 850,  currency: "MAD", status: "pending", date: "2026-10-18" },
    { id: 3, client: "Youssef Amrani",  amount: 2300, currency: "MAD", status: "paid",    date: "2026-11-02" },
    { id: 4, client: "Lina Chraibi",    amount: 400,  currency: "MAD", status: "failed",  date: "2026-11-09" },
];

const CSV_HEADERS = [
    { label: "ID",       key: "id" },
    { label: "Client",   key: "client" },
    { label: "Amount",   key: "amount" },
    { label: "Currency", key: "currency" },
    { label: "Status",   key: "status" },
    { label: "Date",     key: "date" },
]

type ExportOption = {
    id: "json" | "csv";
    title: string;
    description: string;
    action: string;
    icon: LucideIcon;
};

// Static export options
const EXPORT_OPTIONS: ExportOption[] = [
    {
        id: "json",
        title: "Download JSON",
        description: "Structured data for your tools.",
        action: "Export JSON",
        icon: FileJson,
    },
    {
        id: "csv",
        title: "Download CSV",
        description: "A spreadsheet-friendly format.",
        action: "Export CSV",
        icon: FileSpreadsheet,
    },
];

type cardHeader = {
    h: string,
    p: string,
    Icon: LucideIcon,
}

const downloadJSON = (data: unknown[], filename = "autowallet-data.json") => {
    const blob = new Blob(
        [JSON.stringify(data, null, 2)],
        { type: "application/json" }
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");

    a.href = url;
    a.download = filename;
    a.click();

    URL.revokeObjectURL(url);
};

function ExportTitle() {

    const actionClass = "flex w-full items-center justify-between text-xs font-medium text-[#16795a] hover:text-[#126448]";

    return (

        <div className="mt-5 grid grid-cols-1 gap-4 md:grid-cols-2">
            {EXPORT_OPTIONS.map(({ id, title, description, action, icon: Icon }) => (
                <div
                    key={id}
                    className="rounded-xl border border-[#e4e7e3] bg-[#fbfbf9] p-4"
                >
                    <Icon size={18} className="text-[#4b6b5a]" />
                    <h4 className="mt-4 text-sm font-semibold text-[#1c2b24]">{title}</h4>
                    <p className="mt-1 text-[11px] text-[#9aa49f]">{description}</p>

                    <div className="my-3 border-t border-[#eceee9]" />

                    {id === "json" ? (
                        <button
                            type="button"
                            onClick={() => downloadJSON(EXPORT_DATA)}
                            className={actionClass}
                        >
                            {action}
                            <Download size={14} />
                        </button>
                    ) : (
                        <CSVLink
                            data={EXPORT_DATA}
                            headers={CSV_HEADERS}
                            filename="autowallet-data.csv"
                            className={actionClass}
                        >
                            {action}
                            <Download size={14} />
                        </CSVLink>
                    )}
                </div>
            ))}
        </div>
    );
}

export default function PrivacySettings() {

    return (

        <div className="space-y-5">
            <NavOverView
                header="Your data. Your control."
                paragraph="Manage, download, or remove your personal information."
                spanContent="03"
            />

            <section className="overflow-hidden rounded-2xl border border-[#e4e7e3] bg-white">

                {/* card header */}
                <CardHeader h="Export your data (GDPR)" p="Your financial information belongs to you. Always." Icon={Download}/>

                <div className="px-6 py-5">
                    <p className="text-xs text-[#4f5d55]">
                        Download a copy of your personal data, rules, envelopes, and payments.
                        Choose the format that works for you.
                    </p>

                    <ExportTitle />

                    <p className="mt-3 text-[10px] text-[#9aa49f]">
                        Preview exports contain only this session&apos;s sample data, not a live account.
                    </p>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between border-t border-[#eceee9] bg-[#fafaf7] px-6 py-3.5">
                    <p className="flex items-center gap-1.5 text-[11px] text-[#7a867f]">
                        <Lock size={12} /> Only you can download your data.
                    </p>
                    <span className="text-[10px] text-[#9aa49f]">Available anytime</span>
                </div>
            </section>

        </div>
    );
}