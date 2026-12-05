import { PublicShell } from "@/components/public/pages/Shell";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <PublicShell lang="en">{children}</PublicShell>;
}
