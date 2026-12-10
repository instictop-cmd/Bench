import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { StudioPlayer } from "@/components/StudioPlayer";
import { studioForTrack } from "@/game/studio";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ track: string }>;
}): Promise<Metadata> {
  const { track } = await params;

  const studio = studioForTrack(track as never);
  if (!studio) return { title: "The Studio" };

  return {
    title: studio.title,
    description: studio.goal,
    alternates: { canonical: `/studio/${studio.track}` },
  };
}

export default async function StudioPage({
  params,
}: {
  params: Promise<{ track: string }>;
}) {
  const { track } = await params;

  const studio = studioForTrack(track as never);
  if (!studio) notFound();

  return <StudioPlayer key={studio.id} studio={studio} />;
}
