import { RouterProvider } from 'react-router';
import { router } from './routes.tsx';
import { SemanticLayerProvider } from './context/SemanticLayerContext';

export default function App() {
  return (
    <SemanticLayerProvider>
      <RouterProvider router={router} />
    </SemanticLayerProvider>
  );
}