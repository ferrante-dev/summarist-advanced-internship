import ReaderShell from "@/components/ReaderShell";

import "./reader.css";

export default function Layout({ children }: { children: React.ReactNode }) {
  return <ReaderShell>{children}</ReaderShell>;
}
