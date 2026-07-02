import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { setActiveRole, clearActiveRole } from "@/redux/slices/propertySlice";
import { addToast } from "@/redux/slices/uiSlice";
import { useGetRoleQuery } from "@/redux/api-slice/role";
import { usePerformAction } from "./hooks/usePerformAction";
import { Role } from "@/types";
import { Button, RoleBadge, ErrorState } from "@/components/ui";
import { Skeleton } from "@/components/ui/Skeleton";
import { DevControl } from "@/screens/dashboard/components/DevControl";

export function Dashboard() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { activePropertyId, activePropertyName, activeRole } = useAppSelector(
    (s) => s.property,
  );

  useEffect(() => {
    if (!activePropertyId) {
      navigate("/", { replace: true });
    }
  }, [activePropertyId, navigate]);

  const {
    data: roleData,
    isLoading: roleLoading,
    isError: roleError,
    refetch: refetchRole,
  } = useGetRoleQuery(activePropertyId!, {
    skip: !activePropertyId,
  });

  // Clear activeRole and refetch whenever property changes
  useEffect(() => {
    if (activePropertyId) {
      dispatch(clearActiveRole());
      refetchRole();
    }
  }, [activePropertyId, dispatch, refetchRole]);

  // Update activeRole when roleData arrives
  useEffect(() => {
    if (roleData?.role) {
      dispatch(setActiveRole(roleData.role));
    }
  }, [roleData?.role, dispatch]);

  const { performAction, isLoading: actionLoading } = usePerformAction({
    onPermissionDenied: () => {
      dispatch(setActiveRole(Role.Tenant));
      dispatch(
        addToast({
          type: "error",
          message: "Permission denied. Your role has been changed to Tenant.",
        }),
      );
      refetchRole();
    },
  });

  if (!activePropertyId) return null;

  const displayRole = activeRole ?? roleData?.role ?? null;
  const isManager = displayRole === Role.Manager;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-semibold text-gray-900">
          {activePropertyName}
        </h1>
        <div className="mt-1 flex items-center gap-2">
          <span className="text-sm text-gray-500">Your role:</span>
          {roleLoading ? (
            <Skeleton className="h-5 w-16 rounded-full" />
          ) : roleError ? (
            <span className="text-sm text-red-500">Unable to load role</span>
          ) : displayRole ? (
            <RoleBadge role={displayRole} />
          ) : null}
        </div>
      </div>

      {roleError && (
        <ErrorState
          message="Failed to fetch your role for this property."
          onRetry={refetchRole}
        />
      )}

      {!roleLoading && !roleError && (
        <div className="rounded-lg border border-gray-200 bg-white p-6">
          <h2 className="mb-2 text-lg font-medium text-gray-900">
            Property Actions
          </h2>

          {isManager ? (
            <div>
              <p className="mb-4 text-sm text-gray-600">
                As a Manager, you can perform administrative actions on this
                property.
              </p>
              <Button
                onClick={performAction}
                loading={actionLoading}
                data-testid="manager-action-btn"
              >
                Perform Manager Action
              </Button>
            </div>
          ) : (
            <p className="text-sm text-gray-500" data-testid="tenant-message">
              You are a Tenant on this property. Manager actions are not
              available.
            </p>
          )}
        </div>
      )}

      {isManager && <DevControl />}
    </div>
  );
}
