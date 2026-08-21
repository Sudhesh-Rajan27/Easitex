import React, { useEffect, useState } from "react";
import { PublicNavbar } from "../../components/layout/PublicNavbar";
import { PublicFooter } from "../../components/layout/PublicFooter";
import { marketingService } from "../../services/marketingService";
import type { NewsItem, PressRelease, SocialLinks } from "../../services/marketingService";
import { Newspaper, Eye, ExternalLink } from "lucide-react";

export const NewsPage: React.FC = () => {
  const [news, setNews] = useState<NewsItem[]>([]);
  const [mostRead, setMostRead] = useState<NewsItem[]>([]);
  const [pressReleases, setPressReleases] = useState<PressRelease[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinks | null>(null);

  useEffect(() => {
    marketingService.getPublicNews().then(setNews).catch(console.error);
    marketingService.getPublicNewsMostRead().then(setMostRead).catch(console.error);
    marketingService.getPublicPressReleases().then(setPressReleases).catch(console.error);
    marketingService.getPublicSocialLinks().then(setSocialLinks).catch(console.error);
  }, []);

  const handleNewsClick = (id: string, url: string) => {
    marketingService.incrementNewsView(id).catch(console.error);
    if (url) {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  const whatsAppUrl = socialLinks?.whatsAppCommunity || "";

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] font-sans-ui flex flex-col justify-between">
      <PublicNavbar whatsAppUrl={whatsAppUrl} />

      <main className="pt-28 pb-20 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-16 w-full flex-grow">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Industry Radar & Press</span>
          <h1 className="font-serif-display text-3xl sm:text-5xl text-[var(--ink)]">News & Press Releases</h1>
          <p className="text-xs sm:text-sm text-[#5a6e5c]">
            Stay updated on global textile environmental regulations, ESPR enforcement updates, and official EasiTex announcements.
          </p>
        </div>

        {/* Layout Grid: Main News + Most Read Sidebar */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          {/* Main News Items */}
          <div className="lg:col-span-8 space-y-6">
            <h2 className="font-serif-display text-2xl text-[var(--ink)] flex items-center gap-2">
              <Newspaper className="w-5 h-5 text-[var(--gold)]" /> Latest Industry News
            </h2>

            <div className="space-y-4">
              {news.map((item) => (
                <div
                  key={item._id}
                  onClick={() => handleNewsClick(item._id, item.sourceUrl)}
                  className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-3 shadow-2xs hover:border-[var(--gold)] cursor-pointer transition-colors"
                >
                  <div className="flex items-center justify-between text-[10px] text-[#5a6e5c]">
                    <span className="font-bold text-[var(--sage)]">{item.sourceName}</span>
                    <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {item.viewCount} views</span>
                  </div>
                  <h3 className="font-serif-display text-lg text-[var(--ink)] hover:text-[var(--gold)] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#5a6e5c] leading-relaxed">{item.summary}</p>
                  {item.aiSummary && (
                    <div className="p-3 bg-[var(--cream)] rounded text-[11px] text-[#4a5c4c] border border-[var(--border-dk)] italic">
                      🤖 AI Summary: {item.aiSummary}
                    </div>
                  )}
                  <div className="pt-2 flex items-center justify-between text-xs text-[#5a6e5c]">
                    <span className="text-[10px] text-[#8a9e8c]">{new Date(item.publishedDate || Date.now()).toLocaleDateString()}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-[var(--ink)] hover:text-[var(--gold)]">
                      Read Original Source <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Sidebar: Most Read */}
          <div className="lg:col-span-4 space-y-6">
            <div className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-4 shadow-2xs sticky top-24">
              <h3 className="font-serif-display text-xl text-[var(--ink)] border-b border-[var(--border-dk)] pb-3">
                🔥 Most Read News
              </h3>
              <div className="space-y-4">
                {mostRead.slice(0, 5).map((item, idx) => (
                  <div
                    key={item._id}
                    onClick={() => handleNewsClick(item._id, item.sourceUrl)}
                    className="flex gap-3 cursor-pointer group"
                  >
                    <span className="font-serif-display font-bold text-xl text-[var(--gold)] shrink-0 w-6">
                      0{idx + 1}
                    </span>
                    <div className="space-y-1">
                      <h4 className="font-serif-display text-xs text-[var(--ink)] group-hover:text-[var(--gold)] transition-colors line-clamp-2">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-2 text-[10px] text-[#8a9e8c]">
                        <span>{item.sourceName}</span>
                        <span>•</span>
                        <span>{item.viewCount} views</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Press Releases Section */}
        {pressReleases.length > 0 && (
          <div className="pt-8 space-y-6 border-t border-[var(--border-dk)]">
            <h2 className="font-serif-display text-2xl text-[var(--ink)]">Official Press Releases</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {pressReleases.map((pr) => (
                <div key={pr._id} className="p-6 bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-3 shadow-2xs">
                  <span className="text-[10px] font-bold text-[#8a9e8c] uppercase">{new Date(pr.publicationDate).toLocaleDateString()}</span>
                  <h3 className="font-serif-display text-lg text-[var(--ink)]">{pr.title}</h3>
                  <p className="text-xs text-[#5a6e5c] leading-relaxed">{pr.summary}</p>
                </div>
              ))}
            </div>
          </div>
        )}
      </main>

      <PublicFooter socialLinks={socialLinks} />
    </div>
  );
};
