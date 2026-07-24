'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut, useSession } from 'next-auth/react';
import {
  LayoutDashboard,
  Package,
  Wrench,
  MessageSquareQuote,
  Mail,
  LogOut,
  ClipboardList,
  ArrowUpCircle,
  Users
} from 'lucide-react';

export default function AdminSidebar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const adminName = session?.user?.name || 'Administrator';
  const initials = adminName
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  const navItems = [
    { href: '/admin', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/admin/packages', label: 'Packages', icon: Package },
    { href: '/admin/services', label: 'Services', icon: Wrench },
    { href: '/admin/testimonials', label: 'Testimonials', icon: MessageSquareQuote },
    { href: '/admin/inspection-requests', label: 'Inspection Requests', icon: ClipboardList },
    { href: '/admin/contacts', label: 'Contact Submissions', icon: Mail },
    { href: '/admin/upgrade-requests', label: 'Upgrade Requests', icon: ArrowUpCircle },
    { href: '/admin/clients', label: 'Clients', icon: Users },
  ];

  return (
    <aside 
      className="fixed left-0 top-0 flex h-screen w-64 flex-col overflow-hidden p-6"
      style={{ backgroundColor: '#1E283A' }}
    >
      {/* Logo & Label */}
      <div className="mb-6 shrink-0 border-b border-white/10 pb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-accent-terracotta flex items-center justify-center text-white font-bold text-lg">
            D
          </div>
          <div>
            <p className="font-bold text-white text-lg">DiF Property Care</p>
            <p className="text-xs text-gray-400">Admin Dashboard</p>
          </div>
        </div>
      </div>

      {/* Admin Profile Card */}
      <div className="mb-6 shrink-0">
        <div className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/10">
          <div className="w-12 h-12 rounded-full bg-accent-terracotta flex items-center justify-center text-white font-bold text-lg">
            {initials}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-semibold text-white truncate">{adminName}</p>
            <span className="inline-block px-2 py-0.5 bg-accent-terracotta/20 text-accent-terracotta text-xs font-medium rounded-full mt-1">
              Super Admin
            </span>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="sidebar-nav min-h-0 flex-1 space-y-1 overflow-y-auto pr-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex items-start gap-3 rounded-2xl px-4 py-3 transition-all duration-200 ${
                isActive
                  ? 'bg-slate-100 text-slate-900 font-bold shadow-sm'
                  : 'text-gray-300 hover:bg-white/5 hover:text-white'
              }`}
            >
              {isActive && (
                <div className="absolute right-0 top-1/2 h-6 w-1.5 -translate-y-1/2 rounded-l-md bg-[#C85228]" />
              )}
              <item.icon className="mt-0.5 w-5 h-5 shrink-0" />
              <span className="min-w-0 whitespace-normal break-words leading-5">
                {item.label}
              </span>
            </Link>
          );
        })}
      </nav>

      {/* Sign Out */}
      <div className="shrink-0 border-t border-white/10 pt-4">
        <button
          onClick={() => signOut()}
          className="flex w-full items-center justify-center gap-2 rounded-lg border border-accent-terracotta px-4 py-3 text-accent-terracotta transition-all duration-200 hover:bg-accent-terracotta/10"
        >
          <LogOut className="w-5 h-5" />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
