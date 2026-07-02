import { useNavigate } from "react-router-dom";
import { useAppSelector, useAppDispatch } from "@/redux/hooks";
import { clearActiveProperty } from "@/redux/slices/propertySlice";
import { baseApi } from "@/redux/api-slice/config";
import { RoleBadge } from "@/components/ui";

export function Header() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { activePropertyName, activeRole } = useAppSelector(
    (s) => s.property
  );

  function handleSwitch() {
    dispatch(clearActiveProperty());
    dispatch(baseApi.util.invalidateTags(["Role"]));
    navigate("/");
  }

  return (
    <header className="border-b border-gray-200 bg-white">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
        <button
          onClick={handleSwitch}
          className="text-lg font-bold tracking-tight text-emerald-700"
        >
          JARAKEY
        </button>

        {activePropertyName && (
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600">{activePropertyName}</span>
            {activeRole && <RoleBadge role={activeRole} />}
            <button
              onClick={handleSwitch}
              className="text-xs text-gray-400 hover:text-gray-600"
            >
              Switch
            </button>
          </div>
        )}

        {!activePropertyName && activeRole == null && (
          <span className="text-sm text-gray-400">
            Select a property to begin
          </span>
        )}
      </div>
    </header>
  );
}
