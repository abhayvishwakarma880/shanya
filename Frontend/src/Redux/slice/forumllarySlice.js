import { createAsyncThunk, createSlice } from "@reduxjs/toolkit";
import axiosInstance from "../../helper/axiosInstance";
import { toast } from "sonner";

const initialState = {
  loading: false,
  error: null,
  forumllaryData: [],
  pagination: {
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 0,
  },
};

// GET ALL FORUMLLARY (search + filter + pagination supported by backend)
export const fetchAllForumllary = createAsyncThunk(
  "forumllary/fetchAllForumllary",
  async (params = {}, { rejectWithValue }) => {
    try {
      // params example: { search, uomId, page, limit }
      const response = await axiosInstance.get("/forumllary", {
        params,
      });
      return response.data;
    } catch (error) {
      toast.error(
        error?.response?.data?.message || "Failed to fetch Forumllary data"
      );
      return rejectWithValue(error?.response?.data);
    }
  }
);

const forumllarySlice = createSlice({
  name: "forumllary",
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchAllForumllary.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchAllForumllary.fulfilled, (state, action) => {
        state.loading = false;
        state.forumllaryData = action?.payload?.data || [];
        state.pagination = action?.payload?.pagination || initialState.pagination;
      })
      .addCase(fetchAllForumllary.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export default forumllarySlice.reducer;