import React, { useEffect, useState } from "react";
import { PublicNavbar } from "../../components/layout/PublicNavbar";
import { PublicFooter } from "../../components/layout/PublicFooter";
import { VideoModal } from "../../components/ui/VideoModal";
import { marketingService } from "../../services/marketingService";
import type { TutorialVideo, SocialLinks } from "../../services/marketingService";
import { Play, Video } from "lucide-react";

export const TutorialsPage: React.FC = () => {
  const [tutorials, setTutorials] = useState<TutorialVideo[]>([]);
  const [socialLinks, setSocialLinks] = useState<SocialLinks | null>(null);
  const [activeCategory, setActiveCategory] = useState<string>("ALL");
  const [activeVideo, setActiveVideo] = useState<{ id: string; title: string } | null>(null);

  useEffect(() => {
    marketingService.getPublicTutorials().then(setTutorials).catch(console.error);
    marketingService.getPublicSocialLinks().then(setSocialLinks).catch(console.error);
  }, []);

  const categories = ["ALL", "COMPLIANCE", "LCA", "DPP", "PACKAGING", "AI ASSISTANT", "GENERAL"];

  const filteredTutorials = activeCategory === "ALL"
    ? tutorials
    : tutorials.filter((t) => t.category?.toUpperCase() === activeCategory);

  const whatsAppUrl = socialLinks?.whatsAppCommunity || "";

  return (
    <div className="min-h-screen bg-[var(--cream)] text-[var(--ink)] font-sans-ui flex flex-col justify-between">
      <PublicNavbar whatsAppUrl={whatsAppUrl} />

      <main className="pt-28 pb-20 px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto space-y-12 w-full flex-grow">
        <div className="text-center max-w-3xl mx-auto space-y-3">
          <span className="text-xs font-bold uppercase tracking-widest text-[#5a6e5c]">Sustainability Masterclass</span>
          <h1 className="font-serif-display text-3xl sm:text-5xl text-[var(--ink)]">Video Tutorials</h1>
          <p className="text-xs sm:text-sm text-[#5a6e5c]">
            Learn step-by-step ESPR compliance workflows, LCA calculation methodologies, and DPP setup guides hosted on YouTube.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex flex-wrap items-center justify-center gap-2">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                activeCategory === cat
                  ? "bg-[var(--gold)] text-[var(--ink)] shadow-xs"
                  : "bg-white text-[var(--sage)] border border-[var(--border-dk)] hover:bg-[var(--cream)]"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Tutorials Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {filteredTutorials.length > 0 ? (
            filteredTutorials.map((tut) => (
              <div key={tut._id} className="bg-white border border-[var(--border-dk)] rounded-[var(--r-lg)] overflow-hidden shadow-2xs hover:shadow-md transition-shadow">
                <div
                  onClick={() => setActiveVideo({ id: tut.youtubeVideoId, title: tut.title })}
                  className="relative aspect-video bg-black/80 flex items-center justify-center group cursor-pointer"
                >
                  {tut.thumbnailUrl ? (
                    <img src={tut.thumbnailUrl} alt={tut.title} className="w-full h-full object-cover opacity-90 group-hover:opacity-75 transition-opacity" />
                  ) : (
                    <div className="w-full h-full bg-[var(--ink)] flex items-center justify-center" />
                  )}
                  <div className="absolute p-3 rounded-full bg-[var(--gold)] text-[var(--ink)] shadow-lg group-hover:scale-110 transition-transform">
                    <Play className="w-6 h-6 fill-[var(--ink)]" />
                  </div>
                </div>
                <div className="p-4 space-y-2">
                  <div className="flex items-center justify-between text-[10px] text-[#5a6e5c]">
                    <span className="font-bold uppercase tracking-wider text-[var(--sage)]">{tut.category}</span>
                    {tut.duration && <span>{tut.duration}</span>}
                  </div>
                  <h4 className="font-serif-display text-base text-[var(--ink)]">{tut.title}</h4>
                  <p className="text-xs text-[#5a6e5c] line-clamp-2">{tut.description}</p>
                  <button
                    onClick={() => setActiveVideo({ id: tut.youtubeVideoId, title: tut.title })}
                    className="pt-2 inline-flex items-center gap-1 text-xs font-semibold text-[var(--ink)] hover:text-[var(--gold)] cursor-pointer"
                  >
                    Watch Tutorial Video <Play className="w-3.5 h-3.5 fill-current" />
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center p-12 bg-white border border-dashed border-[var(--border-dk)] rounded-[var(--r-lg)] space-y-2">
              <Video className="w-12 h-12 text-[var(--sage)] mx-auto opacity-50" />
              <h3 className="font-serif-display text-lg text-[var(--ink)]">No tutorials found in "{activeCategory}"</h3>
              <p className="text-xs text-[#5a6e5c]">Select another category to view EasiTex video masterclasses.</p>
            </div>
          )}
        </div>
      </main>

      <PublicFooter socialLinks={socialLinks} />

      {activeVideo && (
        <VideoModal
          isOpen={Boolean(activeVideo)}
          onClose={() => setActiveVideo(null)}
          title={activeVideo.title}
          youtubeVideoId={activeVideo.id}
        />
      )}
    </div>
  );
};
