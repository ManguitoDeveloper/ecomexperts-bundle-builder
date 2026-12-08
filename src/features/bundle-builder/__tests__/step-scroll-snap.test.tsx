import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BundleBuilder } from "@features/bundle-builder/components/BundleBuilder/BundleBuilder";
import { getBundleCatalog } from "@features/bundle-builder/domain/catalog";
import { createInitialBundleState } from "@features/bundle-builder/domain/reducer";
import { saveBundleState } from "@features/bundle-builder/domain/storage";
import { QueryProvider } from "@shared/providers/QueryProvider";

const STEP_HEADERS = {
  cameras: /^Choose your cameras/i,
  plan: /^Choose your plan/i,
  sensors: /^Choose your sensors/i,
} as const;

function createRect(top: number, height: number): DOMRect {
  return {
    top,
    bottom: top + height,
    left: 0,
    right: 800,
    width: 800,
    height,
    x: 0,
    y: top,
    toJSON: () => ({}),
  };
}

function renderBuilderWithFetch() {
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

  render(
    <QueryProvider>
      <BundleBuilder initialCatalog={catalog} />
    </QueryProvider>
  );

  return { catalog, fetchMock };
}

function getStepSection(headerMatcher: RegExp): HTMLElement {
  const header = screen.getByRole("button", { name: headerMatcher });
  const section = header.closest("section");
  if (!section) {
    throw new Error(`Section not found for ${headerMatcher}`);
  }
  return section;
}

function mockSectionGeometry(
  section: HTMLElement,
  {
    top,
    height,
    regionHeight = 0,
    innerScrollHeight = 0,
    scrollMarginTop = "24px",
  }: {
    top: number;
    height: number;
    regionHeight?: number;
    innerScrollHeight?: number;
    scrollMarginTop?: string;
  }
) {
  vi.spyOn(section, "getBoundingClientRect").mockReturnValue(createRect(top, height));
  section.style.scrollMarginTop = scrollMarginTop;

  const region = section.querySelector('[role="region"]');
  if (region instanceof HTMLElement) {
    vi.spyOn(region, "getBoundingClientRect").mockReturnValue(
      createRect(top + 60, regionHeight)
    );
    const inner = region.firstElementChild;
    if (inner instanceof HTMLElement) {
      Object.defineProperty(inner, "scrollHeight", {
        configurable: true,
        value: innerScrollHeight,
      });
    }
  }
}

function mockViewport({
  scrollY = 0,
  innerHeight = 800,
}: { scrollY?: number; innerHeight?: number } = {}) {
  Object.defineProperty(window, "scrollY", {
    configurable: true,
    writable: true,
    value: scrollY,
  });
  Object.defineProperty(window, "innerHeight", {
    configurable: true,
    writable: true,
    value: innerHeight,
  });
}

