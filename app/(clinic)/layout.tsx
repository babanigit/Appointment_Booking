import AdminShell from "@/components/AdminShell";

export default function ClinicAdminLayout({ children }: { children: React.ReactNode }) {
  return <AdminShell>{children}</AdminShell>;
}
