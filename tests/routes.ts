// One list of pages for every test (REF-02). It comes from the project data,
// so adding, removing or renaming a project needs no test edits.
import { PROJECTS } from "../src/data/projects.ts";

/** Project ids, which are also the HTML entry names (`<id>.html`). */
export const projectIds = PROJECTS.map((project) => project.id);
/** Project page URLs, e.g. `/netswitch.html`. */
export const projectRoutes = PROJECTS.map((project) => project.link);
/** Home plus every project page. */
export const pageRoutes = ["/", ...projectRoutes];
/** Every page, including the 404 page. */
export const allRoutes = [...pageRoutes, "/404.html"];
/** HTML entry names for the pages with full metadata (home + projects). */
export const pageNames = ["index", ...projectIds];
export const projectCount = PROJECTS.length;
