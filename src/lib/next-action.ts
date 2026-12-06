import {
  courseForRank,
  rankBoss,
  rankComplete,
  rankUnlocked,
  studioComplete,
  studioUnlocked,
} from "@/game/course";
import { RANKS, type RankId } from "@/game/types";
import type { StudioTrack } from "@/game/studio";

export type NextAction =
  | {
      kind: "lesson";
      href: string;
      label: string;
      title: string;
      rank: RankId;
    }
  | {
      kind: "boss";
      href: string;
      label: string;
      title: string;
      rank: RankId;
    }
  | {
      kind: "studio";
      href: string;
      label: string;
      title: string;
      track: StudioTrack;
    }
  | {
      kind: "complete";
      href: string;
      label: string;
      title: string;
    };

/**
 * One answer to "what do I do next?" for the campus CTA, the resume card and
 * progress messages. The order is: finish the current rank, pass its boss,
 * then take a studio. Applied tasks are optional and never block this path.
 */
export function getNextAction(completed: string[]): NextAction {
  for (const rank of RANKS) {
    if (!rankUnlocked(rank.id, completed)) break;

    const next = courseForRank(rank.id).find(
      (item) => !completed.includes(item.id),
    );

    if (next) {
      return {
        kind: "lesson",
        href: next.href,
        label: `Continue · ${next.title}`,
        title: next.title,
        rank: rank.id,
      };
    }

    const boss = rankBoss(rank.id);
    if (boss && !completed.includes(boss.id)) {
      return {
        kind: "boss",
        href: `/boss/${boss.id}`,
        label: `Boss trial · ${boss.title}`,
        title: boss.title,
        rank: rank.id,
      };
    }

    if (!rankComplete(rank.id, completed)) {
      return {
        kind: "lesson",
        href: courseForRank(rank.id)[0]?.href ?? "/campus",
        label: `Continue · ${rank.name}`,
        title: rank.name,
        rank: rank.id,
      };
    }
  }

  if (studioUnlocked("operator", completed) && !studioComplete("operator", completed)) {
    return {
      kind: "studio",
      href: "/studio/operator",
      label: "Enter · The Operator Studio",
      title: "The Operator Studio",
      track: "operator",
    };
  }

  if (studioUnlocked("builder", completed) && !studioComplete("builder", completed)) {
    return {
      kind: "studio",
      href: "/studio/builder",
      label: "Enter · The Builder Studio",
      title: "The Builder Studio",
      track: "builder",
    };
  }

  return {
    kind: "complete",
    href: "/complete",
    label: "Course complete",
    title: "You shipped the course",
  };
}
