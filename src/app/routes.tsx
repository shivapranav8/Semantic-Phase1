import { createBrowserRouter } from "react-router";
import Home from "./pages/Home";
import WorkspaceSettings from "./pages/WorkspaceSettings";
import SemanticLayerDetail from "./pages/SemanticLayerDetail";
import ErrorPage from "./pages/ErrorPage";

export const router = createBrowserRouter([
  {
    path: "/",
    Component: Home,
    errorElement: <ErrorPage />,
  },
  {
    path: "/workspace-settings",
    Component: WorkspaceSettings,
    errorElement: <ErrorPage />,
  },
  {
    path: "/semantic-layer/:id",
    Component: SemanticLayerDetail,
    errorElement: <ErrorPage />,
  },
]);