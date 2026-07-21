import Link from 'next/link';
import { signOut } from 'next-auth/react';

export default function AdminSidebar() {
  return (
    <aside className="w-64 bg-primary text-white min-h-screen p-6">
      <h2 className="text-xl font-bold mb-8">Admin Dashboard</h2>
      <nav className="space-y-4">
        <Link href="/admin" className="block py-2 px-4 rounded hover:bg-primary/80 transition">Dashboard</Link>
        <Link href="/admin/packages" className="block py-2 px-4 rounded hover:bg-primary/80 transition">Packages</Link>
        <Link href="/admin/services" className="block py-2 px-4 rounded hover:bg-primary/80 transition">Services</Link>
        <Link href="/admin/testimonials" className="block py-2 px-4 rounded hover:bg-primary/80 transition">Testimonials</Link>
        <Link href="/admin/blog" className="block py-2 px-4 rounded hover:bg-primary/80 transition">Blog</Link>
        <Link href="/admin/contacts" className="block py-2 px-4 rounded hover:bg-primary/80 transition">Contact Submissions</Link>
      </nav>
      <button
        onClick={() => signOut()}
        className="mt-8 w-full py-2 px-4 bg-red-600 rounded hover:bg-red-700 transition"
      >
        Sign Out
      </button>
    </aside>
  );
}
