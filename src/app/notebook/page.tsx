import type { Metadata } from "next";
import { Notebook } from "@/components/Notebook";

export const metadata: Metadata = {
  title: "Notebook",
  description:
    "Every artifact you earn on Bench, with the rule, a worked example, the related lesson, and a drill prompt. Stored in your browser.",
  alternates: { canonical: "/notebook" },
};

export default function NotebookPage() {
  return <Notebook />;
}
