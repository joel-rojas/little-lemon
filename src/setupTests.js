// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';

// jsdom has no layout, so it does not implement scrolling and logs a
// "Not implemented" error whenever the app resets the viewport after a route
// change. Stubbing it keeps that out of the test output; the assertions that
// care about it spy on this function.
window.scrollTo = jest.fn();

beforeEach(() => {
  window.scrollTo.mockClear();
});
