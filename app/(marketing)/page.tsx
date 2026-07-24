import prisma from '@/lib/prisma';
import ContactForm from '@/components/marketing/ContactForm';
import ScrollReveal from '@/components/marketing/ScrollReveal';
import Image from 'next/image';
import {
  Users,
  FileText,
  Camera,
  Zap,
  ShieldCheck,
  Lock,
  Eye,
  Briefcase,
  Clock,
  Award,
  Wrench,
  Key,
  ClipboardList,
  Phone,
  MessageSquare,
  Mail,
  MapPin,
  Building2
} from 'lucide-react';

// Helper to get service icon
function getServiceIcon(icon: string | null | undefined) {
  switch (icon) {
    case 'home':
      return <Building2 className="w-12 h-12 md:w-16 md:h-16 text-accent-terracotta" strokeWidth={2} />;
    case 'tools':
      return <Wrench className="w-12 h-12 md:w-16 md:h-16 text-accent-terracotta" strokeWidth={2} />;
    case 'key':
      return <Key className="w-12 h-12 md:w-16 md:h-16 text-accent-terracotta" strokeWidth={2} />;
    case 'file':
      return <ShieldCheck className="w-12 h-12 md:w-16 md:h-16 text-accent-terracotta" strokeWidth={2} />;
    default:
      return <Building2 className="w-12 h-12 md:w-16 md:h-16 text-accent-terracotta" strokeWidth={2} />;
  }
}

