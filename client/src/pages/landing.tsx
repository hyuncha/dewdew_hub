import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, Zap, Shield, Users, Star, Clock, Globe } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { SEO } from "@/components/seo";
import type { Landing, Project } from "@shared/schema";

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

type FeatureTranslations = {
  communityHub: string;
  communityHubDesc: string;
  localNetwork: string;
  localNetworkDesc: string;
  authenticExperience: string;
  authenticExperienceDesc: string;
  professionalGrade: string;
  professionalGradeDesc: string;
  flexibleScheduling: string;
  flexibleSchedulingDesc: string;
  fastTurnaround: string;
  fastTurnaroundDesc: string;
  expertInstructors: string;
  expertInstructorsDesc: string;
  stateOfTheArtStudio: string;
  stateOfTheArtStudioDesc: string;
  communityEvents: string;
  communityEventsDesc: string;
  enterpriseSecurity: string;
  enterpriseSecurityDesc: string;
  globalScale: string;
  globalScaleDesc: string;
  rapidDevelopment: string;
  rapidDevelopmentDesc: string;
  gourmetQuality: string;
  gourmetQualityDesc: string;
  customCatering: string;
  customCateringDesc: string;
  freshDaily: string;
  freshDailyDesc: string;
  marketExpansion: string;
  marketExpansionDesc: string;
  riskManagement: string;
  riskManagementDesc: string;
  growthAcceleration: string;
  growthAccelerationDesc: string;
};

type FaqTranslations = {
  howToGetStarted: string;
  howToGetStartedAnswer: string;
  serviceHours: string;
  serviceHoursAnswer: string;
  customSolutions: string;
  customSolutionsAnswer: string;
  areasServed: string;
  areasServedAnswer: string;
};

function getFeaturesForSlug(slug: string, features: FeatureTranslations): { icon: typeof Zap; title: string; description: string }[] {
  const featuresConfig: Record<string, { icon: typeof Zap; titleKey: keyof FeatureTranslations; descKey: keyof FeatureTranslations }[]> = {
    ktown: [
      { icon: Globe, titleKey: "communityHub", descKey: "communityHubDesc" },
      { icon: Users, titleKey: "localNetwork", descKey: "localNetworkDesc" },
      { icon: Star, titleKey: "authenticExperience", descKey: "authenticExperienceDesc" },
    ],
    comcleaners: [
      { icon: Shield, titleKey: "professionalGrade", descKey: "professionalGradeDesc" },
      { icon: Clock, titleKey: "flexibleScheduling", descKey: "flexibleSchedulingDesc" },
      { icon: Zap, titleKey: "fastTurnaround", descKey: "fastTurnaroundDesc" },
    ],
    music: [
      { icon: Star, titleKey: "expertInstructors", descKey: "expertInstructorsDesc" },
      { icon: Zap, titleKey: "stateOfTheArtStudio", descKey: "stateOfTheArtStudioDesc" },
      { icon: Users, titleKey: "communityEvents", descKey: "communityEventsDesc" },
    ],
    tech: [
      { icon: Shield, titleKey: "enterpriseSecurity", descKey: "enterpriseSecurityDesc" },
      { icon: Globe, titleKey: "globalScale", descKey: "globalScaleDesc" },
      { icon: Zap, titleKey: "rapidDevelopment", descKey: "rapidDevelopmentDesc" },
    ],
    culinary: [
      { icon: Star, titleKey: "gourmetQuality", descKey: "gourmetQualityDesc" },
      { icon: Users, titleKey: "customCatering", descKey: "customCateringDesc" },
      { icon: Clock, titleKey: "freshDaily", descKey: "freshDailyDesc" },
    ],
    strategy: [
      { icon: Globe, titleKey: "marketExpansion", descKey: "marketExpansionDesc" },
      { icon: Shield, titleKey: "riskManagement", descKey: "riskManagementDesc" },
      { icon: Zap, titleKey: "growthAcceleration", descKey: "growthAccelerationDesc" },
    ],
  };

  const config = featuresConfig[slug] || featuresConfig.ktown;
  return config.map(({ icon, titleKey, descKey }) => ({
    icon,
    title: features[titleKey],
    description: features[descKey],
  }));
}

function getFaqs(faq: FaqTranslations): { question: string; answer: string }[] {
  return [
    { question: faq.howToGetStarted, answer: faq.howToGetStartedAnswer },
    { question: faq.serviceHours, answer: faq.serviceHoursAnswer },
    { question: faq.customSolutions, answer: faq.customSolutionsAnswer },
    { question: faq.areasServed, answer: faq.areasServedAnswer },
  ];
}

function trackEvent(eventType: string, landingSlug?: string, landingId?: string, projectId?: string) {
  const sessionId = sessionStorage.getItem('sessionId') || (() => {
    const id = Math.random().toString(36).substring(2);
    sessionStorage.setItem('sessionId', id);
    return id;
  })();
  
  fetch('/api/analytics/track', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      eventType,
      landingSlug,
      landingId,
      projectId,
      sessionId,
      userAgent: navigator.userAgent,
      referrer: document.referrer,
    }),
  }).catch(() => {});
}

