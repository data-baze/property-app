import { useDevDowngradeMutation } from "@/redux/api-slice/role";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { setActiveRole } from "@/redux/slices/propertySlice";
import { addToast } from "@/redux/slices/uiSlice";
import { Role } from "@/types";
import { Button } from "@/components/ui";

export function DevControl() {
  const [downgrade, { isLoading }] = useDevDowngradeMutation();
  const dispatch = useAppDispatch();
  const activePropertyId = useAppSelector((s) => s.property.activePropertyId);

  async function handleDowngrade() {
    try {
      await downgrade().unwrap();
      dispatch(setActiveRole(Role.Tenant));
      dispatch(
        addToast({
          type: "info",
          message: "DEV: Role downgraded to Tenant on the server.",
        })
      );
    } catch {
      dispatch(
        addToast({ type: "error", message: "DEV: Downgrade failed." })
      );
    }
  }

  if (!activePropertyId) return null;

  return (
    <div className="rounded-lg border-2 border-dashed border-amber-300 bg-amber-50 p-4">
      <div className="flex items-center gap-2 mb-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-amber-700">
          Dev Control
        </span>
      </div>
      <p className="mb-3 text-sm text-amber-800">
        Simulate permission drift by downgrading the active property role to
        Tenant on the server. The UI will update immediately, but the next
        Manager action will also be rejected server-side.
      </p>
      <Button
        variant="danger"
        onClick={handleDowngrade}
        loading={isLoading}
        data-testid="dev-downgrade-btn"
      >
        Downgrade to Tenant
      </Button>
    </div>
  );
}
