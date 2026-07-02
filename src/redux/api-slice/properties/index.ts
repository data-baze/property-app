import { baseApi } from "../config";
import type {
  PaginatedResponse,
  Property,
  PaginatedResponseWire,
  PropertyWire,
} from "@/types";
import { transformPaginatedResponse, transformProperty } from "@/types";

export const propertiesApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getProperties: builder.query<
      PaginatedResponse<Property>,
      { page: number; perPage?: number }
    >({
      query: ({ page, perPage = 10 }) =>
        `properties?page=${page}&per_page=${perPage}`,
      transformResponse: (response: PaginatedResponseWire<PropertyWire>) =>
        transformPaginatedResponse(response, transformProperty),
    }),
  }),
});

export const { useGetPropertiesQuery } = propertiesApi;
