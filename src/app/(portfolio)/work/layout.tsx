import { WorkAppBar } from "@/components/home/work-app-bar";
import "./work.css";

export default function WorkLayout({ children }: { children: React.ReactNode }) {
  return <><WorkAppBar />{children}</>;
}
