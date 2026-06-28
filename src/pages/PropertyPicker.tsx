import {
  ArrowRight,
  BuildingIcon,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Users,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useState } from "react";
import { EmptyState } from "../components/ui/EmptyState";
import { ErrorState } from "../components/ui/ErrorState";
import { PropertyCardSkeleton } from "../components/ui/Skeleton";
import { usePropertyContext } from "../context/PropertyContext";
import { useToast } from "../context/ToastContext";
import { fetchProperties, fetchPropertyRole } from "../lib/api";
import type { PaginatedProperties, Property } from "../types";
import Header from "../components/ui/Header";

interface PropertyPickerProps {
  onSelect: () => void;
}

export function PropertyPicker({ onSelect }: PropertyPickerProps) {
  const { activeProperty, setActiveContext } = usePropertyContext();
  const { addToast } = useToast();
  const [page, setPage] = useState(1);
  const [data, setData] = useState<PaginatedProperties | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectingId, setSelectingId] = useState<string | null>(null);
  const [search, setSearch] = useState("");

  const load = useCallback(async (p: number) => {
    setLoading(true);
    setError(null);
    try {
      const result = await fetchProperties(p);
      setData(result);
    } catch {
      setError(
        "Failed to load properties. Check your connection and try again.",
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load(page);
  }, [page, load]);

  useEffect(() => {
    setPage(1);
  }, [search]);

  async function handleSelect(property: Property) {
    setSelectingId(property.id);
    try {
      const roleResp = await fetchPropertyRole(property.id);
      setActiveContext(property, roleResp.role);
      addToast(`Switched to ${property.name}`, "success");
      onSelect();
    } catch {
      addToast("Could not confirm your role for that property.", "error");
    } finally {
      setSelectingId(null);
    }
  }

  const filteredProperties = useMemo(() => {
    if (!data) return [];
    const q = search.trim().toLowerCase();
    if (!q) return data.data;
    return data.data.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.addressLine1.toLowerCase().includes(q) ||
        p.city.toLowerCase().includes(q) ||
        p.role.toLowerCase().includes(q),
    );
  }, [data, search]);

  const totalPages = data ? Math.ceil(data.total / data.perPage) : 0;
  const managerCount =
    data?.data.filter((p) => p.role === "Manager").length ?? 0;

  return (
    <div className="min-h-screen bg-[#071629]">
      <Header
        searchValue={search}
        onSearchChange={setSearch}
        showSearch={true}
      />

      <main className="mx-auto max-w-5xl px-6 py-7">
        <div className="mb-5">
          <span className="mb-2.5 inline-flex items-center gap-1.5 rounded-full border border-[rgba(58,138,58,0.3)] bg-[rgba(58,138,58,0.12)] px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-[#4aab4a]">
            Workspace
          </span>
          <h1 className="text-2xl font-bold tracking-tight text-[#e8f0fa]">
            Select a property
          </h1>
          <p className="mt-1 text-sm text-[#7a94b0]">
            Activate its context, permissions, and dashboard.
          </p>
        </div>

        {data && !loading && (
          <div className="mb-5 grid grid-cols-4 overflow-hidden rounded-xl border border-[#1e2e42] bg-[#0e1e30] text-xs">
            {[
              { val: data.total, label: "Total properties", green: false },
              { val: managerCount, label: "Manager roles", green: true },
              {
                val: data.total - managerCount,
                label: "Tenant roles",
                green: false,
              },
              {
                val: activeProperty?.name ?? "—",
                label: "Active workspace",
                green: !!activeProperty,
              },
            ].map((s, i) => (
              <div
                key={i}
                className={`px-4 py-3 ${i < 3 ? "border-r border-[#1e2e42]" : ""}`}
              >
                <div
                  className={`font-bold leading-none ${s.green ? "text-[#4aab4a]" : "text-[#e8f0fa]"} ${typeof s.val === "string" ? "text-[13px]" : "text-lg"}`}
                >
                  {s.val}
                </div>
                <div className="mt-1 text-[#3d5570]">{s.label}</div>
              </div>
            ))}
          </div>
        )}

        {search.trim() && !loading && (
          <p className="mb-3 text-xs text-[#7a94b0]">
            {filteredProperties.length === 0 ? (
              <>
                No results for{" "}
                <span className="font-semibold text-[#e8f0fa]">"{search}"</span>
              </>
            ) : (
              <>
                {filteredProperties.length} result
                {filteredProperties.length !== 1 ? "s" : ""} for{" "}
                <span className="font-semibold text-[#e8f0fa]">"{search}"</span>
              </>
            )}
          </p>
        )}

        {error ? (
          <ErrorState message={error} onRetry={() => load(page)} />
        ) : loading ? (
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <PropertyCardSkeleton key={i} />
            ))}
          </div>
        ) : filteredProperties.length === 0 && search.trim() ? (
          <EmptyState
            title="No properties found"
            description={`No properties match "${search}". Try a different name or address.`}
          />
        ) : data && data.data.length === 0 ? (
          <EmptyState
            title="No properties found"
            description="You haven't been assigned to any properties yet."
          />
        ) : (
          <>
            <div
              className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3"
              data-testid="property-list"
            >
              {filteredProperties.map((property) => {
                const isActive = activeProperty?.id === property.id;
                const isSelecting = selectingId === property.id;
                const isManager = property.role === "Manager";

                return (
                  <button
                    key={property.id}
                    onClick={() => handleSelect(property)}
                    disabled={isSelecting}
                    className={`relative w-full rounded-xl p-3.5 text-left transition-all disabled:opacity-60 ${
                      isActive
                        ? "border border-[#3a8a3a] bg-[rgba(58,138,58,0.06)]"
                        : "border border-[#1e2e42] bg-[#131f2f] hover:border-[#243650] hover:bg-[#172337]"
                    }`}
                  >
                    {isActive && (
                      <span className="absolute right-2.5 top-2.5 h-1.5 w-1.5 rounded-full bg-[#4aab4a]" />
                    )}

                    <div className="mb-3 flex items-start justify-between">
                      <div
                        className={`flex h-9 w-9 items-center justify-center rounded-lg transition-colors ${
                          isActive
                            ? "bg-[rgba(58,138,58,0.15)]"
                            : "bg-[#1e2e42]"
                        }`}
                      >
                        <BuildingIcon
                          className={`h-4 w-4 ${isActive ? "text-[#4aab4a]" : "text-[#7a94b0]"}`}
                        />
                      </div>

                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide ${
                          isManager
                            ? "border border-[rgba(58,138,58,0.25)] bg-[rgba(58,138,58,0.15)] text-[#4aab4a]"
                            : "border border-[#1e2e42] bg-[rgba(61,85,112,0.2)] text-[#7a94b0]"
                        }`}
                      >
                        {property.role}
                      </span>
                    </div>

                    <div className="mb-0.5 text-sm font-semibold leading-snug text-[#e8f0fa]">
                      <HighlightMatch text={property.name} query={search} />
                    </div>
                    <div className="flex items-start gap-1 text-[11px] text-[#3d5570]">
                      <MapPin className="mt-px h-2.5 w-2.5 shrink-0" />
                      <span>
                        {property.addressLine1}
                        {property.addressLine2
                          ? `, ${property.addressLine2}`
                          : ""}
                        {" · "}
                        {property.city}
                      </span>
                    </div>

                    <div className="mt-3 flex items-center justify-between border-t border-[#1e2e42] pt-2.5">
                      <div className="flex items-center gap-1 text-[11px] text-[#3d5570]">
                        <Users className="h-3 w-3" />
                        {property.unitCount ?? "—"} units
                      </div>

                      {isSelecting ? (
                        <div className="flex items-center gap-1 text-[11px] text-[#4aab4a]">
                          <div className="h-3 w-3 animate-spin rounded-full border-2 border-current border-t-transparent" />
                          Loading…
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-[11px] font-semibold text-[#4aab4a]">
                          View <ArrowRight className="h-3 w-3" />
                        </div>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            {!search.trim() && totalPages > 1 && (
              <div className="mt-5 flex items-center justify-between border-t border-[#1e2e42] pt-4 text-xs">
                <span className="text-[#3d5570]">
                  Showing {(page - 1) * (data?.perPage ?? 0) + 1}–
                  {Math.min(page * (data?.perPage ?? 0), data?.total ?? 0)} of{" "}
                  {data?.total ?? 0} properties
                </span>
                <div className="flex gap-1.5">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page === 1}
                    title="Previous page"
                    aria-label="Previous page"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1e2e42] bg-[#0e1e30] text-[#7a94b0] transition-all disabled:opacity-30"
                  >
                    <ChevronLeft className="h-3.5 w-3.5" />
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                    (p) => (
                      <button
                        key={p}
                        onClick={() => setPage(p)}
                        title={`Go to page ${p}`}
                        aria-label={`Go to page ${p}`}
                        className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-semibold transition-all ${
                          page === p
                            ? "border border-[rgba(58,138,58,0.35)] bg-[rgba(58,138,58,0.15)] text-[#4aab4a]"
                            : "border border-[#1e2e42] bg-[#0e1e30] text-[#7a94b0]"
                        }`}
                      >
                        {p}
                      </button>
                    ),
                  )}
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                    title="Next page"
                    aria-label="Next page"
                    className="flex h-8 w-8 items-center justify-center rounded-lg border border-[#1e2e42] bg-[#0e1e30] text-[#7a94b0] transition-all disabled:opacity-30"
                  >
                    <ChevronRight className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}

function HighlightMatch({ text, query }: { text: string; query: string }) {
  if (!query.trim()) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.trim().toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <span className="rounded px-0.5 bg-[rgba(58,138,58,0.25)] text-[#4aab4a]">
        {text.slice(idx, idx + query.trim().length)}
      </span>
      {text.slice(idx + query.trim().length)}
    </>
  );
}
