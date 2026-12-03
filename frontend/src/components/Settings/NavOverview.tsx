
export function NavOverView({header, paragraph, spanContent} : {header: string, paragraph: string, spanContent: string}) {
    return (
        /* Account overview */
        <div className="flex items-end justify-between">
            <div>
                <h1 className="text-base font-semibold text-[#1c2b24]">{header}</h1>
                <p className="mt-1 text-xs text-[#7a867f]">
                    {paragraph}
                </p>
            </div>

            <span className="text-[10px] font-semibold tracking-widest text-[#1c2b24]">
                {spanContent} <span className="text-[#b5bdb8]">/ 04</span>
            </span>
        </div>
    );
}