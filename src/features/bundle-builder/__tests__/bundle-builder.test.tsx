import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BundleBuilder } from "@features/bundle-builder/components/BundleBuilder/BundleBuilder";
import { getBundleCatalog } from "@features/bundle-builder/domain/catalog";
import { BUNDLE_STORAGE_KEY } from "@features/bundle-builder/domain/storage";
import { QueryProvider } from "@shared/providers/QueryProvider";
import type { BundleCatalog } from "@features/bundle-builder/types/bundle";

function renderBuilder(catalog: BundleCatalog) {
  return render(
    <QueryProvider>
      <BundleBuilder initialCatalog={catalog} />
    </QueryProvider>
  );
}

function setupBuilderTest() {
  const catalog = getBundleCatalog();
  const fetchMock = vi.fn().mockImplementation(() =>
    Promise.resolve(
      new Response(JSON.stringify(catalog), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      })
    )
  );
  vi.stubGlobal("fetch", fetchMock);

  const user = userEvent.setup();
  const renderResult = renderBuilder(catalog);
  const reviewPanel = screen.getByRole("complementary", {
    name: "Security system summary",
  });

  return {
    catalog,
    fetchMock,
    user,
    reviewPanel,
    ...renderResult,
  };
}

describe("BundleBuilder integration", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it("renders initial Figma Frame 1735 state and syncs /api/bundle without resetting selections", async () => {
    const { fetchMock, reviewPanel } = setupBuilderTest();

    await waitFor(() => {
      expect(fetchMock).toHaveBeenCalledWith(
        "/api/bundle",
        expect.objectContaining({ signal: expect.any(AbortSignal) })
      );
    });

    const camerasStepHeader = screen.getByRole("button", {
      name: /^Choose your cameras/i,
    });
    expect(camerasStepHeader).toHaveAttribute("aria-expanded", "true");
    expect(within(camerasStepHeader).getByText("2 selected")).toBeInTheDocument();

    expect(
      within(reviewPanel).getByLabelText("Wyze Cam v4 quantity: 1")
    ).toBeInTheDocument();
    expect(
      within(reviewPanel).getByLabelText("Wyze Cam Pan v3 quantity: 2")
    ).toBeInTheDocument();
    expect(within(reviewPanel).getByText("$260.79")).toBeInTheDocument();
    expect(within(reviewPanel).getByText("$209.87")).toBeInTheDocument();
    expect(
      within(reviewPanel).getByText(
        "Congrats! You're saving $50.92 on your security bundle!"
      )
    ).toBeInTheDocument();
  });

  it("handles color variant switching and splits multi-variant Review Panel lines", async () => {
    const { user, reviewPanel } = setupBuilderTest();
    const camerasRegion = screen.getByRole("region", {
      name: /Choose your cameras/i,
    });
    const colorGroup = within(camerasRegion).getByRole("group", {
      name: "Wyze Cam v4 color options",
    });
    const camV4Card = colorGroup.closest("article");
    expect(camV4Card).not.toBeNull();

    await user.click(within(colorGroup).getByRole("button", { name: "Black" }));

    expect(
      within(camerasRegion).getByLabelText("Wyze Cam v4 (Black) quantity: 0")
    ).toBeInTheDocument();
    expect(camV4Card?.className).toMatch(/cardSelected/);
    expect(within(reviewPanel).getByText("Wyze Cam v4")).toBeInTheDocument();

    await user.click(
      within(camerasRegion).getByRole("button", {
        name: "Increase quantity for Wyze Cam v4 (Black)",
      })
    );

    expect(
      within(camerasRegion).getByLabelText("Wyze Cam v4 (Black) quantity: 1")
    ).toBeInTheDocument();
    expect(
      within(reviewPanel).getByLabelText("Wyze Cam v4 (White) quantity: 1")
    ).toBeInTheDocument();
    expect(
      within(reviewPanel).getByLabelText("Wyze Cam v4 (Black) quantity: 1")
    ).toBeInTheDocument();

    await user.click(within(colorGroup).getByRole("button", { name: "White" }));
    expect(
      within(camerasRegion).getByLabelText("Wyze Cam v4 (White) quantity: 1")
    ).toBeInTheDocument();
  });

  it("syncs Review Panel steppers back to product cards and recalculates totals", async () => {
    const { user, reviewPanel } = setupBuilderTest();
    const camerasRegion = screen.getByRole("region", {
      name: /Choose your cameras/i,
    });

    await user.click(
      within(reviewPanel).getByRole("button", {
        name: "Increase quantity for Wyze Cam v4",
      })
    );

    expect(
      within(reviewPanel).getByLabelText("Wyze Cam v4 quantity: 2")
    ).toBeInTheDocument();
    expect(
      within(camerasRegion).getByLabelText("Wyze Cam v4 (White) quantity: 2")
    ).toBeInTheDocument();
    expect(within(reviewPanel).getByText("$296.77")).toBeInTheDocument();
    expect(within(reviewPanel).getByText("$237.85")).toBeInTheDocument();
    expect(
      within(reviewPanel).getByText(
        "Congrats! You're saving $58.92 on your security bundle!"
      )
    ).toBeInTheDocument();
  });

  it("toggles accordion steps, advances via Next CTA, and updates plan selection", async () => {
    const { user, reviewPanel } = setupBuilderTest();
    const camerasHeader = screen.getByRole("button", {
      name: /^Choose your cameras/i,
    });
    const planHeader = screen.getByRole("button", {
      name: /^Choose your plan/i,
    });

    await user.click(camerasHeader);
    expect(camerasHeader).toHaveAttribute("aria-expanded", "false");

    await user.click(camerasHeader);
    expect(camerasHeader).toHaveAttribute("aria-expanded", "true");

    await user.click(
      screen.getByRole("button", { name: "Next: Choose your plan" })
    );
    expect(camerasHeader).toHaveAttribute("aria-expanded", "false");
    expect(planHeader).toHaveAttribute("aria-expanded", "true");

    const planRegion = screen.getByRole("region", {
      name: /Choose your plan/i,
    });
    const camPlusCard = within(planRegion)
      .getByRole("heading", { name: "Cam Plus" })
      .closest("article");
    expect(camPlusCard).not.toBeNull();

    if (camPlusCard) {
      await user.click(within(camPlusCard).getByRole("button", { name: "Select" }));
      expect(
        within(camPlusCard).getByRole("button", { name: "Selected" })
      ).toHaveAttribute("aria-pressed", "true");
    }

    expect(within(reviewPanel).getByText("Cam Plus")).toBeInTheDocument();
    expect(within(reviewPanel).getByText("$2.99/mo")).toBeInTheDocument();
    expect(within(reviewPanel).getByText("$250.79")).toBeInTheDocument();
    expect(within(reviewPanel).getByText("$202.87")).toBeInTheDocument();
  });

  it("locks Wyze Sense Hub decrement while sensors are selected and unlocks at zero", async () => {
    const { user } = setupBuilderTest();
    await user.click(
      screen.getByRole("button", { name: /Choose your sensors/i })
    );

    const sensorsRegion = screen.getByRole("region", {
      name: /Choose your sensors/i,
    });
    const decrementHub = within(sensorsRegion).getByRole("button", {
      name: "Decrease quantity for Wyze Sense Hub (Required)",
    });
    const decrementMotion = within(sensorsRegion).getByRole("button", {
      name: "Decrease quantity for Wyze Sense Motion Sensor",
    });

    expect(decrementHub).toBeDisabled();

    await user.click(decrementMotion);
    expect(decrementHub).toBeDisabled();

    await user.click(decrementMotion);
    expect(
      within(sensorsRegion).getByLabelText("Wyze Sense Motion Sensor quantity: 0")
    ).toBeInTheDocument();
    expect(decrementHub).toBeEnabled();

    await user.click(decrementHub);
    expect(
      within(sensorsRegion).getByLabelText("Wyze Sense Hub (Required) quantity: 0")
    ).toBeInTheDocument();
  });

  it("opens and closes Learn More and Checkout modals via buttons and Escape", async () => {
    const { user } = setupBuilderTest();
    const camerasRegion = screen.getByRole("region", {
      name: /Choose your cameras/i,
    });

    const learnMoreButtons = within(camerasRegion).getAllByRole("button", {
      name: "Learn More",
    });
    await user.click(learnMoreButtons[0]);

    const learnMoreDialog = screen.getByRole("dialog");
    expect(
      within(learnMoreDialog).getByRole("heading", { name: "Wyze Cam v4" })
    ).toBeInTheDocument();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(learnMoreButtons[0]);
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", { name: "Close" })
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Checkout" }));
    const checkoutDialog = screen.getByRole("dialog");
    expect(
      within(checkoutDialog).getByRole("heading", {
        name: "Bundle Order Summary",
      })
    ).toBeInTheDocument();
    expect(within(checkoutDialog).getByText("$209.87")).toBeInTheDocument();

    await user.click(
      within(checkoutDialog).getByRole("button", { name: "Done" })
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("saves configuration to localStorage, restores on remount, and resets to default", async () => {
    const { catalog, user, reviewPanel, unmount } = setupBuilderTest();
    const camerasRegion = screen.getByRole("region", {
      name: /Choose your cameras/i,
    });
    const colorGroup = within(camerasRegion).getByRole("group", {
      name: "Wyze Cam v4 color options",
    });

    await user.click(within(colorGroup).getByRole("button", { name: "Black" }));
    await user.click(
      within(camerasRegion).getByRole("button", {
        name: "Increase quantity for Wyze Cam v4 (Black)",
      })
    );
    await user.click(
      screen.getByRole("button", { name: "Next: Choose your plan" })
    );

    const planRegion = screen.getByRole("region", {
      name: /Choose your plan/i,
    });
    const camPlusCard = within(planRegion)
      .getByRole("heading", { name: "Cam Plus" })
      .closest("article");
    if (camPlusCard) {
      await user.click(within(camPlusCard).getByRole("button", { name: "Select" }));
    }

    await user.click(
      within(reviewPanel).getByRole("button", {
        name: "Save my system for later",
      })
    );

    expect(window.localStorage.getItem(BUNDLE_STORAGE_KEY)).not.toBeNull();
    expect(within(reviewPanel).getByRole("status")).toHaveTextContent(
      "Saved! Your system will be restored when you return."
    );
    expect(
      within(reviewPanel).getByRole("button", { name: "Reset to default" })
    ).toBeInTheDocument();

    unmount();

    renderBuilder(catalog);
    const restoredReview = screen.getByRole("complementary", {
      name: "Security system summary",
    });

    expect(
      screen.getByRole("button", { name: /^Choose your plan/i })
    ).toHaveAttribute("aria-expanded", "true");
    expect(
      within(restoredReview).getByLabelText("Wyze Cam v4 (White) quantity: 1")
    ).toBeInTheDocument();
    expect(
      within(restoredReview).getByLabelText("Wyze Cam v4 (Black) quantity: 1")
    ).toBeInTheDocument();
    expect(within(restoredReview).getByText("Cam Plus")).toBeInTheDocument();

    await user.click(
      within(restoredReview).getByRole("button", { name: "Reset to default" })
    );

    expect(window.localStorage.getItem(BUNDLE_STORAGE_KEY)).toBeNull();
    expect(
      screen.getByRole("button", { name: /^Choose your cameras/i })
    ).toHaveAttribute("aria-expanded", "true");
    expect(within(restoredReview).getByText("$209.87")).toBeInTheDocument();
    expect(
      within(restoredReview).queryByRole("button", { name: "Reset to default" })
    ).not.toBeInTheDocument();
  });

  it("shows empty-bundle Review Panel state when all items are removed and restores starter bundle", async () => {
    const { user, reviewPanel } = setupBuilderTest();

    await user.click(
      within(reviewPanel).getByRole("button", {
        name: "Decrease quantity for Wyze Cam v4",
      })
    );

    const decrementCamPan = within(reviewPanel).getByRole("button", {
      name: "Decrease quantity for Wyze Cam Pan v3",
    });
    await user.click(decrementCamPan);
    await user.click(decrementCamPan);

    const decrementMotion = within(reviewPanel).getByRole("button", {
      name: "Decrease quantity for Wyze Sense Motion Sensor",
    });
    await user.click(decrementMotion);
    await user.click(decrementMotion);

    await user.click(
      within(reviewPanel).getByRole("button", {
        name: "Decrease quantity for Wyze Sense Hub (Required)",
      })
    );

    const decrementMicroSd = within(reviewPanel).getByRole("button", {
      name: "Decrease quantity for Wyze MicroSD Card (256GB)",
    });
    await user.click(decrementMicroSd);
    await user.click(decrementMicroSd);

    await user.click(
      screen.getByRole("button", { name: /^Choose your plan/i })
    );
    const planRegion = screen.getByRole("region", {
      name: /Choose your plan/i,
    });
    const noPlanCard = within(planRegion)
      .getByRole("heading", { name: "No Monitoring Plan" })
      .closest("article");
    expect(noPlanCard).not.toBeNull();
    if (noPlanCard) {
      await user.click(within(noPlanCard).getByRole("button", { name: "Select" }));
    }

    expect(
      within(reviewPanel).getByRole("button", { name: "Checkout" })
    ).toBeDisabled();
    expect(
      within(reviewPanel).queryByText("Fast Shipping")
    ).not.toBeInTheDocument();
    expect(
      within(reviewPanel).queryByText(/Congrats! You're saving/i)
    ).not.toBeInTheDocument();
    expect(
      within(reviewPanel).queryByText(/as low as/i)
    ).not.toBeInTheDocument();
    expect(within(reviewPanel).getByText("$0.00")).toBeInTheDocument();

    const restoreButton = within(reviewPanel).getByRole("button", {
      name: "Restore starter bundle",
    });
    expect(restoreButton).toBeInTheDocument();

    await user.click(restoreButton);

    expect(
      within(reviewPanel).getByRole("button", { name: "Checkout" })
    ).toBeEnabled();
    expect(within(reviewPanel).getByText("Fast Shipping")).toBeInTheDocument();
    expect(
      within(reviewPanel).getByText(
        "Congrats! You're saving $50.92 on your security bundle!"
      )
    ).toBeInTheDocument();
    expect(
      within(reviewPanel).getByText("as low as $17.49/mo")
    ).toBeInTheDocument();
    expect(within(reviewPanel).getByText("$209.87")).toBeInTheDocument();
    expect(
      within(reviewPanel).queryByRole("button", {
        name: "Restore starter bundle",
      })
    ).not.toBeInTheDocument();
  });
});
