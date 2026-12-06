import type { Metadata } from "next";
import { CourseComplete } from "@/components/CourseComplete";

export const metadata: Metadata = {
  title: "Course complete",
  description:
    "Nine ranks, forty-five lessons, nine trials, two studios, and nine field kits. The Bench course is complete.",
  alternates: { canonical: "/complete" },
};

export default function CompletePage() {
  return <CourseComplete />;
}
