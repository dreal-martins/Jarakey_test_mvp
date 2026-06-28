import {
  ArrowLeft,
  CheckCircle2,
  FlaskConical,
  Loader2,
  Lock,
  MapPin,
  ShieldAlert,
  ShieldCheck,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import { useState } from "react";
import Header from "../components/ui/Header";
import { usePropertyContext } from "../context/PropertyContext";
import { useToast } from "../context/ToastContext";
import {
  devDowngrade,
  devUpgrade,
  fetchPropertyRole,
  postAction,
} from "../lib/api";

interface ActionPageProps {
  onBack: () => void;
}

export function ActionPage({ onBack }: ActionPageProps) {
  const { activeProperty, activeRole, updateRole } = usePropertyContext();
  const { addToast } = useToast();

  const [actionLoading, setActionLoading] = useState(false);
  const [downgradeLoading, setDowngradeLoading] = useState(false);
  const [upgradeLoading, setUpgradeLoading] = useState(false);

  if (!activeProperty || !activeRole) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#071629]">
        <div className="text-center">
          <ShieldAlert
            className="mx-auto mb-3 h-10 w-10"
            style={{ color: "#3d5570" }}
          />
          <p className="mb-4 text-sm text-[#7a94b0]">
            No active property selected.
          </p>
          <button
            onClick={onBack}
            className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-colors hover:opacity-90 bg-[#3a8a3a]"
          >
            Pick a property
          </button>
        </div>
      </div>
    );
  }

  async function handleAction() {
    if (!activeProperty) return;
    setActionLoading(true);
    try {
      const result = await postAction(activeProperty.id);
      addToast(result.message, "success");
    } catch (err: unknown) {
      const e = err as Error & { status?: number };
      if (e.status === 403) {
        try {
          const fresh = await fetchPropertyRole(activeProperty!.id);
          updateRole(fresh.role);
          addToast("Your role was changed. Manager access revoked.", "error");
        } catch {
          addToast("Access denied. Could not refresh your role.", "error");
        }
      } else {
        addToast(e.message ?? "Action failed. Try again.", "error");
      }
    } finally {
      setActionLoading(false);
    }
  }

  async function handleDevDowngrade() {
    if (!activeProperty) return;
    setDowngradeLoading(true);
    try {
      await devDowngrade(activeProperty.id);
      const fresh = await fetchPropertyRole(activeProperty.id);
      updateRole(fresh.role);
      addToast("Role set to Tenant. UI synced.", "info");
    } catch {
      addToast("Dev downgrade failed.", "error");
    } finally {
      setDowngradeLoading(false);
    }
  }

  async function handleDevUpgrade() {
    if (!activeProperty) return;
    setUpgradeLoading(true);
    try {
      await devUpgrade(activeProperty.id);
      const fresh = await fetchPropertyRole(activeProperty.id);
      updateRole(fresh.role);
      addToast("Role set to Manager. UI synced.", "success");
    } catch {
      addToast("Dev upgrade failed.", "error");
    } finally {
      setUpgradeLoading(false);
    }
  }

  const isManager = activeRole === "Manager";

  return (
    <div className="min-h-screen bg-[#071629]">
      <Header showSearch={false} />

      <main className="mx-auto flex max-w-xl flex-col gap-3 px-5 py-5">
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all hover:opacity-80 bg-transparent border border-[#1e2e42] text-[#7a94b0] w-fit"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to property list
        </button>
        <div className="rounded-xl p-4 bg-[#131f2f] border border-[#1e2e42]">
          <p className="mb-2.5 text-[10px] font-bold uppercase tracking-widest text-[#3d5570]">
            Active property
          </p>
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 flex-none items-center justify-center rounded-lg bg-[#243650]">
                <MapPin className="h-5 w-5" style={{ color: "#4aab4a" }} />
              </div>
              <div>
                <p className="text-sm font-bold text-[#e8f0fa]">
                  {activeProperty.name}
                </p>
                <p className="mt-0.5 text-xs text-[#3d5570]">
                  {activeProperty.addressLine1}
                  {activeProperty.addressLine2
                    ? `, ${activeProperty.addressLine2}`
                    : ""}
                  {" · "}
                  {activeProperty.city}
                </p>
              </div>
            </div>

            <span
              className={`inline-flex flex-none items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                isManager
                  ? "bg-[rgba(58,138,58,0.15)] text-[#4aab4a] border border-[rgba(58,138,58,0.25)]"
                  : "bg-[rgba(61,85,112,0.2)] text-[#7a94b0] border-[#1e2e42]"
              }`}
            >
              <ShieldCheck className="h-3 w-3" />
              {activeRole}
            </span>
          </div>
        </div>

        <div className="rounded-xl p-4 bg-[#131f2f] border border-[#1e2e42]">
          <div className="mb-1.5 flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-[#4aab4a]" />
            <h2 className="text-sm font-bold text-[#e8f0fa]">Manager action</h2>
          </div>
          <p className="mb-4 text-xs leading-relaxed text-[#7a94b0]">
            Approve a maintenance request for this property. Requires Manager
            access, enforced server-side on every call.
          </p>

          {isManager ? (
            <button
              onClick={handleAction}
              disabled={actionLoading}
              data-testid="gated-action-btn"
              className="flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-white transition-all disabled:cursor-not-allowed disabled:opacity-50 bg-[#3a8a3a] hover:bg-[#2d6b2d]"
              onMouseEnter={(e) => {
                if (!actionLoading)
                  (e.currentTarget as HTMLButtonElement).style.background =
                    "#2d6b2d";
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLButtonElement).style.background =
                  "#3a8a3a";
              }}
            >
              {actionLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Processing…
                </>
              ) : (
                <>
                  <CheckCircle2 className="h-4 w-4" />
                  Approve request
                </>
              )}
            </button>
          ) : (
            <div
              data-testid="no-access-message"
              className="flex items-start gap-3 rounded-lg px-3.5 py-3 bg-[#071629] border border-[#1e2e42]"
            >
              <div className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-[rgba(61,85,112,0.2)]">
                <Lock className="h-3.5 w-3.5" style={{ color: "#3d5570" }} />
              </div>
              <div>
                <p className="text-sm font-semibold text-[#7a94b0]">
                  Manager access required
                </p>
                <p className="mt-0.5 text-xs leading-relaxed text-[#3d5570]">
                  Switch to a property where you hold a Manager role to perform
                  this action.
                </p>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-xl p-4 bg-[#131f2f] border border-[#1e2e42]">
          <div className="mb-1.5 flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide bg-[#3a8a3a]/20 text-[#4aab4a] border border-[#3a8a3a]/40">
              <FlaskConical className="h-2.5 w-2.5" />
              Dev only
            </span>
            <h3 className="text-sm font-bold text-[#e8f0fa]">
              Simulate role drift
            </h3>
          </div>

          <p className="mb-4 text-xs leading-relaxed text-[#3d5570]">
            Flip the role server-side and re-sync the UI instantly. Tests
            permission drift mid-session without a page reload.
          </p>

          <div className="mb-3 flex items-center justify-between rounded-lg px-3 py-2.5 bg-[#071629] border border-[#1e2e42]">
            <span className="text-xs text-[#3d5570]">Current server role</span>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                isManager
                  ? "bg-[rgba(58,138,58,0.15)] text-[#4aab4a] border border-[rgba(58,138,58,0.25)]"
                  : "bg-[rgba(61,85,112,0.2)] text-[#7a94b0] border-[#1e2e42]"
              }`}
            >
              <ShieldCheck className="h-3 w-3" />
              {activeRole}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              onClick={handleDevDowngrade}
              disabled={
                downgradeLoading || upgradeLoading || activeRole === "Tenant"
              }
              data-testid="dev-downgrade-btn"
              className="flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40 bg-[#dc2626]/10 border border-[#dc2626]/30 text-[#f87171]"
            >
              {downgradeLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <TrendingDown className="h-3.5 w-3.5" />
              )}
              {downgradeLoading ? "Setting…" : "Set Tenant"}
            </button>

            <button
              onClick={handleDevUpgrade}
              disabled={
                upgradeLoading || downgradeLoading || activeRole === "Manager"
              }
              data-testid="dev-upgrade-btn"
              className="flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-xs font-semibold transition-all disabled:cursor-not-allowed disabled:opacity-40 bg-[#3a8a3a]/12 border border-[#3a8a3a]/30 text-[#4aab4a]"
            >
              {upgradeLoading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <TrendingUp className="h-3.5 w-3.5" />
              )}
              {upgradeLoading ? "Setting…" : "Set Manager"}
            </button>
          </div>

          <p className="mt-2.5 text-[11px] leading-relaxed text-[#3d5570]">
            Buttons auto-disable when you're already at that role.
          </p>
        </div>
      </main>
    </div>
  );
}
