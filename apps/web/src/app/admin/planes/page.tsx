import { requireSuperAdmin } from "../access";
import { PlansDemo } from "../plans-demo";
export default async function AdminPlansPage() { await requireSuperAdmin(); return <PlansDemo />; }
