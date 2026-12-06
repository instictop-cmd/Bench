import type { Metadata } from "next";
import { InstallPage } from "@/components/InstallPage";

export const metadata: Metadata = {
  title: "Install the app",
  description:
    "Install Bench on Android, iPhone, iPad, Chrome or Edge. Share → Add to Home Screen on iPhone; Chrome menu → Install app on Android.",
  alternates: { canonical: "/install" },
};

export default function InstallRoute() {
  return <InstallPage />;
}
