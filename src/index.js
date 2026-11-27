import React from 'react';
import ReactDOM from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';
import './index.css';
import App from './app/App';
import reportWebVitals from './reportWebVitals';

// The router lives here rather than inside App so that App is just the page
// shell and its routes. Tests wrap it in a MemoryRouter instead, which is what
// lets them render any route directly.
//
// Both future flags opt in to v7 behaviour while staying on v6: navigation
// state updates go through React.startTransition, and relative paths inside a
// splat route resolve the way v7 resolves them. Turning them on now means the
// eventual upgrade is a version bump rather than a behaviour change — and it
// silences v6's deprecation warnings in the meantime.
const ROUTER_FUTURE = {
  v7_startTransition: true,
  v7_relativeSplatPath: true,
};

const root = ReactDOM.createRoot(document.getElementById('root'));
root.render(
  <React.StrictMode>
    <BrowserRouter future={ROUTER_FUTURE}>
      <App />
    </BrowserRouter>
  </React.StrictMode>
);

// If you want to start measuring performance in your app, pass a function
// to log results (for example: reportWebVitals(console.log))
// or send to an analytics endpoint. Learn more: https://bit.ly/CRA-vitals
reportWebVitals();
