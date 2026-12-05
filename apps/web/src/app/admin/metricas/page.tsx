import { requireSuperAdmin } from "../access";
import { MetricsDemo } from "../metrics-demo";
export default async function AdminMetricsPage() { await requireSuperAdmin(); return <MetricsDemo />; }
