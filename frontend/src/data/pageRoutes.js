import { learningAreas } from "./learningAreas.js";
export const pagePaths = {
  home: "/",
  about: "/ueber-uns",
  privacy: "/datenschutz",
  imprint: "/impressum",
  profile: "/profil",
  dashboard: "/dashboard",
  ...Object.fromEntries(learningAreas.map((area) => ["area:" + area.id, "/lernen/" + area.id])),
};
export const publicPages = [
  "about",
  "privacy",
  "imprint",
  "notfound",
  ...learningAreas.map((area) => "area:" + area.id),
];
export function pageForPath(path) {
  return (
    Object.keys(pagePaths).find((key) => pagePaths[key] === (path.replace(/\/+$/, "") || "/")) ||
    "notfound"
  );
}
