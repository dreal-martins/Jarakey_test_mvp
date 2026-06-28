import { BuildingIcon, Search, X } from "lucide-react";
import { useRef, useState } from "react";

interface HeaderProps {
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  showSearch?: boolean;
}

const Header = ({
  searchValue = "",
  onSearchChange,
  showSearch = true,
}: HeaderProps) => {
  const [focused, setFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const hasValue = searchValue.length > 0;

  return (
    <header className="sticky top-0 z-20 border-b border-[#1e2e42] bg-[rgba(14,30,48,0.97)] backdrop-blur-sm">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#3a8a3a]">
            <BuildingIcon className="h-3.5 w-3.5 text-white" />
          </div>
          <span className="text-sm font-bold tracking-tight text-[#e8f0fa]">
            Jarakey
          </span>
        </div>

        {showSearch && (
          <div
            className={`relative flex items-center transition-all duration-200" ${focused || hasValue ? "w-65" : "w-55"}`}
          >
            <Search
              className={`pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 transition-colors duration-150 ${focused ? "text-[#4aab4a]" : "text-[#3d5570]"}`}
            />

            <input
              ref={inputRef}
              value={searchValue}
              onChange={(e) => onSearchChange?.(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              placeholder="Search properties…"
              className={`w-full rounded-lg py-1.5 pl-8 pr-7 text-xs text-[#e8f0fa] outline-none placeholder:text-[#3d5570] transition-all duration-150 ${focused ? "border-[#3a8a3a] bg-[#0a1929]" : "border-[#1e2e42] bg-[#0e1e30]"}`}
            />

            {hasValue && (
              <button
                onMouseDown={(e) => {
                  e.preventDefault();
                  onSearchChange?.("");
                  inputRef.current?.focus();
                }}
                aria-label="Clear search"
                title="Clear search"
                className="absolute right-2 top-1/2 -translate-y-1/2 flex h-4 w-4 items-center justify-center rounded-full transition-colors hover:bg-[#1e2e42]"
              >
                <X className="h-2.5 w-2.5 text-[#7a94b0]" />
              </button>
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
