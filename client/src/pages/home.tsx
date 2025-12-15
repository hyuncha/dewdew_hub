import { useState, useEffect, useCallback } from "react";
import { useQuery } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight, Play, Pause } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SEO } from "@/components/seo";
import type { Landing } from "@shared/schema";

import ktownImage from "@assets/generated_images/korean_town_business_district.png";
import comcleanersImage from "@assets/generated_images/commercial_cleaning_services.png";
import musicImage from "@assets/generated_images/music_studio_production.png";
import techImage from "@assets/generated_images/tech_consulting_office.png";
import culinaryImage from "@assets/generated_images/culinary_business_kitchen.png";
import strategyImage from "@assets/generated_images/business_consulting_boardroom.png";

const imageMap: Record<string, string> = {
  ktown: ktownImage,
  comcleaners: comcleanersImage,
  music: musicImage,
  tech: techImage,
  culinary: culinaryImage,
  strategy: strategyImage,
};

function getHeroImage(landing: Landing): string {
  return imageMap[landing.slug] || ktownImage;
}

export default function Home() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const [progress, setProgress] = useState(0);
  const { t } = useI18n();

  const { data: landings = [], isLoading } = useQuery<Landing[]>({
    queryKey: ["/api/landings"],
  });

  const goToNext = useCallback(() => {
    if (landings.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % landings.length);
    setProgress(0);
  }, [landings.length]);

  const goToPrev = useCallback(() => {
    if (landings.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + landings.length) % landings.length);
    setProgress(0);
  }, [landings.length]);

  const goToSlide = useCallback((index: number) => {
    setCurrentIndex(index);
    setProgress(0);
    setIsAutoPlay(false);
  }, []);

  useEffect(() => {
    if (!isAutoPlay || landings.length === 0) return;

    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          goToNext();
          return 0;
        }
        return prev + (100 / 300);
      });
    }, 100);

    return () => clearInterval(progressInterval);
  }, [isAutoPlay, landings.length, goToNext]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowLeft") {
        goToPrev();
        setIsAutoPlay(false);
      } else if (e.key === "ArrowRight") {
        goToNext();
        setIsAutoPlay(false);
      } else if (e.key === " ") {
        e.preventDefault();
        setIsAutoPlay((prev) => !prev);
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [goToNext, goToPrev]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" data-testid="loading-home">
        <div className="animate-pulse text-muted-foreground">{t.common.loading}</div>
      </div>
    );
  }

  if (landings.length === 0) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 pt-16" data-testid="empty-home">
        <h1 className="text-2xl font-bold">{t.common.welcomeTitle}</h1>
        <p className="text-muted-foreground">{t.common.noLandings}</p>
        <Button onClick={() => fetch("/api/admin/seed", { method: "POST", credentials: "include" }).then(() => window.location.reload())} data-testid="button-seed">
          {t.common.initializeData}
        </Button>
      </div>
    );
  }

  const currentLanding = landings[currentIndex];
  const heroImage = getHeroImage(currentLanding);

  return (
    <div className="relative min-h-screen pt-16">
      <SEO 
        title={t.home.heroTitle}
        description={t.home.heroSubtitle}
        canonicalUrl={window.location.origin}
      />
      <div 
        className="relative min-h-[calc(100vh-4rem)] flex items-center justify-center overflow-hidden"
        role="region"
        aria-label="Business carousel"
        aria-roledescription="carousel"
      >
        <div 
          className="absolute inset-0 transition-opacity duration-500"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
          data-testid={`carousel-image-${currentLanding.slug}`}
        />
        
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/30 to-black/20" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 text-center text-white">
          <h1 
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 tracking-tight"
            data-testid="text-landing-title"
          >
            {currentLanding.title}
          </h1>
          <p 
            className="text-lg md:text-xl lg:text-2xl mb-8 text-white/90 max-w-2xl mx-auto"
            data-testid="text-landing-summary"
          >
            {currentLanding.summary}
          </p>
          <Link href={`/${currentLanding.slug}`}>
            <Button 
              size="lg" 
              className="bg-white text-black hover:bg-white/90 border-white"
              data-testid="button-view-details"
            >
              {t.home.exploreButton}
            </Button>
          </Link>
        </div>

        <Button
          variant="ghost"
          size="icon"
          className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white border-none"
          onClick={() => { goToPrev(); setIsAutoPlay(false); }}
          aria-label="Previous slide"
          data-testid="button-prev"
        >
          <ChevronLeft className="h-6 w-6" />
        </Button>

        <Button
          variant="ghost"
          size="icon"
          className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 bg-white/10 backdrop-blur-md hover:bg-white/20 text-white border-none"
          onClick={() => { goToNext(); setIsAutoPlay(false); }}
          aria-label="Next slide"
          data-testid="button-next"
        >
          <ChevronRight className="h-6 w-6" />
        </Button>

        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex items-center gap-4">
          <div className="flex gap-2" role="tablist" aria-label="Slide navigation">
            {landings.map((landing, index) => (
              <button
                key={landing.id}
                onClick={() => goToSlide(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  index === currentIndex
                    ? "bg-white scale-125"
                    : "bg-white/50 hover:bg-white/70"
                }`}
                role="tab"
                aria-selected={index === currentIndex}
                aria-label={`Go to ${landing.title}`}
                data-testid={`dot-${index}`}
              />
            ))}
          </div>

          <Button
            variant="ghost"
            size="icon"
            className="bg-white/10 backdrop-blur-md hover:bg-white/20 text-white border-none"
            onClick={() => setIsAutoPlay((prev) => !prev)}
            aria-label={isAutoPlay ? "Pause auto-play" : "Resume auto-play"}
            data-testid="button-autoplay"
          >
            {isAutoPlay ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
          </Button>
        </div>

        {isAutoPlay && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20">
            <div
              className="h-full bg-white transition-all duration-100"
              style={{ width: `${progress}%` }}
              data-testid="progress-bar"
            />
          </div>
        )}
      </div>
    </div>
  );
}
