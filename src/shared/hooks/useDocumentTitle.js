import { useEffect } from "react";

const SUFFIX = "Little Lemon";

// The homepage keeps the title already in public/index.html, so there is no
// flash of a different title once React takes over.
const HOME_TITLE = "Little Lemon | Mediterranean Restaurant in Chicago";

/**
 * Sets the document title for the page that calls it. Called with no argument
 * it restores the homepage title.
 *
 * A client-side navigation does not reload the document, so the title is the
 * one piece of page identity a screen reader can fall back on. Every route
 * sets one.
 */
export default function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — ${SUFFIX}` : HOME_TITLE;
  }, [title]);
}
