import { MapPin, ChevronRight } from "lucide-react";
import type { Property } from "../../types";
import { RoleBadge } from "./RoleBadge";

interface PropertyCardProps {
  property: Property;
  isActive?: boolean;
  onClick: () => void;
}

export function PropertyCard({
  property,
  isActive,
  onClick,
}: PropertyCardProps) {
  const address = [property.addressLine1, property.addressLine2]
    .filter(Boolean)
    .join(", ");

  return (
    <button
      onClick={onClick}
      className={`w-full text-left rounded-xl border p-4 transition-all duration-150 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#3b8a39] group ${
        isActive
          ? "border-[#3b8a39] bg-[#3b8a39]/10 shadow-[0_0_0_1px_#3b8a39]"
          : "border-[#243450] bg-[#1a2740] hover:border-[#3b8a39]/50 hover:bg-[#1f2f4a]"
      }`}
    >
      <div className="flex items-center gap-3">
        <div
          className={`flex-none flex h-10 w-10 items-center justify-center rounded-lg ${
            isActive
              ? "bg-[#3b8a39]/20"
              : "bg-[#243450] group-hover:bg-[#2d3f5e]"
          }`}
        >
          <MapPin
            className={`h-5 w-5 ${isActive ? "text-[#4da84b]" : "text-[#8da0bc]"}`}
          />
        </div>

        <div className="min-w-0 flex-1">
          <p
            className={`truncate text-sm font-semibold ${isActive ? "text-[#f0f4ff]" : "text-[#c8d8f0]"}`}
          >
            {property.name}
          </p>
          <p className="mt-0.5 truncate text-xs text-[#566880]">
            {address} · {property.city}
          </p>
        </div>

        <div className="flex-none flex items-center gap-2">
          <RoleBadge role={property.role} />
          <ChevronRight
            className={`h-4 w-4 transition-transform ${isActive ? "text-[#4da84b]" : "text-[#566880] group-hover:translate-x-0.5"}`}
          />
        </div>
      </div>
    </button>
  );
}
