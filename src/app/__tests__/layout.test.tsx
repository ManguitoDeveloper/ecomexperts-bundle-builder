import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";
import RootLayout from "@/app/layout";

vi.mock("next/font/local", () => ({
  default: () => ({
    variable: "--font-gilroy",
  }),
}));

vi.mock("@vercel/analytics/next", () => ({
  Analytics: () => <div data-testid="vercel-analytics" />,
}));

describe("RootLayout", () => {
  it("renders Analytics alongside children inside body", () => {
    const markup = renderToStaticMarkup(
      <RootLayout params={Promise.resolve({})}>
        <main>Bundle Builder</main>
      </RootLayout>
    );

    const parsedDocument = new DOMParser().parseFromString(markup, "text/html");
    const { body, documentElement } = parsedDocument;

    expect(documentElement.getAttribute("lang")).toBe("en");
    expect(documentElement.classList.contains("--font-gilroy")).toBe(true);

    const child = body.querySelector("main");
    const analytics = body.querySelector('[data-testid="vercel-analytics"]');

    expect(child).not.toBeNull();
    expect(analytics).not.toBeNull();
    expect(child?.textContent).toBe("Bundle Builder");
    expect(analytics?.parentElement).toBe(body);
    expect(child?.contains(analytics)).toBe(false);
    expect(Array.from(body.children).at(-1)).toBe(analytics);
  });
});
