import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { currLessonById } from "@/game/curriculum";
import { VisualLabPlayer } from "@/components/VisualLabPlayer";
import { CodeLabPlayer } from "@/components/CodeLabPlayer";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const lesson = currLessonById(id);

  if (!lesson) return { title: "Curriculum" };

  return {
    title: lesson.title,
    description: lesson.goal,
    alternates: { canonical: `/learn/${lesson.id}` },
  };
}

export default async function LearnPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const lesson = currLessonById(id);
  if (!lesson) notFound();

  return lesson.kind === "visual" ? (
    <VisualLabPlayer lesson={lesson} />
  ) : (
    <CodeLabPlayer lesson={lesson} />
  );
}
