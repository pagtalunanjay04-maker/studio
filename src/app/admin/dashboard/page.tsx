import { DashboardClient } from "@/components/admin/dashboard/DashboardClient";
import { StockAlerts } from "@/components/admin/dashboard/StockAlerts";

export default function DashboardPage() {
    return (
        <>
            <DashboardClient />
            <div className="p-4 md:p-8 pt-0 md:pt-0">
                <StockAlerts />
            </div>
        </>
    );
}
