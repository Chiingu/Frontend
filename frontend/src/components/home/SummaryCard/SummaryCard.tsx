import Card from "../../Card";
import BottomRow from "./BottomRow/BottomRow";
import StatsGrid from "./StatsGrid/StatsGrid";
import TopRow from "./TopRow/TopRow";

export default function SummaryCard() {
  return (
    <Card className="flex flex-col gap-6 p-6 sm:p-8">
      <TopRow />
      <StatsGrid />
      <BottomRow/>
    </Card>
  );
}
