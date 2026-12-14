import { createFileRoute } from "@tanstack/react-router";
import WellnessHome from "@/components/wellness/WellnessHome";
import WellnessNavigation from "@/components/wellness/WellnessNavigation";

export const Route = createFileRoute("/_site/wellness-studio")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Wellness · ChangeGrows" },
      { name: "description", content: "Guided meditation, breathwork, soundscapes and daily wellbeing practices." },
    ],
  }),
  component: WellnessStudioPage,
});

function WellnessStudioPage() {
  return (
    <>
      <WellnessNavigation />
      <WellnessHome />
    </>
  );
}