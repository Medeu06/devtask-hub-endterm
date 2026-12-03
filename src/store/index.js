import { configureStore } from '@reduxjs/toolkit';
import tasksReducer from './slices/tasksSlice.js';
import sprintsReducer from './slices/sprintsSlice.js';
import workspaceReducer from './slices/workspaceSlice.js';

export const store = configureStore({
  reducer: {
    tasks: tasksReducer,
    sprints: sprintsReducer,
    workspace: workspaceReducer,
  },
});

export default store;
