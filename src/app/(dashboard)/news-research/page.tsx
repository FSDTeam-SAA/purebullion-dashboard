import { NewsResearchView } from "@/components/news-research/NewsResearchView";

export const metadata = { title: "News & Research · Pure Bullion" };

export default function Page() {
  return (
    <div className="pb-theme">
      <NewsResearchView />
    </div>
  );
}
