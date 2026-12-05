import { createApi } from "@reduxjs/toolkit/query/react";
import axiosBaseQuery from "./axiosBaseQuery";

export const forumllaryApi = createApi({
  reducerPath: "forumllaryApi",
  baseQuery: axiosBaseQuery,
  tagTypes: ["Forumllary"], // ✅ Caching tag

  endpoints: (builder) => ({
    // ✅ GET All Forumllary (search + uomId filter + pagination)
    getAllForumllary: builder.query({
      query: ({ search, uomId, page = 1, limit = 10 } = {}) => ({
        url: "/forumllary",
        method: "GET",
        params: {
          ...(search ? { search } : {}),
          ...(uomId ? { uomId } : {}),
          page,
          limit,
        },
        returnFullResponse: true, // ✅ pagination bhi milega
      }),
      providesTags: ["Forumllary"],
    }),

    // ✅ GET Forumllary by ID
    getForumllaryById: builder.query({
      query: (id) => ({
        url: `/forumllary/${id}`,
        method: "GET",
      }),
      providesTags: ["Forumllary"],
    }),

    // ✅ ADD Forumllary (POST)
    // body: { itemName, uomId, mrpPerUnit }
    addForumllary: builder.mutation({
      query: (data) => ({
        url: "/forumllary",
        method: "POST",
        data,
      }),
      invalidatesTags: ["Forumllary"],
    }),

    // ✅ EDIT Forumllary (PUT)
    // payload: { id, data: { itemName, uomId, mrpPerUnit } }
    editForumllary: builder.mutation({
      query: ({ id, data }) => ({
        url: `/forumllary/${id}`,
        method: "PUT",
        data,
      }),
      invalidatesTags: ["Forumllary"],
    }),

    // ✅ DELETE Forumllary (DELETE)
    deleteForumllary: builder.mutation({
      query: (id) => ({
        url: `/forumllary/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Forumllary"],
    }),
  }),
});

// ✅ Hooks export
export const {
  useGetAllForumllaryQuery,
  useGetForumllaryByIdQuery,
  useAddForumllaryMutation,
  useEditForumllaryMutation,
  useDeleteForumllaryMutation,
} = forumllaryApi;