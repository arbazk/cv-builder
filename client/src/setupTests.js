import "@testing-library/jest-dom";

// jsdom has no matchMedia, which some Ant Design components call.
window.matchMedia =
  window.matchMedia ||
  (() => ({
    matches: false,
    addListener: () => {},
    removeListener: () => {},
    addEventListener: () => {},
    removeEventListener: () => {},
  }));
