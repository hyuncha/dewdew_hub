import { useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useParams, Link } from "wouter";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowLeft, Zap, Shield, Users, Star, Clock, Globe } from "lucide-react";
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

const featuresMap: Record<string, { icon: typeof Zap; title: string; description: string }[]> = {
  ktown: [
    { icon: Globe, title: "Community Hub", description: "Connect with Korean businesses and cultural events in your area." },
    { icon: Users, title: "Local Network", description: "Build relationships with local vendors and service providers." },
    { icon: Star, title: "Authentic Experience", description: "Discover authentic Korean cuisine, culture, and services." },
  ],
  comcleaners: [
    { icon: Shield, title: "Professional Grade", description: "Industrial-strength cleaning for commercial spaces." },
    { icon: Clock, title: "Flexible Scheduling", description: "24/7 availability to fit your business hours." },
    { icon: Zap, title: "Fast Turnaround", description: "Efficient service that minimizes business disruption." },
  ],
  music: [
    { icon: Star, title: "Expert Instructors", description: "Learn from industry professionals with decades of experience." },
    { icon: Zap, title: "State-of-the-Art Studio", description: "Access to professional recording equipment and facilities." },
    { icon: Users, title: "Community Events", description: "Regular performances and networking opportunities." },
  ],
  tech: [
    { icon: Shield, title: "Enterprise Security", description: "Bank-level security for all your digital assets." },
    { icon: Globe, title: "Global Scale", description: "Infrastructure that grows with your business worldwide." },
    { icon: Zap, title: "Rapid Development", description: "Agile methodologies for faster time-to-market." },
  ],
  culinary: [
    { icon: Star, title: "Gourmet Quality", description: "Premium ingredients and techniques from master chefs." },
    { icon: Users, title: "Custom Catering", description: "Personalized menus for any occasion or dietary need." },
    { icon: Clock, title: "Fresh Daily", description: "All dishes prepared fresh with locally-sourced ingredients." },
  ],
  strategy: [
    { icon: Globe, title: "Market Expansion", description: "Strategic planning for entering new markets." },
    { icon: Shield, title: "Risk Management", description: "Comprehensive assessment and mitigation strategies." },
    { icon: Zap, title: "Growth Acceleration", description: "Data-driven strategies for rapid business growth." },
  ],
};

const faqsMap: Record<string, { question: string; answer: string }[]> = {
  default: [
    { question: "How do I get started?", answer: "Simply reach out through our contact form or call us directly. We'll schedule a free consultation to understand your needs." },
    { question: "What are your service hours?", answer: "We operate Monday through Friday, 9 AM to 6 PM. Emergency services are available 24/7 for premium clients." },
    { question: "Do you offer custom solutions?", answer: "Absolutely! We specialize in tailoring our services to meet your specific requirements and budget." },
    { question: "What areas do you serve?", answer: "We currently serve the greater metropolitan area with plans to expand nationwide." },
  ],
};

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
        <div className="animate-pulse text-muted-foreground">Loading...</div>
      </div>
    );
  }

  if (!landing) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 pt-16" data-testid="notfound-landing">
        <h1 className="text-2xl font-bold">Page Not Found</h1>
        <p className="text-muted-foreground">The landing page you're looking for doesn't exist.</p>
        <Link href="/">
          <Button data-testid="button-go-home">
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Home
          </Button>
        </Link>
      </div>
    );
  }

  const heroImage = imageMap[landing.slug] || ktownImage;
  const features = featuresMap[landing.slug] || featuresMap.ktown;
  const faqs = faqsMap[landing.slug] || faqsMap.default;

  return (
    <div className="min-h-screen pt-16">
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
            <span>Back to Hub</span>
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
            Why Choose Us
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
            Frequently Asked Questions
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
            Ready to Get Started?
          </h2>
          <p className="text-lg md:text-xl mb-8 opacity-90">
            Contact us today to learn more about our services.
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
                  Explore More
                </Button>
              </Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
