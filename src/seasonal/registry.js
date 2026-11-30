import { lazy } from "react";

export const seasonalRegistry = {
  halloween: lazy(() => import("./themes/halloween/index.js")),
  christmas: lazy(() => import("./themes/christmas/index.js")),
  "todos-santos": lazy(() => import("./themes/todos-santos/index.js")),
};
