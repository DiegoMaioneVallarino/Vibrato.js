// Temporary adapter for the bundled legacy ReactDOM. Not the real React 19 client.
export function createRoot(container) {
  return { render(element) { globalThis.ReactDOM.render(element, container); },
    unmount() { globalThis.ReactDOM.unmountComponentAtNode(container); } };
}
