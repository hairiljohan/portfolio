// Mirrors the single CSS layout breakpoint, `@media (max-width: 700px)`.
// CSS custom properties can't be used in media queries, so keep the two in
// sync here rather than repeating the number in components.
export const MOBILE_MAX_WIDTH = 700;
export const DESKTOP_MEDIA_QUERY = `(min-width: ${MOBILE_MAX_WIDTH + 1}px)`;
