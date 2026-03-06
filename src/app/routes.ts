import { createBrowserRouter } from "react-router";
import Home from "./pages/Home";
import WorkspaceSettings from "./pages/WorkspaceSettings";
import SemanticLayerDetail from "./pages/SemanticLayerDetail";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
  },
  {
    path: "/workspace-settings",
    Component: WorkspaceSettings,
  },
  {
    path: "/semantic-layer/:id",
    Component: SemanticLayerDetail,
  },
]);