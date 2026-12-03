import { type LucideIcon } from "lucide-react"
type cardHeader = {
    h: string,
    p: string,
    Icon: LucideIcon,
}
export default function CardHeader({h, p, Icon} : cardHeader) {
    return (
        <div className="flex items-center gap-3 px-6 pt-6">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#dfe6dc] bg-[#f1f5ee] text-[#4b6b5a]">
                <Icon size={16} />
            </div>
            <div>
                <h3 className="text-sm font-semibold text-[#1c2b24]">{h}</h3>
                <p className="text-xs text-[#7a867f]">{p}</p>
            </div>
        </div>
    );
}