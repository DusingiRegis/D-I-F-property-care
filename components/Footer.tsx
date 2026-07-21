import Link from 'next/link';

export default function Footer() {
  return (
    <footer className="bg-bg-card text-text-primary border-t border-border-subtle">
      <div className="max-w-7xl 2xl:max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 2xl:px-12 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div>
            <h3 className="text-2xl font-bold mb-4">DiF Property Care</h3>
            <p className="text-text-muted text-sm sm:text-base">Your Property in Good Hands</p>
          </div>

          <div>
            <h4 className="text-lg font-semibold mb-4">Quick Links</h4>
            <ul className="space-y-2">
              <li><Link href="/about" className="text-text-muted hover:text-accent-terracotta transition-colors min-h-[44px] flex items-center text-sm sm:text-base">About Us</Link></li>
              <li><Link href="/services" className="text-text-muted hover:text-accent-terracotta transition-colors min-h-[44px] flex items-center text-sm sm:text-base">Services</Link></li>
              <li><Link href="/packages" className="text-text-muted hover:text-accent-terracotta transition-colors min-h-[44px] flex items-center text-sm sm:text-base">Packages</Link></li>
              <li><Link href="/contact" className="text-text-muted hover:text-accent-terracotta transition-colors min-h-[44px] flex items-center text-sm sm:text-base">Contact</Link></li>
            </ul>
          </div>

          <div className="md:col-span-2 lg:col-span-1">
            <h4 className="text-lg font-semibold mb-4">Contact Info</h4>
            <ul className="space-y-2 text-text-muted">
              <li className="flex items-center gap-2 text-sm sm:text-base">Phone: +250 788 123 456</li>
              <li className="flex items-center gap-2 text-sm sm:text-base">Email: info@difpropertycare.rw</li>
              <li className="flex items-center gap-2 text-sm sm:text-base">Kigali, Rwanda</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-border-subtle mt-8 pt-8 text-center text-text-muted text-xs sm:text-sm">
          <p>&copy; 2024 DiF Property Care. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
