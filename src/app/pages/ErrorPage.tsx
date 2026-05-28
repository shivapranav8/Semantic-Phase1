import { useRouteError, isRouteErrorResponse, useNavigate } from 'react-router';

export default function ErrorPage() {
  const error = useRouteError();
  const navigate = useNavigate();

  let title = 'Something went wrong';
  let message = 'An unexpected error occurred.';

  if (isRouteErrorResponse(error)) {
    title = error.status === 404 ? 'Page not found' : `Error ${error.status}`;
    message = error.statusText || message;
  } else if (error instanceof Error) {
    message = error.message;
  }

  return (
    <div className="h-screen flex flex-col items-center justify-center bg-white text-center px-6">
      <p className="text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-3">
        {title}
      </p>
      <p className="text-sm text-neutral-500 max-w-sm mb-6">{message}</p>
      <button
        onClick={() => navigate('/')}
        className="px-4 py-2 bg-neutral-900 text-white text-sm font-medium rounded-lg hover:bg-neutral-700 transition-colors"
      >
        Go home
      </button>
    </div>
  );
}
