import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, it, expect, vi } from "vitest";
import { Provider } from "react-redux";
import { MemoryRouter, Routes, Route } from "react-router-dom";
import { http, HttpResponse } from "msw";
import { server } from "@/mocks/server";
import { createStore } from "@/redux/store";
import { setActiveProperty, setActiveRole } from "@/redux/slices/propertySlice";
import { PropertyPicker } from "@/screens/properties/PropertyPicker";
import { Dashboard } from "@/screens/dashboard/Dashboard";
import { Role } from "@/types";
import type { RootState } from "@/redux/store";

function renderWithProviders(
  ui: React.ReactElement,
  {
    route = "/",
    preloadedState,
  }: { route?: string; preloadedState?: Partial<RootState> } = {}
) {
  const store = createStore();

  if (preloadedState?.property) {
    if (preloadedState.property.activePropertyId) {
      store.dispatch(
        setActiveProperty({
          id: preloadedState.property.activePropertyId,
          name: preloadedState.property.activePropertyName ?? "",
        })
      );
    }
    if (preloadedState.property.activeRole) {
      store.dispatch(setActiveRole(preloadedState.property.activeRole));
    }
  }

  return {
    store,
    user: userEvent.setup(),
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={[route]}>
          <Routes>
            <Route path="/" element={ui} />
            <Route path="/dashboard" element={<Dashboard />} />
          </Routes>
        </MemoryRouter>
      </Provider>
    ),
  };
}

describe("Property Picker - Pagination", () => {
  it("renders ten items per page by default", async () => {
    renderWithProviders(<PropertyPicker />);

    await waitFor(() => {
      const cards = screen.getAllByRole("button").filter((el) =>
        el.classList.contains("rounded-lg") && el.getAttribute("tabindex") === "0"
      );
      expect(cards).toHaveLength(10);
    });

    expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
  });

  it("navigates between pages", async () => {
    const { user } = renderWithProviders(<PropertyPicker />);

    await waitFor(() => {
      expect(screen.getByText("Page 1 of 3")).toBeInTheDocument();
    });

    await user.click(screen.getByRole("button", { name: "Next page" }));

    await waitFor(() => {
      expect(screen.getByText("Page 2 of 3")).toBeInTheDocument();
    });
  });
});

describe("X-Property-ID header", () => {
  it("sends X-Property-ID on context-aware requests", async () => {
    const headerSpy = vi.fn<(h: string | null) => void>();

    server.use(
      http.get("*/api/properties/:id/role", ({ request }) => {
        headerSpy(request.headers.get("X-Property-ID"));
        return HttpResponse.json({
          role: "manager",
          property_id: "prop-001",
        });
      })
    );

    renderWithProviders(<Dashboard />, {
      route: "/",
      preloadedState: {
        property: {
          activePropertyId: "prop-001",
          activePropertyName: "Oak Avenue Residences",
          activeRole: null,
        },
      },
    });

    await waitFor(() => {
      expect(headerSpy).toHaveBeenCalledWith("prop-001");
    });
  });
});

describe("Permission drift - 403 handling", () => {
  it("hides the manager action button after role downgrade and handles 403", async () => {
    const { user } = renderWithProviders(<Dashboard />, {
      route: "/",
      preloadedState: {
        property: {
          activePropertyId: "prop-001",
          activePropertyName: "Oak Avenue Residences",
          activeRole: Role.Manager,
        },
      },
    });

    await waitFor(() => {
      expect(screen.getByTestId("manager-action-btn")).toBeInTheDocument();
    });

    const downgradeBtn = screen.getByTestId("dev-downgrade-btn");
    await user.click(downgradeBtn);

    await waitFor(() => {
      expect(screen.getByTestId("tenant-message")).toBeInTheDocument();
      expect(
        screen.queryByTestId("manager-action-btn")
      ).not.toBeInTheDocument();
    });
  });

  it("handles 403 from action endpoint gracefully without white-screening", async () => {
    server.use(
      http.get("*/api/properties/:id/role", () => {
        return HttpResponse.json({
          role: "manager",
          property_id: "prop-001",
        });
      }),
      http.post("*/api/action", () => {
        return HttpResponse.json(
          { message: "Forbidden" },
          { status: 403 }
        );
      })
    );

    const { user, store } = renderWithProviders(<Dashboard />, {
      route: "/",
      preloadedState: {
        property: {
          activePropertyId: "prop-001",
          activePropertyName: "Oak Avenue Residences",
          activeRole: Role.Manager,
        },
      },
    });

    await waitFor(() => {
      expect(screen.getByTestId("manager-action-btn")).toBeInTheDocument();
    });

    await user.click(screen.getByTestId("manager-action-btn"));

    await waitFor(() => {
      expect(screen.getByTestId("tenant-message")).toBeInTheDocument();
    });

    expect(store.getState().property.activeRole).toBe(Role.Tenant);
  });
});
