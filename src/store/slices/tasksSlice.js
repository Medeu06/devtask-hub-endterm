import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { tasksApi } from '../../services/tasksApi.js';

// 1. Async Thunk: Fetch paginated & filtered tasks list (API-level query params)
export const fetchTasks = createAsyncThunk(
  'tasks/fetchTasks',
  async (queryParams = {}, { rejectWithValue }) => {
    try {
      return await tasksApi.getTasks(queryParams);
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка загрузки списка задач');
    }
  }
);

// 2. Async Thunk: Fetch single task details by ID
export const fetchTaskById = createAsyncThunk(
  'tasks/fetchTaskById',
  async (id, { rejectWithValue }) => {
    try {
      return await tasksApi.getTaskById(id);
    } catch (err) {
      return rejectWithValue(err.message || `Ошибка загрузки задачи ${id}`);
    }
  }
);

// 3. Async Thunks: CRUD Mutations + Refresh affected data
export const createTask = createAsyncThunk(
  'tasks/createTask',
  async ({ newTaskData, refreshParams }, { dispatch, rejectWithValue }) => {
    try {
      const created = await tasksApi.createTask(newTaskData);
      await dispatch(fetchTasks(refreshParams || {}));
      return created;
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка при создании задачи');
    }
  }
);

export const updateTask = createAsyncThunk(
  'tasks/updateTask',
  async ({ id, partialData, refreshParams }, { dispatch, rejectWithValue }) => {
    try {
      const updated = await tasksApi.updateTask(id, partialData);
      await dispatch(fetchTasks(refreshParams || {}));
      return updated;
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка при обновлении задачи');
    }
  }
);

export const deleteTask = createAsyncThunk(
  'tasks/deleteTask',
  async ({ id, refreshParams }, { dispatch, rejectWithValue }) => {
    try {
      await tasksApi.deleteTask(id);
      await dispatch(fetchTasks(refreshParams || {}));
      return id;
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка при удалении задачи');
    }
  }
);

export const resetTasks = createAsyncThunk(
  'tasks/resetTasks',
  async (refreshParams, { dispatch, rejectWithValue }) => {
    try {
      await tasksApi.resetAllTasks();
      await dispatch(fetchTasks(refreshParams || {}));
      return true;
    } catch (err) {
      return rejectWithValue(err.message || 'Ошибка при сбросе каталога');
    }
  }
);

const initialState = {
  items: [],
  allCatalogItems: [],
  assigneesList: [],
  totalItems: 0,
  totalPages: 1,
  page: 1,
  pageSize: 9,
  dataSource: 'network',
  listStatus: 'idle', // 'idle' | 'loading' | 'succeeded' | 'failed'
  listError: null,
  currentListRequestId: null,

  selectedTask: null,
  detailDataSource: 'network',
  detailStatus: 'idle',
  detailError: null,
  currentDetailRequestId: null,

  activeMutationId: null,
};

const tasksSlice = createSlice({
  name: 'tasks',
  initialState,
  reducers: {
    clearSelectedTask(state) {
      state.selectedTask = null;
      state.detailStatus = 'idle';
      state.detailError = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // fetchTasks
      .addCase(fetchTasks.pending, (state, action) => {
        state.listStatus = 'loading';
        state.listError = null;
        state.currentListRequestId = action.meta.requestId;
      })
      .addCase(fetchTasks.fulfilled, (state, action) => {
        if (state.currentListRequestId !== action.meta.requestId) return;
        state.listStatus = 'succeeded';
        state.items = action.payload.items;
        state.allCatalogItems = action.payload.allCatalogItems;
        state.assigneesList = action.payload.assigneesList;
        state.totalItems = action.payload.totalItems;
        state.totalPages = action.payload.totalPages;
        state.page = action.payload.page;
        state.pageSize = action.payload.pageSize;
        state.dataSource = action.payload.source;
        state.currentListRequestId = null;
      })
      .addCase(fetchTasks.rejected, (state, action) => {
        if (state.currentListRequestId !== action.meta.requestId) return;
        state.listStatus = 'failed';
        state.listError = action.payload || action.error.message;
        state.currentListRequestId = null;
      })

      // fetchTaskById
      .addCase(fetchTaskById.pending, (state, action) => {
        state.detailStatus = 'loading';
        state.detailError = null;
        state.currentDetailRequestId = action.meta.requestId;
      })
      .addCase(fetchTaskById.fulfilled, (state, action) => {
        if (state.currentDetailRequestId !== action.meta.requestId) return;
        state.detailStatus = 'succeeded';
        state.selectedTask = action.payload.item;
        state.detailDataSource = action.payload.source;
        state.currentDetailRequestId = null;
      })
      .addCase(fetchTaskById.rejected, (state, action) => {
        if (state.currentDetailRequestId !== action.meta.requestId) return;
        state.detailStatus = 'failed';
        state.detailError = action.payload || action.error.message;
        state.selectedTask = null;
        state.currentDetailRequestId = null;
      })

      // createTask
      .addCase(createTask.pending, (state) => {
        state.activeMutationId = 'CREATE';
      })
      .addCase(createTask.fulfilled, (state) => {
        state.activeMutationId = null;
      })
      .addCase(createTask.rejected, (state) => {
        state.activeMutationId = null;
      })

      // updateTask
      .addCase(updateTask.pending, (state, action) => {
        state.activeMutationId = action.meta.arg.id;
      })
      .addCase(updateTask.fulfilled, (state, action) => {
        state.activeMutationId = null;
        if (state.selectedTask && state.selectedTask.id === action.payload.id) {
          state.selectedTask = action.payload;
        }
      })
      .addCase(updateTask.rejected, (state) => {
        state.activeMutationId = null;
      })

      // deleteTask
      .addCase(deleteTask.pending, (state, action) => {
        state.activeMutationId = action.meta.arg.id;
      })
      .addCase(deleteTask.fulfilled, (state, action) => {
        state.activeMutationId = null;
        if (state.selectedTask && state.selectedTask.id === action.payload) {
          state.selectedTask = null;
        }
      })
      .addCase(deleteTask.rejected, (state) => {
        state.activeMutationId = null;
      });
  },
});

export const { clearSelectedTask } = tasksSlice.actions;
export default tasksSlice.reducer;
