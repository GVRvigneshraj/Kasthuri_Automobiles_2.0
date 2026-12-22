import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import type { ProductItem, WholesaleTier } from './data/catalog';
import type { ShowroomViewPreset } from './utils/catalogLogic';
import type { ShowroomTheme } from './three/buildShowroomScene';
import { Navbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { AboutSection } from './components/AboutSection';
import { ProductsSection } from './components/ProductsSection';
import { BrandsSection } from './components/BrandsSection';
import { WholesaleSection } from './components/WholesaleSection';
import { WhyChooseUsSection } from './components/WhyChooseUsSection';
import { ContactSection } from './components/ContactSection';
import { Footer } from './components/Footer';
import { ProductModal } from './components/ProductModal';

gsap.registerPlugin(ScrollTrigger);

interface EnquiryPrefill {
  product: string;
  category: string;
  quantity: string;
  message: string;
  nonce: number;
}

const THEME_STORAGE_KEY = 'kasthuri_theme';

function readInitialTheme(): ShowroomTheme {
  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  } catch {
    return 'light';
  }
}

export default function App() {
  const scrollProgressRef = useRef(0);
  const scrollBarRef = useRef<HTMLDivElement | null>(null);
  const [theme, setTheme] = useState<ShowroomTheme>(readInitialTheme);
  const [activePreset, setActivePreset] = useState<ShowroomViewPreset>('showroom');
  const [selectedProduct, setSelectedProduct] = useState<ProductItem | null>(null);
  const [prefill, setPrefill] = useState<EnquiryPrefill>({
    product: '',
    category: 'Tyres',
    quantity: '25',
    message: '',
    nonce: 0,
  });

  // Sync theme class on <html> and persist user preference
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  // Drive GSAP scroll choreography, page progress hairline, & 3D showroom dive progress
  useEffect(() => {
    const prefersReducedMotion =
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;

    const updateScrollState = () => {
      const heroHeight = Math.max(window.innerHeight, 640);
      scrollProgressRef.current = Math.min(1, Math.max(0, window.scrollY / heroHeight));

      if (scrollBarRef.current) {
        const docHeight = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight,
        );
        const pageRatio = Math.min(1, Math.max(0, window.scrollY / docHeight));
        scrollBarRef.current.style.transform = `scaleX(${pageRatio})`;
      }
    };

    updateScrollState();
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState, { passive: true });

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) return;

      // Hero arrival glide (transform-only so text stays readable immediately)
      gsap.from('.hero-stagger > *', {
        y: 22,
        duration: 0.78,
        stagger: 0.09,
        ease: 'power3.out',
        clearProps: 'transform',
      });

      // Subtle 3D scroll-dive entrance for section headers and copy blocks
      const diveCards = gsap.utils.toArray<HTMLElement>('.dive-card');
      diveCards.forEach((el) => {
        gsap.fromTo(
          el,
          { y: 34, scale: 0.965, rotateX: 3.5, transformOrigin: 'center bottom' },
          {
            y: 0,
            scale: 1,
            rotateX: 0,
            duration: 0.85,
            ease: 'power3.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: el,
              start: 'top 90%',
              once: true,
            },
          },
        );
      });

      // Continuous scrubbed zoom-dive on showcase frames
      const diveMedias = gsap.utils.toArray<HTMLElement>('.dive-media');
      diveMedias.forEach((el) => {
        gsap.fromTo(
          el,
          { scale: 0.94, y: 20 },
          {
            scale: 1,
            y: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top 95%',
              end: 'top 35%',
              scrub: 0.65,
            },
          },
        );
      });

      // Continuous vertical parallax on atmospheric imagery
      const parallaxItems = gsap.utils.toArray<HTMLElement>('.parallax-media');
      parallaxItems.forEach((el) => {
        gsap.fromTo(
          el,
          { yPercent: -6 },
          {
            yPercent: 6,
            ease: 'none',
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: true,
            },
          },
        );
      });

      // Staggered depth lift across card grids (products, brands, wholesale slabs, pillars)
      const staggerGrids = gsap.utils.toArray<HTMLElement>('.dive-stagger-grid');
      staggerGrids.forEach((grid) => {
        const items = grid.querySelectorAll<HTMLElement>('.dive-stagger-item');
        if (!items.length) return;
        gsap.fromTo(
          items,
          { y: 28, scale: 0.975 },
          {
            y: 0,
            scale: 1,
            duration: 0.68,
            stagger: 0.065,
            ease: 'power2.out',
            clearProps: 'transform',
            scrollTrigger: {
              trigger: grid,
              start: 'top 88%',
              once: true,
            },
          },
        );
      });
    });

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
      ctx.revert();
    };
  }, []);

  const scrollToContact = useCallback(() => {
    document.getElementById('contact')?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  const handleEnquireProduct = useCallback(
    (product: ProductItem, customQty?: number) => {
      const categoryLabel =
        product.category === 'tyres'
          ? 'Tyres'
          : product.category === 'batteries'
            ? 'Batteries'
            : 'Accessories';

      setSelectedProduct(null);
      setPrefill({
        product: `${product.name} (${product.sku})`,
        category: categoryLabel,
        quantity: String(customQty ?? product.moq),
        message: `Please share bulk dealer pricing and earliest dispatch date for ${product.name}.`,
        nonce: Date.now(),
      });
      scrollToContact();
    },
    [scrollToContact],
  );

  const handleSelectTier = useCallback(
    (tier: WholesaleTier) => {
      const approxQty =
        tier.id === 'silver' ? '30' : tier.id === 'gold' ? '100' : '250';
      setPrefill({
        product: `${tier.name} Program (${tier.volumeLabel})`,
        category: 'Mixed Wholesale Order',
        quantity: approxQty,
        message: `Interested in onboarding as a ${tier.name} with ${tier.creditTerms} credit terms.`,
        nonce: Date.now(),
      });
      scrollToContact();
    },
    [scrollToContact],
  );

  return (
    <div className="min-h-screen bg-[#F4F6FA] text-[#0F172A] transition-colors duration-300 dark:bg-[#07090D] dark:text-[#F1F5F9]">
      <Navbar onQuoteClick={scrollToContact} scrollBarRef={scrollBarRef} />

      <main>
        <HeroSection
          activePreset={activePreset}
          onPresetChange={setActivePreset}
          scrollProgressRef={scrollProgressRef}
          onWholesaleEnquiry={scrollToContact}
          theme={theme}
          onThemeChange={setTheme}
        />

        <AboutSection />

        <ProductsSection
          onSelectProduct={setSelectedProduct}
          onEnquireProduct={(product) => handleEnquireProduct(product)}
        />

        <BrandsSection />

        <WholesaleSection onSelectTier={handleSelectTier} />

        <WhyChooseUsSection />

        <ContactSection
          prefillProduct={prefill.product}
          prefillCategory={prefill.category}
          prefillQuantity={prefill.quantity}
          prefillMessage={prefill.message}
          prefillNonce={prefill.nonce}
        />
      </main>

      <Footer />

      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onAddToEnquiry={(product, qty) => handleEnquireProduct(product, qty)}
      />
    </div>
  );
}

