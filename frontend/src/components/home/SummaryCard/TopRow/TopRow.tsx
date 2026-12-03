import RibChip from "./RibChip";
import { useProfile } from "../../../../lib/profile";

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  weekday: "long",
  day: "numeric",
  month: "long",
});

function greeting(hour = new Date().getHours()) {
  if (hour < 12) return "Good morning";
  if (hour < 18) return "Good afternoon";
  return "Good evening";
}

export default function TopRow() {
  const { profile } = useProfile();
  const { firstName, accountLast4 } = profile;

  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex flex-col">
        <p className="text-sm font-medium text-muted">
          {dateFormat.format(new Date())}
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-ink sm:text-3xl">
          {greeting()}
          {firstName && `, ${firstName}`}
        </h1>
      </div>

      {accountLast4 && <RibChip rib={accountLast4} />}
    </div>
  );
}