export default async function Home() {
  const packages: any[] = await prisma.package.findMany({ orderBy: { order: 'asc' } });
  const services: any[] = await prisma.service.findMany({ orderBy: { order: 'asc' } });
  const testimonials: any[] = await prisma.testimonial.findMany({ where: { isFeatured: true } });

  const trustPoints = [
    { title: 'Local experts', icon: Users },
    { title: 'Transparent reporting', icon: FileText },
    { title: 'Photo & video updates', icon: Camera },
    { title: 'Fast response', icon: Zap },
    { title: 'Tenant management', icon: ShieldCheck },
  ];

  const coreValues = [
    { name: 'Trust', icon: Lock },
    { name: 'Transparency', icon: Eye },
    { name: 'Professionalism', icon: Briefcase },
    { name: 'Reliability', icon: Clock },
    { name: 'Responsibility', icon: Award },
  ];

  const steps = [
    { number: 1, title: 'Contact us', desc: 'Tell us about your property' },
    { number: 2, title: 'Assessment', desc: 'We evaluate your needs' },
    { number: 3, title: 'Choose package', desc: 'Pick the right plan' },
    { number: 4, title: 'Agreement', desc: 'Sign the contract' },
    { number: 5, title: 'Management starts', desc: 'We take over' },
    { number: 6, title: 'Monthly reports', desc: 'Stay updated' },
  ];

  const stats = [
    { number: '20+', label: 'Properties Managed' },
    { number: '24hr', label: 'Response Time' },
    { number: '98%', label: 'Owner Satisfaction' },
    { number: '5+', label: 'Countries Served' },
  ];

  return (
    <div className="flex flex-col min-h-screen bg-bg-primary text-text-primary">
      {/* Hero Section */}
      <section id="home" className="relative overflow-hidden py-10 sm:py-16 lg:py-24 2xl:py-32">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 md:px-8 lg:px-8 2xl:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            <ScrollReveal className="lg:col-span-6">
              <div className="text-left">
                <p className="mb-4 text-xs sm:text-sm font-semibold uppercase tracking-[0.32em] text-accent-terracotta">
                  Property Care for the Modern Owner
                </p>
                <h1 className="mb-6 max-w-2xl text-3xl sm:text-4xl md:text-5xl lg:text-6xl 2xl:text-7xl font-bold leading-tight text-text-primary">
                  Professional Property Care &amp; Management Services in Rwanda
                </h1>
                <p className="mb-10 max-w-xl text-base sm:text-lg md:text-xl leading-relaxed text-text-body">
                  Helping diaspora owners manage properties remotely with trust, transparency, and complete peace of mind.
                </p>

                <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap">
          <a
            href="/get-started/register"
            className="w-full sm:w-auto inline-flex items-center justify-center rounded-full bg-accent-terracotta text-white px-8 py-4 text-base sm:text-lg font-bold transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:bg-accent-terracotta-hover active:scale-[0.98] shadow-glow-terracotta-soft focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary min-h-[44px]"
          >
            Get Started
          </a>
                  <a
                    href="https://wa.me/250788123456?text=Hello%20DiF%20Property%20Care%2C%20I%20would%20like%20to%20inquire%20about%20your%20services"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center rounded-full border-2 border-accent-terracotta px-8 py-4 text-base sm:text-lg font-bold text-accent-terracotta shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:bg-accent-terracotta-hover hover:text-white hover:border-accent-terracotta-hover active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-terracotta focus-visible:ring-offset-2 focus-visible:ring-offset-bg-primary min-h-[44px]"
                  >
                    WhatsApp Us
                  </a>
                </div>
              </div>
            </ScrollReveal>

            <div className="lg:col-span-6">
              <ScrollReveal delay={150}>
                <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-xl border border-border-card">
                  {/* Stats Grid */}
                  <div className="grid grid-cols-2 gap-4 sm:gap-6">
                    {stats.map((stat, idx) => (
                      <div key={idx} className="bg-bg-sand rounded-2xl p-5 sm:p-6 border border-border-card flex flex-col items-center text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-md">
                        <div className="mb-4 flex h-10 sm:h-12 w-10 sm:w-12 items-center justify-center rounded-full bg-accent-terracotta/10">
                          <ShieldCheck className="h-5 sm:h-6 w-5 sm:w-6 text-accent-terracotta" strokeWidth={2} />
                        </div>
                        <p className="text-2xl sm:text-3xl lg:text-4xl font-bold text-text-primary">{stat.number}</p>
                        <p className="mt-2 text-xs sm:text-sm font-semibold uppercase tracking-[0.18em] text-accent-terracotta">{stat.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </ScrollReveal>
            </div>
          </div>
        </div>
      </section>

      {/* Trust Strip */}
      <section id="trust" className="py-10 sm:py-16 lg:py-24 2xl:py-32 bg-white border-y border-border-subtle">
        <ScrollReveal>
          <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-6 sm:gap-8">
              {trustPoints.map(({ title, icon: Icon }, idx) => (
                <ScrollReveal key={idx} delay={idx * 75}>
                  <div className="flex flex-col items-center text-center">
                    <div className="w-12 h-12 sm:w-14 sm:h-14 bg-accent-terracotta/10 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-accent-terracotta" strokeWidth={2} />
                    </div>
                    <p className="font-semibold text-text-muted text-sm sm:text-base">{title}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* About Section */}
      <section id="about" className="py-10 sm:py-16 lg:py-24 2xl:py-32">
        <ScrollReveal>
          <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl 2xl:text-5xl font-bold mb-4">About D-i-F</h2>
              <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto">Your Property, in Expert Hands, No Matter Where You Are</p>
            </div>
          </div>
        </ScrollReveal>

        <ScrollReveal delay={100}>
          <div className="mb-16 sm:mb-20 max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
            <div className="max-w-3xl mx-auto text-center">
              <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-6">Who We Are</h3>
              <p className="text-text-body text-base sm:text-lg leading-relaxed">
                D-i-F Property Care is part of DiF — Dreams Into Forms — dedicated to professional property management in Rwanda. We specialize in helping diaspora owners and busy professionals manage their investments with trust and transparency.
              </p>
            </div>
          </div>
        </ScrollReveal>

        {/* Mission & Vision */}
        <div className="grid md:grid-cols-2 gap-6 sm:gap-8 mb-16 sm:mb-20 max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
          {[
            { title: 'Our Mission', icon: Zap },
            { title: 'Our Vision', icon: ShieldCheck },
          ].map(({ title, icon: Icon }, idx) => (
            <ScrollReveal key={idx} delay={idx * 150}>
              <div className="bg-card p-6 sm:p-8 md:p-10 rounded-2xl shadow-md border border-border-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg flex flex-col justify-between h-full">
                <div>
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-accent-terracotta/10 rounded-xl flex items-center justify-center mb-6">
                    <Icon className="w-7 h-7 sm:w-8 sm:h-8 text-accent-terracotta" strokeWidth={2} />
                  </div>
                  <h4 className="text-lg sm:text-xl font-bold mb-4">{title}</h4>
                  <p className="text-text-body text-sm sm:text-base">
                    {title === 'Our Mission' ? 'To deliver exceptional property care services that protect investments and provide complete peace of mind, no matter where you are.' : 'To be Rwanda\'s most trusted property management partner, setting new standards in transparency and client care.'}
                  </p>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>

        {/* Core Values */}
        <ScrollReveal delay={200}>
          <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
            <h3 className="text-lg sm:text-xl md:text-2xl font-bold mb-8 sm:mb-10 text-center">Our Core Values</h3>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-4 sm:gap-6">
              {coreValues.map(({ name, icon: Icon }, idx) => (
                <ScrollReveal key={idx} delay={idx * 75}>
                  <div className="flex flex-col items-center text-center p-2 sm:p-4">
                    <div className="w-12 h-12 sm:w-16 sm:h-16 bg-accent-terracotta/10 rounded-xl flex items-center justify-center mb-4">
                      <Icon className="w-6 h-6 sm:w-8 sm:h-8 text-accent-terracotta" strokeWidth={2} />
                    </div>
                    <p className="font-semibold text-text-muted text-sm sm:text-base">{name}</p>
                  </div>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </ScrollReveal>
      </section>

      {/* Services Section */}
      <section id="services" className="py-10 sm:py-16 lg:py-24 2xl:py-32 bg-white">
        <ScrollReveal>
          <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl 2xl:text-5xl font-bold mb-4">Our Services</h2>
              <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto">Comprehensive Solutions Tailored to Your Property Needs</p>
            </div>
          </div>
        </ScrollReveal>

        <div className="space-y-12 sm:space-y-20 max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
          {services.map((service: any, idx: number) => (
            <ScrollReveal key={service.id} delay={idx * 150}>
              <div className={`flex flex-col ${idx % 2 === 1 ? 'md:flex-row-reverse' : 'md:flex-row'} gap-8 sm:gap-12 items-center`}>
                <div className="flex-1 w-full">
                  {service.image ? (
                    <div className="w-full aspect-[16/10] rounded-2xl shadow-sm overflow-hidden border border-border-card relative">
                      <Image
                        src={service.image}
                        alt={service.title}
                        fill
                        className="object-cover transition-all duration-300 hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 50vw"
                      />
                    </div>
                  ) : (
                    <div className="w-full aspect-[16/10] bg-bg-warm-placeholder rounded-2xl flex items-center justify-center border border-border-warm-placeholder shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
                      <div className="bg-white/80 p-4 rounded-xl shadow-sm flex items-center justify-center">
                        {getServiceIcon(service.icon)}
                      </div>
                    </div>
                  )}
                </div>
                <div className="flex-1 w-full">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-bold mb-6 text-text-primary">{service.title}</h3>
                  <p className="text-base sm:text-lg text-text-body mb-8 leading-relaxed">{service.summary}</p>
                  <ul className="space-y-4">
                    {service.details.map((detail: string, i: number) => (
                      <li key={i} className="flex items-start gap-4">
                        <ShieldCheck className="w-6 h-6 text-accent-terracotta flex-shrink-0 mt-0.5" strokeWidth={2} />
                        <span className="text-text-body text-sm sm:text-base">{detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-10 sm:py-16 lg:py-24 2xl:py-32">
        <ScrollReveal>
          <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl 2xl:text-5xl font-bold mb-4">How It Works</h2>
              <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto">Simple, Straightforward, and Stress-Free</p>
            </div>
          </div>
        </ScrollReveal>

        <div className="relative max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
          <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-border-subtle -translate-y-1/2 hidden md:block" />
          <div className="grid grid-cols-2 md:grid-cols-6 gap-6 sm:gap-8">
            {steps.map((step, idx) => (
              <ScrollReveal key={idx} delay={idx * 75}>
                <div className="flex flex-col items-center text-center relative z-10">
                  <div className="w-14 h-14 sm:w-16 sm:h-16 bg-accent-terracotta text-white rounded-full flex items-center justify-center font-bold text-lg sm:text-xl mb-6 shadow-glow-terracotta-soft transition-all duration-200 hover:scale-110">
                    {step.number}
                  </div>
                  <h4 className="text-base sm:text-lg font-semibold mb-2">{step.title}</h4>
                  <p className="text-text-muted text-xs sm:text-sm">{step.desc}</p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>

      {/* Packages Section */}
      <section id="packages" className="py-10 sm:py-16 lg:py-24 2xl:py-32 bg-white">
        <ScrollReveal>
          <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl 2xl:text-5xl font-bold mb-4">Our Packages</h2>
              <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto">Choose the Plan That Fits Your Needs</p>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
          {packages.map((pkg: any, idx: number) => (
            <ScrollReveal key={pkg.id} delay={idx * 100}>
              <div className={`bg-card rounded-2xl p-6 sm:p-8 md:p-10 border-2 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg shadow-md ${idx === 1 ? 'border-accent-terracotta scale-100 sm:scale-105 relative' : 'border-border-card hover:border-accent-terracotta/50'} flex flex-col justify-between h-full`}>
                {idx === 1 && (
                  <div className="absolute -top-5 left-1/2 -translate-x-1/2 bg-accent-terracotta text-white px-6 py-1.5 rounded-full text-sm font-bold shadow-glow-terracotta-soft">
                    Most Popular
                  </div>
                )}
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold mb-2">{pkg.name}</h3>
                  <p className="text-text-muted mb-6 text-sm sm:text-base">{pkg.description}</p>
                  <div className="mb-8">
                    <span className="text-4xl sm:text-5xl 2xl:text-6xl font-bold text-accent-terracotta">${pkg.price}</span>
                    <span className="text-text-muted text-sm sm:text-base">/month</span>
                  </div>
                  <ul className="space-y-4 mb-10">
                    {pkg.features.map((feature: string, i: number) => (
                      <li key={i} className="flex items-center gap-4">
                        <ShieldCheck className="w-6 h-6 text-accent-terracotta flex-shrink-0" strokeWidth={2} />
                        <span className="text-text-body text-sm sm:text-base">{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <a
                href={`/get-started/register?package=${encodeURIComponent(pkg.name)}`}
                className={`block text-center py-4 rounded-full font-bold transition-all duration-200 min-h-[44px] ${idx === 1 ? 'bg-accent-terracotta text-white hover:bg-accent-terracotta-hover shadow-glow-terracotta-soft hover:scale-[1.02]' : 'border-2 border-accent-terracotta text-accent-terracotta hover:bg-accent-terracotta-hover hover:text-white hover:border-accent-terracotta-hover hover:shadow-md'}`}
              >
                Choose Package
              </a>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="py-10 sm:py-16 lg:py-24 2xl:py-32">
        <ScrollReveal>
          <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
            <div className="text-center mb-12 sm:mb-16">
              <h2 className="text-2xl sm:text-3xl md:text-4xl 2xl:text-5xl font-bold mb-4">What Our Clients Say</h2>
              <p className="text-base sm:text-lg text-text-muted max-w-2xl mx-auto">Don't Just Take Our Word for It</p>
            </div>
          </div>
        </ScrollReveal>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
          {testimonials.map((testimonial: any, idx: number) => (
            <ScrollReveal key={testimonial.id} delay={idx * 100}>
              <div className="bg-card p-6 sm:p-8 md:p-10 rounded-2xl shadow-md border border-border-card transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg flex flex-col justify-between h-full">
                <div>
                  <div className="text-4xl sm:text-6xl text-accent-terracotta/30 mb-4 leading-none">"</div>
                  <p className="text-text-body text-base sm:text-lg leading-relaxed italic mb-8">"{testimonial.review}"</p>
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <h4 className="font-bold text-sm sm:text-base">{testimonial.clientName}</h4>
                    <p className="text-text-muted text-xs sm:text-sm">
                      {testimonial.country} {testimonial.propertyType && `• ${testimonial.propertyType}`}
                    </p>
                  </div>
                  <div className="flex gap-1">
                    {[...Array(5)].map((_, i) => (
                      <ShieldCheck
                        key={i}
                        className={`w-4 h-4 sm:w-5 sm:h-5 ${i < testimonial.rating ? 'text-accent-terracotta' : 'text-text-muted/30'}`}
                        fill={i < testimonial.rating ? 'currentColor' : 'none'}
                        strokeWidth={2}
                      />
                    ))}
                  </div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* Contact Section */}
      <section id="contact" className="py-10 sm:py-16 lg:py-24 2xl:py-32 bg-white">
        {/* CTA Banner */}
        <ScrollReveal>
          <div className="bg-bg-dark-band py-16 sm:py-20 mb-16 sm:mb-20">
            <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
              <div className="max-w-4xl mx-auto text-center">
                <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl 2xl:text-6xl font-bold mb-4 text-white">Let Us Take Care of Your Property</h2>
                <p className="text-base sm:text-lg md:text-xl text-gray-300">Get in touch today for a free consultation</p>
              </div>
            </div>
          </div>
        </ScrollReveal>

        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12">
          <div className="grid md:grid-cols-2 gap-8 sm:gap-12">
            <ScrollReveal>
              <div>
                <h3 className="text-xl sm:text-2xl font-bold mb-8">Contact Us</h3>
                <div className="space-y-6">
                  {[
                    { icon: Phone, title: 'Phone', text: '+250 788 123 456' },
                    { icon: MessageSquare, title: 'WhatsApp', text: '+250 788 123 456' },
                    { icon: Mail, title: 'Email', text: 'info@difpropertycare.rw' },
                    { icon: MapPin, title: 'Office Location', text: 'Kigali, Rwanda' },
                  ].map(({ icon: Icon, title, text }, idx) => (
                    <div key={idx} className="flex items-start gap-4">
                      <div className="w-12 h-12 sm:w-14 sm:h-14 bg-accent-terracotta/10 rounded-xl flex items-center justify-center flex-shrink-0">
                        <Icon className="w-6 h-6 sm:w-7 sm:h-7 text-accent-terracotta" strokeWidth={2} />
                      </div>
                      <div>
                        <p className="font-semibold text-sm sm:text-base">{title}</p>
                        <p className="text-text-body text-sm sm:text-base">{text}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollReveal>

            <ScrollReveal delay={100}>
              <ContactForm />
            </ScrollReveal>
          </div>
        </div>
      </section>
    </div>
  );
}
