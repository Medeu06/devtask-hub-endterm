import { createSlice } from '@reduxjs/toolkit';
import { userProfileService } from '../../services/userProfileService.js';

const initialState = {
  activeUserUid: null,
  bookmarkedIds: [],
  notesByTaskId: {},
  personalAllocations: [],
  viewMode: 'grid', // 'grid' | 'compact'
  dashboardAssignee: 'All',
  toast: null,
};

const workspaceSlice = createSlice({
  name: 'workspace',
  initialState,
  reducers: {
    hydrateUserWorkspace(state, action) {
      const uid = action.payload || null;
      const loaded = userProfileService.loadUserWorkspace(uid);
      state.activeUserUid = uid;
      state.bookmarkedIds = loaded.bookmarkedIds;
      state.notesByTaskId = loaded.notesByTaskId;
      state.personalAllocations = loaded.personalAllocations;
    },
    toggleUserBookmark(state, action) {
      const taskId = action.payload;
      const updated = userProfileService.toggleBookmark(state.activeUserUid, taskId);
      state.bookmarkedIds = updated.bookmarkedIds;
      state.notesByTaskId = updated.notesByTaskId;
    },
    saveUserTaskNote(state, action) {
      const { taskId, noteText } = action.payload;
      const updated = userProfileService.saveTaskNote(state.activeUserUid, taskId, noteText);
      state.bookmarkedIds = updated.bookmarkedIds;
      state.notesByTaskId = updated.notesByTaskId;
    },
    addPersonalAllocationLog(state, action) {
      const updated = userProfileService.recordPersonalAllocation(
        state.activeUserUid,
        action.payload
      );
      state.personalAllocations = updated.personalAllocations;
    },
    setViewMode(state, action) {
      state.viewMode = action.payload;
    },
    setDashboardAssignee(state, action) {
      state.dashboardAssignee = action.payload;
    },
    showToast(state, action) {
      const payload =
        typeof action.payload === 'string'
          ? { message: action.payload, type: 'success' }
          : action.payload;
      state.toast = {
        id: Date.now(),
        message: payload.message,
        type: payload.type || 'success',
      };
    },
    clearToast(state) {
      state.toast = null;
    },
  },
});

export const {
  hydrateUserWorkspace,
  toggleUserBookmark,
  saveUserTaskNote,
  addPersonalAllocationLog,
  setViewMode,
  setDashboardAssignee,
  showToast,
  clearToast,
} = workspaceSlice.actions;

export default workspaceSlice.reducer;