export default function LandingPage() {
  const { slug } = useParams<{ slug: string }>();
  const { t } = useI18n();

  const { data: landing, isLoading } = useQuery<Landing>({
    queryKey: ["/api/landings/slug", slug],
    queryFn: async () => {
      const res = await fetch(`/api/landings/slug/${slug}`);
      if (!res.ok) throw new Error("Landing not found");
      return res.json();
    },
    enabled: !!slug,
  });

  const { data: projects = [] } = useQuery<Project[]>({
    queryKey: ["/api/landings", landing?.id, "projects"],
    queryFn: async () => {
      const res = await fetch(`/api/landings/${landing!.id}/projects`);
      return res.json();
    },
    enabled: !!landing?.id,
  });

  useEffect(() => {
    if (landing) {
      trackEvent('page_view', landing.slug, landing.id);
    }
  }, [landing?.id, landing?.slug]);

  const handleCtaClick = (projectId?: string) => {
    if (landing) {
      trackEvent('cta_click', landing.slug, landing.id, projectId);
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-16" data-testid="loading-landing">
        <div className="animate-pulse text-muted-foreground">{t.common.loading}</div>
      </div>
    );
  }

  if (!landing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 pt-16" data-testid="notfound-landing">
        <h1 className="text-2xl font-bold">{t.common.pageNotFound}</h1>
        <p className="text-muted-foreground">{t.common.pageNotFoundDesc}</p>
        <Link href="/">
          <Button data-testid="button-go-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            {t.common.backToHome}
          </Button>
        </Link>
      </div>
    );
  }

  const heroImage = imageMap[landing.slug] || ktownImage;
  const features = getFeaturesForSlug(landing.slug, t.features);
  const faqs = getFaqs(t.faq);

  return (
    <div className="min-h-screen pt-16">
      <SEO 
        title={landing.title}
        description={landing.summary || undefined}
        ogImage={heroImage}
        canonicalUrl={`${window.location.origin}/${landing.slug}`}
      />
      <section 
        className="relative min-h-[60vh] flex items-center justify-center"
        data-testid="section-hero"
      >
        <div 
          className="absolute inset-0"
          style={{
            backgroundImage: `url(${heroImage})`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/40 to-black/30" />
        
        <div className="relative z-10 max-w-4xl mx-auto px-4 md:px-6 text-center text-white py-16">
          <Link href="/" className="inline-flex items-center gap-2 text-white/80 hover:text-white mb-8 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            <span>{t.landing.backToHub}</span>
          </Link>
          <h1 
            className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 tracking-tight"
            data-testid="text-hero-title"
          >
            {landing.title}
          </h1>
          <p 
            className="text-lg md:text-xl text-white/90 max-w-2xl mx-auto"
            data-testid="text-hero-summary"
          >
            {landing.summary}
          </p>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-background" data-testid="section-features">
        <div className="max-w-7xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            {t.landing.whyChooseUs}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="border-none shadow-none bg-card" data-testid={`card-feature-${index}`}>
                <CardContent className="pt-6">
                  <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-4">
                    <feature.icon className="h-6 w-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {landing.content && (
        <section className="py-16 md:py-24 bg-muted/50" data-testid="section-content">
          <div className="max-w-3xl mx-auto px-4 md:px-6">
            <div className="prose prose-lg dark:prose-invert max-w-none">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {landing.content}
              </ReactMarkdown>
            </div>
          </div>
        </section>
      )}

      <section className="py-16 md:py-24 bg-background" data-testid="section-faq">
        <div className="max-w-3xl mx-auto px-4 md:px-6">
          <h2 className="text-3xl md:text-4xl font-bold text-center mb-12">
            {t.landing.faq}
          </h2>
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} data-testid={`faq-item-${index}`}>
                <AccordionTrigger className="text-left">{faq.question}</AccordionTrigger>
                <AccordionContent>{faq.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      <section className="py-16 md:py-24 bg-primary text-primary-foreground" data-testid="section-cta">
        <div className="max-w-4xl mx-auto px-4 md:px-6 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            {t.landing.readyToStart}
          </h2>
          <p className="text-lg md:text-xl mb-8 opacity-90">
            {t.landing.contactUs}
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            {projects.length > 0 ? (
              projects.map((project) => (
                <a 
                  key={project.id} 
                  href={project.url || "#"} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  onClick={() => handleCtaClick(project.id)}
                  data-testid={`button-project-${project.id}`}
                >
                  <Button variant="secondary" size="lg">
                    {project.name}
                  </Button>
                </a>
              ))
            ) : (
              <Link href="/" onClick={() => handleCtaClick()}>
                <Button variant="secondary" size="lg" data-testid="button-explore-more">
                  {t.landing.exploreMore}
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
