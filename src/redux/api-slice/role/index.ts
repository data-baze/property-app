import { baseApi } from "../config";
import type {
  RoleResponse,
  RoleResponseWire,
  ActionResponse,
  ActionResponseWire,
} from "@/types";
import { transformRoleResponse } from "@/types";

export const roleApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getRole: builder.query<RoleResponse, string>({
      query: (propertyId) => `properties/${propertyId}/role`,
      transformResponse: (response: RoleResponseWire) =>
        transformRoleResponse(response),
      providesTags: (_result, _error, propertyId) => [
        { type: "Role", id: propertyId },
      ],
    }),

    performAction: builder.mutation<ActionResponse, void>({
      query: () => ({
        url: "action",
        method: "POST",
      }),
      transformResponse: (response: ActionResponseWire) => response,
    }),

    devDowngrade: builder.mutation<{ success: boolean; message: string }, void>({
      query: () => ({
        url: "dev/downgrade",
        method: "POST",
      }),
      invalidatesTags: ["Role"],
    }),
  }),
});

export const {
  useGetRoleQuery,
  usePerformActionMutation,
  useDevDowngradeMutation,
} = roleApi;
