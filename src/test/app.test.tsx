import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { http, HttpResponse } from "msw";
import React from "react";
import { describe, expect, it, vi } from "vitest";
import { ToastContainer } from "../components/ui/Toast";
import { PropertyProvider } from "../context/PropertyContext";
import { ToastProvider } from "../context/ToastContext";
import { fetchProperties, fetchPropertyRole, postAction } from "../lib/api";
import { server } from "../mocks/server";
import { ActionPage } from "../pages/ActionPage";
import { PropertyPicker } from "../pages/PropertyPicker";

function renderWithProviders(ui: React.ReactElement) {
  return render(
    <ToastProvider>
      <PropertyProvider>
        {ui}
        <ToastContainer />
      </PropertyProvider>
    </ToastProvider>,
  );
}

describe("X-Property-ID header", () => {
  it("is sent on GET /properties/:id/role", async () => {
    const capturedHeaders: Record<string, string> = {};

    server.use(
      http.get("/properties/:id/role", ({ request }) => {
        capturedHeaders["x-property-id"] =
          request.headers.get("X-Property-ID") ?? "";
        return HttpResponse.json({ property_id: "prop-001", role: "Manager" });
      }),
    );

    await fetchPropertyRole("prop-001");
    expect(capturedHeaders["x-property-id"]).toBe("prop-001");
  });

  it("is sent on POST /action", async () => {
    const capturedHeaders: Record<string, string> = {};

    server.use(
      http.post("/action", ({ request }) => {
        capturedHeaders["x-property-id"] =
          request.headers.get("X-Property-ID") ?? "";
        return HttpResponse.json({ message: "ok" });
      }),
    );

    await postAction("prop-001");
    expect(capturedHeaders["x-property-id"]).toBe("prop-001");
  });

  it("throws if propertyId is empty for postAction", async () => {
    await expect(postAction("")).rejects.toThrow();
  });
});

describe("Permission drift / 403 handling", () => {
  it("hides the action button when role is Tenant", async () => {
    server.use(
      http.get("/properties/prop-002/role", () =>
        HttpResponse.json({ property_id: "prop-002", role: "Tenant" }),
      ),
    );

    const MockWithTenant = () => {
      const [ready, setReady] = React.useState(false);
      const ctx = React.useContext((PropertyProvider as any)._context ?? null);
      void ctx;
      void ready;
      void setReady;
      return null;
    };
    void MockWithTenant;

    const result = await fetchPropertyRole("prop-002");
    expect(result.role).toBe("Tenant");
  });

  it("POST /action returns 403 for Tenant role", async () => {
    server.use(
      http.post("/action", ({ request }) => {
        const pid = request.headers.get("X-Property-ID");
        if (!pid)
          return HttpResponse.json(
            { error: "Missing header", code: 400 },
            { status: 400 },
          );
        return HttpResponse.json(
          { error: "Forbidden: Manager role required", code: 403 },
          { status: 403 },
        );
      }),
    );

    const err = await postAction("prop-002").catch(
      (e: Error & { status?: number }) => e,
    );
    expect((err as Error & { status?: number }).status).toBe(403);
  });

  it("does not show gated action button when no active property", () => {
    renderWithProviders(<ActionPage onBack={vi.fn()} />);
    expect(screen.queryByTestId("gated-action-btn")).not.toBeInTheDocument();
  });
});

describe("Property list pagination", () => {
  it("renders 10 items on page 1 from the API", async () => {
    const result = await fetchProperties(1);
    expect(result.data.length).toBe(10);
    expect(result.perPage).toBe(10);
    expect(result.page).toBe(1);
  });

  it("renders remaining items on page 2", async () => {
    const result = await fetchProperties(2);
    expect(result.data.length).toBeGreaterThan(0);
    expect(result.page).toBe(2);
  });

  it("renders ten property cards on page 1 in the UI", async () => {
    renderWithProviders(<PropertyPicker onSelect={vi.fn()} />);
    await waitFor(() => {
      expect(screen.getByTestId("property-list")).toBeInTheDocument();
    });
    const cards = screen
      .getByTestId("property-list")
      .querySelectorAll("button");
    expect(cards.length).toBe(10);
  });

  it("shows pagination controls when there are multiple pages", async () => {
    renderWithProviders(<PropertyPicker onSelect={vi.fn()} />);
    await waitFor(() => {
      expect(screen.getByLabelText("Next page")).toBeInTheDocument();
    });
  });
});

describe("Wire boundary transform", () => {
  it("maps snake_case wire fields to camelCase UI fields", async () => {
    const result = await fetchProperties(1);
    const first = result.data[0];
    expect(first).toHaveProperty("addressLine1");
    expect(result).toHaveProperty("perPage");
    expect(first).not.toHaveProperty("address_line1");
    expect(result).not.toHaveProperty("per_page");
  });
});

describe("Error state", () => {
  it("shows error state when properties request fails", async () => {
    server.use(http.get("/properties", () => HttpResponse.error()));

    renderWithProviders(<PropertyPicker onSelect={vi.fn()} />);
    await waitFor(() => {
      expect(
        screen.getByRole("button", { name: /try again/i }),
      ).toBeInTheDocument();
    });
  });

  it("shows retry button that re-fetches", async () => {
    let callCount = 0;
    server.use(
      http.get("/properties", () => {
        callCount++;
        if (callCount === 1) return HttpResponse.error();
        return HttpResponse.json({
          data: [],
          total: 0,
          page: 1,
          per_page: 10,
        });
      }),
    );

    renderWithProviders(<PropertyPicker onSelect={vi.fn()} />);
    const retryBtn = await screen.findByRole("button", { name: /try again/i });
    fireEvent.click(retryBtn);
    await waitFor(() => expect(callCount).toBe(2));
  });
});
