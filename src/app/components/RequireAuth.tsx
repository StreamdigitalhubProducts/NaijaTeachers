import { Navigate, useLocation } from "react-router";
import { dashboardPath, getSessionUser, getToken } from "../../lib/apiClient";

/** Guards a page: signed-out users go to login, users with the wrong role go to their own dashboard */
export default function RequireAuth({ roles, children }: { roles?: string[]; children: JSX.Element }) {
  const location = useLocation();
  const user = getSessionUser();
  if (!getToken() || !user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
  if (roles && !roles.includes(user.role.toLowerCase())) return <Navigate to={dashboardPath(user.role)} replace />;
  return children;
}

/** Wraps a page component in RequireAuth for use in the route table */
export const guarded = (Component: () => JSX.Element, roles?: string[]) => () => (
  <RequireAuth roles={roles}><Component /></RequireAuth>
);
