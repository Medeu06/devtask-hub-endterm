import { API_CONFIG } from './settings.js';
import { storageService } from './storageService.js';

function getStorageKeyForUser(uid) {
  const scope = uid ? `uid_${uid}` : 'guest_session';
  return `${API_CONFIG.USER_PROFILE_PREFIX}${scope}`;
}

export const userProfileService = {
  loadUserWorkspace(uid) {
    const key = getStorageKeyForUser(uid);
    return storageService.readJSON(key, {
      bookmarkedIds: [],
      notesByTaskId: {},
      personalAllocations: [],
    });
  },

  toggleBookmark(uid, taskId) {
    const key = getStorageKeyForUser(uid);
    const current = this.loadUserWorkspace(uid);
    const exists = current.bookmarkedIds.includes(taskId);

    const nextBookmarks = exists
      ? current.bookmarkedIds.filter((id) => id !== taskId)
      : [taskId, ...current.bookmarkedIds];

    const nextNotes = { ...current.notesByTaskId };
    if (exists) {
      delete nextNotes[taskId];
    }

    const nextState = {
      ...current,
      bookmarkedIds: nextBookmarks,
      notesByTaskId: nextNotes,
    };
    storageService.writeJSON(key, nextState);
    return nextState;
  },

  saveTaskNote(uid, taskId, noteText) {
    const key = getStorageKeyForUser(uid);
    const current = this.loadUserWorkspace(uid);
    const nextBookmarks = current.bookmarkedIds.includes(taskId)
      ? current.bookmarkedIds
      : [taskId, ...current.bookmarkedIds];

    const nextState = {
      ...current,
      bookmarkedIds: nextBookmarks,
      notesByTaskId: {
        ...current.notesByTaskId,
        [taskId]: noteText.trim(),
      },
    };
    storageService.writeJSON(key, nextState);
    return nextState;
  },

  recordPersonalAllocation(uid, allocation) {
    if (!uid) return this.loadUserWorkspace(null);
    const key = getStorageKeyForUser(uid);
    const current = this.loadUserWorkspace(uid);
    const nextState = {
      ...current,
      personalAllocations: [allocation, ...current.personalAllocations].slice(0, 25),
    };
    storageService.writeJSON(key, nextState);
    return nextState;
  },
};
