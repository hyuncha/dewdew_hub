import { createContext, useContext, useState, useCallback } from "react";

export type Language = "en" | "ko" | "es-MX";

export const translations = {
  en: {
    nav: {
      home: "Home",
      about: "About",
      contact: "Contact",
      admin: "Admin",
    },
    home: {
      heroTitle: "Discover Our Business Solutions",
      heroSubtitle: "Explore our diverse portfolio of services across six specialized business models",
      exploreButton: "Explore",
      viewAllServices: "View All Services",
    },
    landing: {
      backToHub: "Back to Hub",
      whyChooseUs: "Why Choose Us",
      faq: "Frequently Asked Questions",
      readyToStart: "Ready to Get Started?",
      contactUs: "Contact us today to learn more about our services.",
      exploreMore: "Explore More",
    },
    faq: {
      howToGetStarted: "How do I get started?",
      howToGetStartedAnswer: "Simply reach out through our contact form or call us directly. We'll schedule a free consultation to understand your needs.",
      serviceHours: "What are your service hours?",
      serviceHoursAnswer: "We operate Monday through Friday, 9 AM to 6 PM. Emergency services are available 24/7 for premium clients.",
      customSolutions: "Do you offer custom solutions?",
      customSolutionsAnswer: "Absolutely! We specialize in tailoring our services to meet your specific requirements and budget.",
      areasServed: "What areas do you serve?",
      areasServedAnswer: "We currently serve the greater metropolitan area with plans to expand nationwide.",
    },
    features: {
      communityHub: "Community Hub",
      communityHubDesc: "Connect with Korean businesses and cultural events in your area.",
      localNetwork: "Local Network",
      localNetworkDesc: "Build relationships with local vendors and service providers.",
      authenticExperience: "Authentic Experience",
      authenticExperienceDesc: "Discover authentic Korean cuisine, culture, and services.",
      professionalGrade: "Professional Grade",
      professionalGradeDesc: "Industrial-strength cleaning for commercial spaces.",
      flexibleScheduling: "Flexible Scheduling",
      flexibleSchedulingDesc: "24/7 availability to fit your business hours.",
      fastTurnaround: "Fast Turnaround",
      fastTurnaroundDesc: "Efficient service that minimizes business disruption.",
      expertInstructors: "Expert Instructors",
      expertInstructorsDesc: "Learn from industry professionals with decades of experience.",
      stateOfTheArtStudio: "State-of-the-Art Studio",
      stateOfTheArtStudioDesc: "Access to professional recording equipment and facilities.",
      communityEvents: "Community Events",
      communityEventsDesc: "Regular performances and networking opportunities.",
      enterpriseSecurity: "Enterprise Security",
      enterpriseSecurityDesc: "Bank-level security for all your digital assets.",
      globalScale: "Global Scale",
      globalScaleDesc: "Infrastructure that grows with your business worldwide.",
      rapidDevelopment: "Rapid Development",
      rapidDevelopmentDesc: "Agile methodologies for faster time-to-market.",
      gourmetQuality: "Gourmet Quality",
      gourmetQualityDesc: "Premium ingredients and techniques from master chefs.",
      customCatering: "Custom Catering",
      customCateringDesc: "Personalized menus for any occasion or dietary need.",
      freshDaily: "Fresh Daily",
      freshDailyDesc: "All dishes prepared fresh with locally-sourced ingredients.",
      marketExpansion: "Market Expansion",
      marketExpansionDesc: "Strategic planning for entering new markets.",
      riskManagement: "Risk Management",
      riskManagementDesc: "Comprehensive assessment and mitigation strategies.",
      growthAcceleration: "Growth Acceleration",
      growthAccelerationDesc: "Data-driven strategies for rapid business growth.",
    },
    common: {
      loading: "Loading...",
      pageNotFound: "Page Not Found",
      pageNotFoundDesc: "The landing page you're looking for doesn't exist.",
      backToHome: "Back to Home",
      welcomeTitle: "Welcome to dewdew",
      noLandings: "No business landings available yet.",
      initializeData: "Initialize Sample Data",
      viewDetails: "View Details",
    },
    footer: {
      allRightsReserved: "All rights reserved",
    },
  },
  ko: {
    nav: {
      home: "홈",
      about: "소개",
      contact: "문의",
      admin: "관리자",
    },
    home: {
      heroTitle: "비즈니스 솔루션을 발견하세요",
      heroSubtitle: "6개의 전문 비즈니스 모델에 걸친 다양한 서비스 포트폴리오를 탐색하세요",
      exploreButton: "탐색",
      viewAllServices: "모든 서비스 보기",
    },
    landing: {
      backToHub: "허브로 돌아가기",
      whyChooseUs: "왜 저희를 선택해야 할까요",
      faq: "자주 묻는 질문",
      readyToStart: "시작할 준비가 되셨나요?",
      contactUs: "오늘 저희에게 연락하여 서비스에 대해 자세히 알아보세요.",
      exploreMore: "더 탐색하기",
    },
    faq: {
      howToGetStarted: "어떻게 시작하나요?",
      howToGetStartedAnswer: "문의 양식이나 전화로 연락해 주세요. 무료 상담을 통해 귀하의 필요를 파악하겠습니다.",
      serviceHours: "서비스 시간은 어떻게 되나요?",
      serviceHoursAnswer: "월요일부터 금요일까지 오전 9시부터 오후 6시까지 운영합니다. 프리미엄 고객에게는 24시간 긴급 서비스가 제공됩니다.",
      customSolutions: "맞춤형 솔루션을 제공하나요?",
      customSolutionsAnswer: "물론입니다! 귀하의 특정 요구사항과 예산에 맞춤형 서비스를 전문으로 합니다.",
      areasServed: "어떤 지역에서 서비스를 제공하나요?",
      areasServedAnswer: "현재 대도시권에서 서비스를 제공하며 전국으로 확장할 계획입니다.",
    },
    features: {
      communityHub: "커뮤니티 허브",
      communityHubDesc: "지역 한국 비즈니스 및 문화 행사와 연결하세요.",
      localNetwork: "지역 네트워크",
      localNetworkDesc: "지역 공급업체 및 서비스 제공업체와 관계를 구축하세요.",
      authenticExperience: "진정한 경험",
      authenticExperienceDesc: "진정한 한국 요리, 문화, 서비스를 발견하세요.",
      professionalGrade: "전문가 수준",
      professionalGradeDesc: "상업 공간을 위한 산업용 청소.",
      flexibleScheduling: "유연한 일정",
      flexibleSchedulingDesc: "귀사의 업무 시간에 맞춘 24시간 서비스.",
      fastTurnaround: "빠른 처리",
      fastTurnaroundDesc: "비즈니스 중단을 최소화하는 효율적인 서비스.",
      expertInstructors: "전문 강사",
      expertInstructorsDesc: "수십 년의 경험을 가진 업계 전문가에게 배우세요.",
      stateOfTheArtStudio: "최첨단 스튜디오",
      stateOfTheArtStudioDesc: "전문 녹음 장비 및 시설 이용.",
      communityEvents: "커뮤니티 이벤트",
      communityEventsDesc: "정기적인 공연 및 네트워킹 기회.",
      enterpriseSecurity: "기업 보안",
      enterpriseSecurityDesc: "모든 디지털 자산에 대한 은행 수준의 보안.",
      globalScale: "글로벌 규모",
      globalScaleDesc: "전 세계적으로 비즈니스와 함께 성장하는 인프라.",
      rapidDevelopment: "빠른 개발",
      rapidDevelopmentDesc: "시장 출시 시간을 단축하는 애자일 방법론.",
      gourmetQuality: "미식 품질",
      gourmetQualityDesc: "마스터 셰프의 프리미엄 재료와 기술.",
      customCatering: "맞춤 케이터링",
      customCateringDesc: "모든 행사 및 식이 요구사항에 맞춤화된 메뉴.",
      freshDaily: "매일 신선하게",
      freshDailyDesc: "현지에서 조달한 재료로 매일 신선하게 준비.",
      marketExpansion: "시장 확장",
      marketExpansionDesc: "신규 시장 진출을 위한 전략적 계획.",
      riskManagement: "리스크 관리",
      riskManagementDesc: "종합적인 평가 및 완화 전략.",
      growthAcceleration: "성장 가속화",
      growthAccelerationDesc: "빠른 비즈니스 성장을 위한 데이터 기반 전략.",
    },
    common: {
      loading: "로딩 중...",
      pageNotFound: "페이지를 찾을 수 없음",
      pageNotFoundDesc: "찾으시는 랜딩 페이지가 존재하지 않습니다.",
      backToHome: "홈으로 돌아가기",
      welcomeTitle: "dewdew에 오신 것을 환영합니다",
      noLandings: "아직 사용 가능한 비즈니스 랜딩이 없습니다.",
      initializeData: "샘플 데이터 초기화",
      viewDetails: "자세히 보기",
    },
    footer: {
      allRightsReserved: "모든 권리 보유",
    },
  },
  "es-MX": {
    nav: {
      home: "Inicio",
      about: "Acerca de",
      contact: "Contacto",
      admin: "Admin",
    },
    home: {
      heroTitle: "Descubre Nuestras Soluciones de Negocio",
      heroSubtitle: "Explora nuestro diverso portafolio de servicios en seis modelos de negocio especializados",
      exploreButton: "Explorar",
      viewAllServices: "Ver Todos los Servicios",
    },
    landing: {
      backToHub: "Volver al Hub",
      whyChooseUs: "Por Qué Elegirnos",
      faq: "Preguntas Frecuentes",
      readyToStart: "¿Listo para Empezar?",
      contactUs: "Contáctanos hoy para conocer más sobre nuestros servicios.",
      exploreMore: "Explorar Más",
    },
    faq: {
      howToGetStarted: "¿Cómo empiezo?",
      howToGetStartedAnswer: "Simplemente comunícate a través de nuestro formulario de contacto o llámanos directamente. Programaremos una consulta gratuita para entender tus necesidades.",
      serviceHours: "¿Cuáles son sus horarios de servicio?",
      serviceHoursAnswer: "Operamos de lunes a viernes, de 9 AM a 6 PM. Los servicios de emergencia están disponibles 24/7 para clientes premium.",
      customSolutions: "¿Ofrecen soluciones personalizadas?",
      customSolutionsAnswer: "¡Por supuesto! Nos especializamos en adaptar nuestros servicios a tus requisitos específicos y presupuesto.",
      areasServed: "¿Qué áreas cubren?",
      areasServedAnswer: "Actualmente servimos el área metropolitana con planes de expansión a nivel nacional.",
    },
    features: {
      communityHub: "Centro Comunitario",
      communityHubDesc: "Conéctate con negocios coreanos y eventos culturales en tu área.",
      localNetwork: "Red Local",
      localNetworkDesc: "Construye relaciones con proveedores y prestadores de servicios locales.",
      authenticExperience: "Experiencia Auténtica",
      authenticExperienceDesc: "Descubre auténtica cocina, cultura y servicios coreanos.",
      professionalGrade: "Grado Profesional",
      professionalGradeDesc: "Limpieza de grado industrial para espacios comerciales.",
      flexibleScheduling: "Horarios Flexibles",
      flexibleSchedulingDesc: "Disponibilidad 24/7 para adaptarse a tu horario de negocio.",
      fastTurnaround: "Entrega Rápida",
      fastTurnaroundDesc: "Servicio eficiente que minimiza la interrupción del negocio.",
      expertInstructors: "Instructores Expertos",
      expertInstructorsDesc: "Aprende de profesionales de la industria con décadas de experiencia.",
      stateOfTheArtStudio: "Estudio de Última Generación",
      stateOfTheArtStudioDesc: "Acceso a equipos e instalaciones de grabación profesionales.",
      communityEvents: "Eventos Comunitarios",
      communityEventsDesc: "Presentaciones regulares y oportunidades de networking.",
      enterpriseSecurity: "Seguridad Empresarial",
      enterpriseSecurityDesc: "Seguridad de nivel bancario para todos tus activos digitales.",
      globalScale: "Escala Global",
      globalScaleDesc: "Infraestructura que crece con tu negocio a nivel mundial.",
      rapidDevelopment: "Desarrollo Rápido",
      rapidDevelopmentDesc: "Metodologías ágiles para un tiempo de comercialización más rápido.",
      gourmetQuality: "Calidad Gourmet",
      gourmetQualityDesc: "Ingredientes premium y técnicas de chefs maestros.",
      customCatering: "Catering Personalizado",
      customCateringDesc: "Menús personalizados para cualquier ocasión o necesidad dietética.",
      freshDaily: "Fresco Diariamente",
      freshDailyDesc: "Todos los platos preparados frescos con ingredientes de origen local.",
      marketExpansion: "Expansión de Mercado",
      marketExpansionDesc: "Planificación estratégica para ingresar a nuevos mercados.",
      riskManagement: "Gestión de Riesgos",
      riskManagementDesc: "Evaluación integral y estrategias de mitigación.",
      growthAcceleration: "Aceleración del Crecimiento",
      growthAccelerationDesc: "Estrategias basadas en datos para un crecimiento empresarial rápido.",
    },
    common: {
      loading: "Cargando...",
      pageNotFound: "Página No Encontrada",
      pageNotFoundDesc: "La página de destino que buscas no existe.",
      backToHome: "Volver al Inicio",
      welcomeTitle: "Bienvenido a dewdew",
      noLandings: "Aún no hay páginas de destino disponibles.",
      initializeData: "Inicializar Datos de Ejemplo",
      viewDetails: "Ver Detalles",
    },
    footer: {
      allRightsReserved: "Todos los derechos reservados",
    },
  },
} as const;

type DeepStringify<T> = {
  [K in keyof T]: T[K] extends object ? DeepStringify<T[K]> : string;
};

type Translations = DeepStringify<typeof translations.en>;

type I18nContextType = {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: Translations;
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

type I18nProviderProps = {
  children: React.ReactNode;
  defaultLanguage?: Language;
  storageKey?: string;
};

export function I18nProvider({
  children,
  defaultLanguage = "en",
  storageKey = "dewdew-language",
}: I18nProviderProps) {
  const [language, setLanguageState] = useState<Language>(() => {
    const stored = localStorage.getItem(storageKey);
    if (stored && (stored === "en" || stored === "ko" || stored === "es-MX")) {
      return stored as Language;
    }
    return defaultLanguage;
  });

  const setLanguage = useCallback((lang: Language) => {
    localStorage.setItem(storageKey, lang);
    setLanguageState(lang);
  }, [storageKey]);

  const t = translations[language];

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (context === undefined) {
    throw new Error("useI18n must be used within an I18nProvider");
  }
  return context;
}

export const languageNames: Record<Language, string> = {
  en: "English",
  ko: "한국어",
  "es-MX": "Español (MX)",
};
