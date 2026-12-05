import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "./axiosBaseQuery";

export const uomApi = createApi({
  reducerPath: "uomApi",
  baseQuery: axiosBaseQuery,
  tagTypes: ["UOM"], // ✅ Caching tag

  endpoints: (builder) => ({
    // ✅ GET All UOM (search + isActive + pagination)
    getAllUOM: builder.query({
      query: ({ search, isActive, page = 1, limit = 10 } = {}) => ({
        url: "/uom",
        method: "GET",
        params: {
          ...(search ? { search } : {}),
          ...(isActive !== undefined ? { isActive } : {}),
          page,
          limit,
        },
        returnFullResponse: true, // ✅ pagination bhi milega
      }),
      providesTags: ["UOM"],
    }),

    // ✅ GET UOM by ID
    getUOMById: builder.query({
      query: (id) => ({
        url: `/uom/${id}`,
        method: "GET",
      }),
      providesTags: ["UOM"],
    }),

    // ✅ ADD UOM (POST)
    addUOM: builder.mutation({
      query: (data) => ({
        url: "/uom",
        method: "POST",
        data,
      }),
      invalidatesTags: ["UOM"],
    }),

    // ✅ EDIT UOM (PUT)
    editUOM: builder.mutation({
      query: ({ id, data }) => ({
        url: `/uom/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["UOM"],
    }),

    // ✅ DELETE UOM (DELETE)
    deleteUOM: builder.mutation({
      query: (id) => ({
        url: `/uom/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["UOM"],
    }),
  }),
});

// ✅ Hooks export
export const {
  useGetAllUOMQuery,
  useGetUOMByIdQuery,
  useAddUOMMutation,
  useEditUOMMutation,
  useDeleteUOMMutation,
} = uomApi;