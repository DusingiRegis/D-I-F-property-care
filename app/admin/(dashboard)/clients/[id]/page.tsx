import prisma from "@/lib/prisma";
import Link from "next/link";
import { ArrowLeft, Edit, Home, Package, Calendar, User } from "lucide-react";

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
    case "pending":
      classes = "bg-yellow-100 text-yellow-700";
      label = "Pending";
      break;
    case "approved":
      classes = "bg-green-100 text-green-700";
      label = "Approved";
      break;
    case "declined":
      classes = "bg-red-100 text-red-700";
      label = "Declined";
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

export default async function AdminClientDetail({
  params,
}: {
  params: { id: string };
}) {
  const client = await prisma.client.findUnique({
    where: { id: params.id },
    include: {
      package: true,
      properties: {
        include: {
          updates: {
            orderBy: { createdAt: "desc" },
          },
        },
        orderBy: { createdAt: "desc" },
      },
      upgradeRequests: {
        include: {
          currentPackage: true,
          requestedPackage: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!client) {
    return <div className="text-center py-12">Client not found</div>;
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Link href="/admin/clients" className="text-slate-600 hover:text-[#C85228]">
          <ArrowLeft className="h-5 w-5" />
        </Link>
        <h1 className="text-2xl font-bold text-slate-900">Client Details</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Client Info */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-16 h-16 rounded-full bg-[#C85228] flex items-center justify-center text-white text-2xl font-bold">
                {client.name.charAt(0).toUpperCase()}
              </div>
              <div>
                <h2 className="text-xl font-semibold text-slate-900">{client.name}</h2>
                <p className="text-slate-600">{client.email}</p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <p className="text-sm text-slate-500 mb-1">Phone</p>
                <p className="text-slate-900">{client.phone || "-"}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">Joined</p>
                <p className="text-slate-900">{formatDate(client.createdAt)}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">Status</p>
                <StatusBadge status={client.status} />
              </div>
              <div>
                <p className="text-sm text-slate-500 mb-1">Current Package</p>
                <p className="text-slate-900">{client.package?.name || "None"}</p>
                {client.package && client.packageStartDate && (
                  <p className="text-sm text-slate-500">
                    {formatDate(client.packageStartDate)} - {client.packageEndDate ? formatDate(client.packageEndDate) : "Active"}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Properties and Upgrade Requests */}
        <div className="lg:col-span-2 space-y-8">
          {/* Properties */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <Home className="h-6 w-6 text-[#C85228]" />
              <h2 className="text-xl font-semibold text-slate-900">Properties</h2>
            </div>
            <div className="space-y-4">
              {client.properties.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No properties yet</p>
              ) : (
                client.properties.map((property) => (
                  <div key={property.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-slate-900">{property.address}</p>
                        <p className="text-sm text-slate-500">{property.propertyType || "Property"}</p>
                      </div>
                      <StatusBadge status={property.status} />
                    </div>
                    {property.updates.length > 0 && (
                      <div className="mt-4">
                        <p className="text-sm font-medium text-slate-700 mb-2">Latest Update</p>
                        <div className="bg-slate-50 rounded p-3">
                          <p className="font-medium text-slate-900">{property.updates[0].title}</p>
                          <p className="text-sm text-slate-600 mt-1">{property.updates[0].description}</p>
                          <p className="text-xs text-slate-500 mt-1">
                            {formatDate(property.updates[0].createdAt)}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Upgrade Requests */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
            <div className="flex items-center gap-3 mb-6">
              <Package className="h-6 w-6 text-[#C85228]" />
              <h2 className="text-xl font-semibold text-slate-900">Upgrade Requests</h2>
            </div>
            <div className="space-y-4">
              {client.upgradeRequests.length === 0 ? (
                <p className="text-center text-slate-500 py-8">No upgrade requests yet</p>
              ) : (
                client.upgradeRequests.map((request) => (
                  <div key={request.id} className="border border-slate-200 rounded-lg p-4">
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="font-medium text-slate-900">
                          {request.currentPackage?.name || "None"} → {request.requestedPackage.name}
                        </p>
                        <p className="text-sm text-slate-500 mt-1">
                          <Calendar className="h-3 w-3 inline mr-1" />
                          {formatDate(request.createdAt)}
                        </p>
                      </div>
                      <StatusBadge status={request.status} />
                    </div>
                    {request.note && (
                      <p className="text-sm text-slate-600 mt-3 p-3 bg-slate-50 rounded">
                        {request.note}
                      </p>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
