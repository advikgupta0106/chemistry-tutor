import PageShell from "@/components/PageShell";
import ClassSelectionModal from "@/components/ClassSelectionModal";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <PageShell>
      {children}
      <ClassSelectionModal />
    </PageShell>
  );
}
