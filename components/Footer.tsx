import Link from 'next/link';
import { Phone, MessageSquare, Mail, MapPin } from 'lucide-react';

export default function Footer() {
  return (
    <footer 
      className="bg-[#1E283A] text-white w-full relative z-10 border-t border-white/10 backdrop-blur-md"
      style={{ backgroundColor: '#1E283A', color: '#ffffff' }}
    >
      {/* Subtle gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-b from-white/5 to-transparent pointer-events-none" />
      
      <div className="relative z-10">
        <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-12 sm:py-16 lg:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-10 gap-8 lg:gap-12">
            {/* Column 1: Logo & Intro */}
            <div className="lg:col-span-3">
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">DiF Property Care</h3>
              <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
                Professional property care & management services in Rwanda, helping diaspora owners manage their properties remotely with trust and transparency.
              </p>
            </div>

            {/* Column 2: Company */}
            <div className="lg:col-span-2">
              <h4 className="text-lg font-semibold text-white mb-5">Company</h4>
              <ul className="space-y-3">
                <li>
                  <Link href="#about" className="text-slate-300 hover:text-white transition-all duration-300 hover:-translate-y-0.5 min-h-[44px] flex items-center text-sm sm:text-base">
                    About
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-slate-300 hover:text-white transition-all duration-300 hover:-translate-y-0.5 min-h-[44px] flex items-center text-sm sm:text-base">
                    Careers
                  </Link>
                </li>
                <li>
                  <Link href="#" className="text-slate-300 hover:text-white transition-all duration-300 hover:-translate-y-0.5 min-h-[44px] flex items-center text-sm sm:text-base">
                    Press
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 3: Services */}
            <div className="lg:col-span-2">
              <h4 className="text-lg font-semibold text-white mb-5">Services</h4>
              <ul className="space-y-3">
                <li>
                  <Link href="#services" className="text-slate-300 hover:text-white transition-all duration-300 hover:-translate-y-0.5 min-h-[44px] flex items-center text-sm sm:text-base">
                    Monitoring
                  </Link>
                </li>
                <li>
                  <Link href="#services" className="text-slate-300 hover:text-white transition-all duration-300 hover:-translate-y-0.5 min-h-[44px] flex items-center text-sm sm:text-base">
                    Maintenance
                  </Link>
                </li>
                <li>
                  <Link href="#services" className="text-slate-300 hover:text-white transition-all duration-300 hover:-translate-y-0.5 min-h-[44px] flex items-center text-sm sm:text-base">
                    Rental
                  </Link>
                </li>
              </ul>
            </div>

            {/* Column 4: Contact */}
            <div className="lg:col-span-3">
              <h4 className="text-lg font-semibold text-white mb-5">Contact</h4>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-slate-800/80 border border-slate-700 p-2.5 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
                    <Phone className="w-5 h-5 text-[#C85228]" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white block mb-1">Phone</p>
                    <p className="text-sm text-slate-300 block">+250 788 123 456</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-slate-800/80 border border-slate-700 p-2.5 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
                    <MessageSquare className="w-5 h-5 text-[#C85228]" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white block mb-1">WhatsApp</p>
                    <p className="text-sm text-slate-300 block">+250 788 123 456</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-slate-800/80 border border-slate-700 p-2.5 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
                    <Mail className="w-5 h-5 text-[#C85228]" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white block mb-1">Email</p>
                    <p className="text-sm text-slate-300 block">info@difpropertycare.rw</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="w-10 h-10 bg-slate-800/80 border border-slate-700 p-2.5 rounded-xl flex items-center justify-center flex-shrink-0 mt-1">
                    <MapPin className="w-5 h-5 text-[#C85228]" strokeWidth={2} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white block mb-1">Office</p>
                    <p className="text-sm text-slate-300 block">Kigali, Rwanda</p>
                  </div>
                </li>
              </ul>
            </div>
          </div>

          {/* Copyright Bar */}
          <div className="border-t border-slate-700/60 pt-6 mt-12 text-center">
            <p className="text-slate-400 text-xs sm:text-sm">&copy; 2024 DiF Property Care. All rights reserved.</p>
          </div>
        </div>
      </div>
    </footer>
  );
}