import { usePerformActionMutation } from "@/redux/api-slice/role";
import { useAppDispatch } from "@/redux/hooks";
import { addToast } from "@/redux/slices/uiSlice";

interface UsePerformActionOptions {
  onPermissionDenied: () => void;
}

export function usePerformAction({ onPermissionDenied }: UsePerformActionOptions) {
  const [trigger, { isLoading }] = usePerformActionMutation();
  const dispatch = useAppDispatch();

  async function performAction() {
    try {
      const result = await trigger().unwrap();
      dispatch(
        addToast({ type: "success", message: result.message })
      );
    } catch (err: unknown) {
      const error = err as { status?: number };
      if (error.status === 403) {
        onPermissionDenied();
      } else {
        dispatch(
          addToast({
            type: "error",
            message: "Action failed. Please try again.",
          })
        );
      }
    }
  }

  return { performAction, isLoading };
}
