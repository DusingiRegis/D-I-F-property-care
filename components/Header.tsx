'use client';

import { useState, useEffect, useRef } from 'react';

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'services', label: 'Services' },
  { id: 'how-it-works', label: 'How It Works' },
  { id: 'packages', label: 'Packages' },
  { id: 'testimonials', label: 'Testimonials' },
  { id: 'contact', label: 'Contact' },
];

export default function Header() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [activeId, setActiveId] = useState('home');
  const [hasScrolled, setHasScrolled] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);

  useEffect(() => {
    const handleScroll = () => {
      setHasScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        });
      },
      {
        rootMargin: '-20% 0px -70% 0px',
        threshold: 0
      }
    );

    observerRef.current = observer;

    navItems.forEach(({ id }) => {
      const section = document.getElementById(id);
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  const handleLinkClick = (id: string) => {
    setIsMenuOpen(false);
  };

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${
      hasScrolled 
        ? 'bg-white/90 backdrop-blur-md border-b border-border-subtle shadow-sm' 
        : 'bg-transparent'
    }`}>
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center">
            <a 
              href="#home" 
              onClick={(e) => {
                e.preventDefault();
                const target = document.getElementById('home');
                if (target) {
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
              }}
              className="flex flex-row items-center gap-3 min-h-[44px] min-w-[44px] whitespace-nowrap"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-terracotta text-white text-lg font-bold shadow-glow-terracotta-soft">
                DiF
              </span>
              <span className="text-xl font-bold text-text-primary">
                Property Care
              </span>
            </a>
          </div>

          <nav className="hidden lg:flex items-center gap-6 lg:gap-8 justify-center flex-1">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  const target = document.getElementById(item.id);
                  if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                  handleLinkClick(item.id);
                }}
                className={`font-medium transition-all relative group min-h-[44px] flex items-center ${
                  activeId === item.id
                    ? 'text-accent-terracotta'
                    : 'text-text-muted hover:text-accent-terracotta'
                }`}
              >
                {item.label}
                <span
                  className={`absolute left-0 bottom-[-4px] h-0.5 bg-accent-terracotta transition-all ${
                    activeId === item.id ? 'w-full' : 'w-0 group-hover:w-full'
                  }`}
                />
              </a>
            ))}
          </nav>

          <div className="hidden lg:flex items-center">
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                const target = document.getElementById('contact');
                if (target) {
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
                handleLinkClick('contact');
              }}
              className="inline-flex items-center justify-center rounded-full bg-accent-terracotta text-white px-6 py-3 text-sm font-semibold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:bg-accent-terracotta-hover active:scale-[0.98] shadow-glow-terracotta-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary min-h-[44px]"
            >
              Get Started
            </a>
          </div>

          <button
            className="lg:hidden text-text-primary min-h-[44px] min-w-[44px] flex items-center justify-center"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? "Close menu" : "Open menu"}
          >
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              {isMenuOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="lg:hidden bg-white border-t border-border-subtle">
          <div className="px-4 sm:px-6 lg:px-8 2xl:px-12 py-6 space-y-3 max-w-7xl 2xl:max-w-[1600px] mx-auto">
            {navItems.map((item) => (
              <a
                key={item.id}
                href={`#${item.id}`}
                onClick={(e) => {
                  e.preventDefault();
                  const target = document.getElementById(item.id);
                  if (target) {
                    target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                  }
                  handleLinkClick(item.id);
                }}
                className={`block text-base sm:text-lg font-medium py-3 min-h-[44px] flex items-center ${
                  activeId === item.id ? 'text-accent-terracotta' : 'text-text-muted hover:text-accent-terracotta'
                }`}
              >
                {item.label}
              </a>
            ))}
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                const target = document.getElementById('contact');
                if (target) {
                  target.scrollIntoView({ behavior: 'smooth', block: 'start' });
                }
                handleLinkClick('contact');
              }}
              className="block bg-accent-terracotta text-white px-6 py-4 rounded-full text-center font-semibold text-base sm:text-lg shadow-glow-terracotta-soft min-h-[44px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:bg-accent-terracotta-hover"
            >
              Get Started
            </a>
          </div>
        </div>
      )}
    </header>
  );
}
