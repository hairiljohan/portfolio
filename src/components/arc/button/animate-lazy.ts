// Motion's imperative animate() pulls ~55 KB of animation code with it. The
// button only needs it for label width morphs, so it loads on demand instead
// of sitting in every page's shared chunk (local modification, see README).
export { animate } from "motion/react";