function mockReducedMotion(matches: boolean) {
  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn().mockImplementation((query: string) => ({
      matches: query === "(prefers-reduced-motion: reduce)" ? matches : false,
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

describe("step open scroll snap", () => {
  const originalMatchMedia = Object.getOwnPropertyDescriptor(window, "matchMedia");
  const originalInnerHeight = Object.getOwnPropertyDescriptor(window, "innerHeight");
  const originalScrollY = Object.getOwnPropertyDescriptor(window, "scrollY");
  const originalScrollTo = Object.getOwnPropertyDescriptor(window, "scrollTo");
  let scrollToSpy: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    window.localStorage.clear();
    mockViewport({ scrollY: 0, innerHeight: 800 });
    mockReducedMotion(false);
    scrollToSpy = vi.fn();
    Object.defineProperty(window, "scrollTo", {
      configurable: true,
      writable: true,
      value: scrollToSpy,
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
    if (originalMatchMedia) {
      Object.defineProperty(window, "matchMedia", originalMatchMedia);
    } else {
      delete (window as { matchMedia?: typeof window.matchMedia }).matchMedia;
    }
    if (originalInnerHeight) {
      Object.defineProperty(window, "innerHeight", originalInnerHeight);
    }
    if (originalScrollY) {
      Object.defineProperty(window, "scrollY", originalScrollY);
    }
    if (originalScrollTo) {
      Object.defineProperty(window, "scrollTo", originalScrollTo);
    } else {
      delete (window as { scrollTo?: typeof window.scrollTo }).scrollTo;
    }
  });

  it("scrolls immediately to the post-collapse position when opening a lower step via header click", () => {
    mockViewport({ scrollY: 200, innerHeight: 800 });
    renderBuilderWithFetch();

    mockSectionGeometry(getStepSection(STEP_HEADERS.cameras), {
      top: -100,
      height: 420,
      regionHeight: 350,
    });
    mockSectionGeometry(getStepSection(STEP_HEADERS.plan), {
      top: 750,
      height: 70,
      regionHeight: 0,
      innerScrollHeight: 400,
      scrollMarginTop: "24px",
    });

    fireEvent.click(screen.getByRole("button", { name: STEP_HEADERS.plan }));

    expect(scrollToSpy).toHaveBeenCalledTimes(1);
    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 576,
      behavior: "smooth",
    });
  });

  it("scrolls immediately to the post-collapse position when clicking a Next button", () => {
    mockViewport({ scrollY: 100, innerHeight: 800 });
    renderBuilderWithFetch();

    mockSectionGeometry(getStepSection(STEP_HEADERS.cameras), {
      top: -50,
      height: 370,
      regionHeight: 300,
    });
    mockSectionGeometry(getStepSection(STEP_HEADERS.plan), {
      top: 700,
      height: 70,
      regionHeight: 0,
      innerScrollHeight: 450,
      scrollMarginTop: "24px",
    });

    fireEvent.click(screen.getByRole("button", { name: "Next: Choose your plan" }));

    expect(scrollToSpy).toHaveBeenCalledTimes(1);
    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 476,
      behavior: "smooth",
    });
  });

  it("does not subtract lower step height when opening a step above the currently open step", () => {
    const catalog = getBundleCatalog();
    const savedState = createInitialBundleState(catalog);
    savedState.openStepId = "sensors";
    saveBundleState(savedState, catalog);

    mockViewport({ scrollY: 500, innerHeight: 800 });
    renderBuilderWithFetch();

    mockSectionGeometry(getStepSection(STEP_HEADERS.sensors), {
      top: 100,
      height: 490,
      regionHeight: 420,
    });
    mockSectionGeometry(getStepSection(STEP_HEADERS.cameras), {
      top: -300,
      height: 70,
      regionHeight: 0,
      innerScrollHeight: 400,
      scrollMarginTop: "24px",
    });

    fireEvent.click(screen.getByRole("button", { name: STEP_HEADERS.cameras }));

    expect(scrollToSpy).toHaveBeenCalledTimes(1);
    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 176,
      behavior: "smooth",
    });
  });

  it("clamps computed scroll top to zero", () => {
    mockViewport({ scrollY: 100, innerHeight: 800 });
    renderBuilderWithFetch();

    mockSectionGeometry(getStepSection(STEP_HEADERS.cameras), {
      top: -120,
      height: 570,
      regionHeight: 500,
    });
    mockSectionGeometry(getStepSection(STEP_HEADERS.plan), {
      top: 350,
      height: 70,
      regionHeight: 0,
      innerScrollHeight: 400,
      scrollMarginTop: "24px",
    });

    fireEvent.click(screen.getByRole("button", { name: STEP_HEADERS.plan }));

    expect(scrollToSpy).toHaveBeenCalledTimes(1);
    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
  });

  it("uses auto scroll behavior when prefers-reduced-motion is active", () => {
    mockReducedMotion(true);
    mockViewport({ scrollY: 0, innerHeight: 800 });
    renderBuilderWithFetch();

    mockSectionGeometry(getStepSection(STEP_HEADERS.cameras), {
      top: 0,
      height: 270,
      regionHeight: 200,
    });
    mockSectionGeometry(getStepSection(STEP_HEADERS.plan), {
      top: 700,
      height: 70,
      regionHeight: 0,
      innerScrollHeight: 400,
      scrollMarginTop: "24px",
    });

    fireEvent.click(screen.getByRole("button", { name: STEP_HEADERS.plan }));

    expect(scrollToSpy).toHaveBeenCalledTimes(1);
    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 476,
      behavior: "auto",
    });
  });

  it("skips scrolling when projected expanded height fits in viewport and scrolls when it overflows", () => {
    mockViewport({ scrollY: 100, innerHeight: 800 });
    renderBuilderWithFetch();

    mockSectionGeometry(getStepSection(STEP_HEADERS.cameras), {
      top: -50,
      height: 370,
      regionHeight: 300,
    });
    mockSectionGeometry(getStepSection(STEP_HEADERS.plan), {
      top: 420,
      height: 70,
      regionHeight: 0,
      innerScrollHeight: 350,
      scrollMarginTop: "24px",
    });

    fireEvent.click(screen.getByRole("button", { name: STEP_HEADERS.plan }));
    expect(scrollToSpy).not.toHaveBeenCalled();

    mockSectionGeometry(getStepSection(STEP_HEADERS.sensors), {
      top: 120,
      height: 70,
      regionHeight: 0,
      innerScrollHeight: 650,
      scrollMarginTop: "24px",
    });

    fireEvent.click(screen.getByRole("button", { name: STEP_HEADERS.sensors }));
    expect(scrollToSpy).toHaveBeenCalledTimes(1);
    expect(scrollToSpy).toHaveBeenCalledWith({
      top: 196,
      behavior: "smooth",
    });
  });

  it("does not scroll on restore, collapsing, reset, or throw when window.scrollTo is missing", () => {
    const catalog = getBundleCatalog();
    const savedState = createInitialBundleState(catalog);
    savedState.openStepId = "plan";
    saveBundleState(savedState, catalog);

    mockViewport({ scrollY: 200, innerHeight: 800 });
    renderBuilderWithFetch();

    expect(screen.getByRole("button", { name: STEP_HEADERS.plan })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    expect(scrollToSpy).not.toHaveBeenCalled();

    mockSectionGeometry(getStepSection(STEP_HEADERS.plan), {
      top: 300,
      height: 450,
      regionHeight: 380,
    });
    fireEvent.click(screen.getByRole("button", { name: STEP_HEADERS.plan }));
    expect(scrollToSpy).not.toHaveBeenCalled();

    mockSectionGeometry(getStepSection(STEP_HEADERS.cameras), {
      top: -200,
      height: 70,
      regionHeight: 0,
      innerScrollHeight: 400,
    });
    fireEvent.click(screen.getByRole("button", { name: "Reset to default" }));
    expect(screen.getByRole("button", { name: STEP_HEADERS.cameras })).toHaveAttribute(
      "aria-expanded",
      "true"
    );
    expect(scrollToSpy).not.toHaveBeenCalled();

    Object.defineProperty(window, "scrollTo", {
      configurable: true,
      writable: true,
      value: undefined,
    });
    mockSectionGeometry(getStepSection(STEP_HEADERS.sensors), {
      top: 700,
      height: 70,
      regionHeight: 0,
      innerScrollHeight: 450,
    });

    expect(() => {
      fireEvent.click(screen.getByRole("button", { name: STEP_HEADERS.sensors }));
    }).not.toThrow();
  });
});
