import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { sprintsApi } from '../../services/sprintsApi.js';
import { fetchTasks } from './tasksSlice.js';

// Secondary Entity & Third Resource Async Thunks
export const fetchSprintsAndAllocations = createAsyncThunk(
  'sprints/fetchSprintsAndAllocations',
  async (_, { rejectWithValue }) => {
    try {
      return await sprintsApi.getSprints();
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка загрузки спринтов');
    }
  }
);

export const createSprint = createAsyncThunk(
  'sprints/createSprint',
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      const created = await sprintsApi.createSprint(payload);
      await dispatch(fetchSprintsAndAllocations());
      return created;
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка создания релиза');
    }
  }
);

export const updateSprint = createAsyncThunk(
  'sprints/updateSprint',
  async ({ id, partialData }, { dispatch, rejectWithValue }) => {
    try {
      const updated = await sprintsApi.updateSprint(id, partialData);
      await dispatch(fetchSprintsAndAllocations());
      return updated;
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка обновления релиза');
    }
  }
);

export const deleteSprint = createAsyncThunk(
  'sprints/deleteSprint',
  async ({ id, refreshTaskParams }, { dispatch, rejectWithValue }) => {
    try {
      await sprintsApi.deleteSprint(id);
      await dispatch(fetchSprintsAndAllocations());
      await dispatch(fetchTasks(refreshTaskParams || {}));
      return id;
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка удаления релиза');
    }
  }
);

export const assignTaskToSprint = createAsyncThunk(
  'sprints/assignTaskToSprint',
  async ({ taskId, sprintId, roleNote, assignedBy, refreshTaskParams }, { dispatch, rejectWithValue }) => {
    try {
      const result = await sprintsApi.assignTaskToSprint({
        taskId,
        sprintId,
        roleNote,
        assignedBy,
      });
      await dispatch(fetchSprintsAndAllocations());
      await dispatch(fetchTasks(refreshTaskParams || {}));
      return result;
    } catch (err) {
      return rejectWithValue(err.message || 'Не удалось назначить задачу в спринт');
    }
  }
);

export const unassignTaskFromSprint = createAsyncThunk(
  'sprints/unassignTaskFromSprint',
  async ({ taskId, refreshTaskParams }, { dispatch, rejectWithValue }) => {
    try {
      const result = await sprintsApi.unassignTaskFromSprint(taskId);
      await dispatch(fetchSprintsAndAllocations());
      await dispatch(fetchTasks(refreshTaskParams || {}));
      return result;
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка снятия задачи со спринта');
    }
  }
);

const initialState = {
  sprints: [],
  allocations: [],
  status: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  error: null,
  mutationLoading: false,
};

const sprintsSlice = createSlice({
  name: 'sprints',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fetchSprintsAndAllocations.pending, (state) => {
        state.status = 'loading';
        state.error = null;
      })
      .addCase(fetchSprintsAndAllocations.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.sprints = action.payload.sprints;
        state.allocations = action.payload.allocations;
      })
      .addCase(fetchSprintsAndAllocations.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload || action.error.message;
      })

      .addCase(createSprint.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(createSprint.fulfilled, (state) => {
        state.mutationLoading = false;
      })
      .addCase(createSprint.rejected, (state) => {
        state.mutationLoading = false;
      })

      .addCase(updateSprint.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(updateSprint.fulfilled, (state) => {
        state.mutationLoading = false;
      })
      .addCase(updateSprint.rejected, (state) => {
        state.mutationLoading = false;
      })

      .addCase(deleteSprint.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(deleteSprint.fulfilled, (state) => {
        state.mutationLoading = false;
      })
      .addCase(deleteSprint.rejected, (state) => {
        state.mutationLoading = false;
      })

      .addCase(assignTaskToSprint.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(assignTaskToSprint.fulfilled, (state) => {
        state.mutationLoading = false;
      })
      .addCase(assignTaskToSprint.rejected, (state) => {
        state.mutationLoading = false;
      })

      .addCase(unassignTaskFromSprint.pending, (state) => {
        state.mutationLoading = true;
      })
      .addCase(unassignTaskFromSprint.fulfilled, (state) => {
        state.mutationLoading = false;
      })
      .addCase(unassignTaskFromSprint.rejected, (state) => {
        state.mutationLoading = false;
      });
  },
});

export default sprintsSlice.reducer;
