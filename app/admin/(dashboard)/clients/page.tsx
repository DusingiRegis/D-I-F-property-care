import prisma from "@/lib/prisma";
import Link from "next/link";
import { Search, Filter, Eye } from "lucide-react";

// Format date
function formatDate(date: Date | string) {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric"
  });
}

// Status badge component
function StatusBadge({ status }: { status: string }) {
  let classes = "";
  let label = "";

  switch (status) {
    case "onboarding":
      classes = "bg-slate-100 text-slate-700";
      label = "Onboarding";
      break;
    case "active":
      classes = "bg-green-100 text-green-700";
      label = "Active";
      break;
    case "paused":
      classes = "bg-orange-100 text-orange-700";
      label = "Paused";
      break;
    case "cancelled":
      classes = "bg-red-100 text-red-700";
      label = "Cancelled";
      break;
    default:
      classes = "bg-slate-100 text-slate-700";
      label = status.charAt(0).toUpperCase() + status.slice(1);
  }
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-medium ${classes}`}>
      {label}
    </span>
  );
}

export default async function AdminClients() {
  const clients = await prisma.client.findMany({
    include: {
      package: true,
      _count: {
        select: { properties: true }
      }
    },
    orderBy: { createdAt: "desc" }
  });

  return (
    <div>
      {/* Header Bar */}
      <div className="bg-[#1E283A] text-white px-6 py-4 rounded-t-xl mb-0">
        <h1 className="text-xl font-bold">Clients</h1>
      </div>

      {/* Action Bar */}
      <div className="bg-white px-6 py-4 border border-slate-200 border-t-0 flex flex-wrap gap-4 items-center justify-between">
        <div className="flex gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search clients..."
              className="w-full px-4 py-2 pl-10 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#C85228]/50"
            />
          </div>
          <button className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-slate-700 transition hover:bg-slate-100">
            <Filter className="h-4 w-4" />
            Filter
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-slate-200 border-t-0 rounded-b-xl overflow-hidden">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Email</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Phone</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Current Package</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Properties</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Joined</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {clients.map((client) => (
              <tr key={client.id} className="hover:bg-gray-50 transition">
                <td className="px-6 py-4 whitespace-nowrap text-slate-900 font-medium">{client.name}</td>
                <td className="px-6 py-4 whitespace-nowrap text-slate-700">{client.email}</td>
                <td className="px-6 py-4 whitespace-nowrap text-slate-700">{client.phone || "-"}</td>
                <td className="px-6 py-4 whitespace-nowrap text-slate-700">{client.package?.name || "None"}</td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <StatusBadge status={client.status} />
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-slate-700">{client._count.properties}</td>
                <td className="px-6 py-4 whitespace-nowrap text-slate-700">{formatDate(client.createdAt)}</td>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                  <Link
                    href={`/admin/clients/${client.id}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-[#C85228] border border-[#C85228] rounded hover:bg-[#C85228]/10 transition"
                  >
                    <Eye className="w-4 h-4" />
                    View
                  </Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
