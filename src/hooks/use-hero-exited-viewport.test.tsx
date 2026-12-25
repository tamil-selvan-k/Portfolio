import { act, render, screen, cleanup } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useRef } from "react";
import { useHeroExitedViewport } from "./use-hero-exited-viewport";

class MockIntersectionObserver {
  static instances: MockIntersectionObserver[] = [];
  private callback: IntersectionObserverCallback;
  private target: Element | null = null;
  disconnect = vi.fn();
  observe = vi.fn((target: Element) => { this.target = target; });

  constructor(callback: IntersectionObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.instances.push(this);
  }

  trigger(isIntersecting: boolean) {
    if (!this.target) throw new Error("Observer has no observed target");
    const entry = { isIntersecting, target: this.target } as IntersectionObserverEntry;
    this.callback([entry], this as unknown as IntersectionObserver);
  }
}

function VisibilityHarness() {
  const heroRef = useRef<HTMLElement>(null);
  const hasExited = useHeroExitedViewport(heroRef);

  return (
    <>
      <section ref={heroRef} data-testid="hero" />
      <output data-testid="visibility">{hasExited ? "outside" : "inside"}</output>
    </>
  );
}

describe("useHeroExitedViewport", () => {
  beforeEach(() => {
    MockIntersectionObserver.instances = [];
    vi.stubGlobal("IntersectionObserver", MockIntersectionObserver);
  });

  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  it("keeps floating navigation hidden while the hero is in view", () => {
    render(<VisibilityHarness />);

    expect(screen.getByTestId("visibility")).toHaveTextContent("inside");
    act(() => MockIntersectionObserver.instances[0].trigger(true));
    expect(screen.getByTestId("visibility")).toHaveTextContent("inside");
  });

  it("shows floating navigation only after the hero leaves and hides it again on return", () => {
    render(<VisibilityHarness />);
    const observer = MockIntersectionObserver.instances[0];

    act(() => observer.trigger(false));
    expect(screen.getByTestId("visibility")).toHaveTextContent("outside");

    act(() => observer.trigger(true));
    expect(screen.getByTestId("visibility")).toHaveTextContent("inside");
  });

  it("disconnects the observer when the component unmounts", () => {
    const { unmount } = render(<VisibilityHarness />);
    const observer = MockIntersectionObserver.instances[0];

    unmount();
    expect(observer.disconnect).toHaveBeenCalledOnce();
  });

  it("falls back to scroll and resize events when IntersectionObserver is unavailable", () => {
    vi.stubGlobal("IntersectionObserver", undefined);
    let heroBottom = 800;
    const bounds = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(() => ({
      bottom: heroBottom,
      top: 0,
      left: 0,
      right: 100,
      width: 100,
      height: heroBottom,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }) as DOMRect);

    const { unmount } = render(<VisibilityHarness />);
    expect(screen.getByTestId("visibility")).toHaveTextContent("inside");

    heroBottom = -1;
    act(() => window.dispatchEvent(new Event("scroll")));
    expect(screen.getByTestId("visibility")).toHaveTextContent("outside");

    unmount();
    expect(bounds).toHaveBeenCalled();
    bounds.mockRestore();
  });
});
