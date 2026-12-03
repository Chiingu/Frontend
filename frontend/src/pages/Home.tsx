import SummaryCard from "../components/home/SummaryCard/SummaryCard";
import TryAPaymentCard from "../components/home/TryAPaymentCard/TryAPaymentCard";
import RecentPaymentsCard from "../components/home/RecentPaymentsCard/RecentPaymentsCard";

export default function Home() {
  return (
    <div className="flex flex-col gap-4">
      <SummaryCard />
      <div className="grid gap-4 xl:grid-cols-5">
        <TryAPaymentCard className="xl:col-span-3" />
        <RecentPaymentsCard className="xl:col-span-2" />
      </div>
    </div>
  );
}
