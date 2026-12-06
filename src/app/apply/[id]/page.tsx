import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { appliedTaskById } from "@/game/applied";
import { AppliedPlayer } from "@/components/AppliedPlayer";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const task = appliedTaskById(id);

  if (!task) return { title: "Field Application" };

  return {
    title: task.title,
    description: task.goal,
    alternates: { canonical: `/apply/${task.id}` },
  };
}

export default async function ApplyPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const task = appliedTaskById(id);
  if (!task) notFound();

  return <AppliedPlayer task={task} />;
}
