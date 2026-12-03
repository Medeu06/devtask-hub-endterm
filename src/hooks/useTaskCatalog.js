import { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import { useDebounce } from './useDebounce.js';
import { fetchTasks } from '../store/slices/tasksSlice.js';
import {
  selectTaskItems,
  selectAssigneesList,
  selectTasksPaginationMeta,
  selectTasksListStatus,
  selectTasksListError,
  selectTasksDataSource,
  selectBookmarkedIds,
} from '../store/selectors/appSelectors.js';

export function useTaskCatalog() {
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  const items = useSelector(selectTaskItems);
  const assigneesList = useSelector(selectAssigneesList);
  const pagination = useSelector(selectTasksPaginationMeta);
  const listStatus = useSelector(selectTasksListStatus);
  const listError = useSelector(selectTasksListError);
  const dataSource = useSelector(selectTasksDataSource);
  const bookmarkedIds = useSelector(selectBookmarkedIds);

  // Read URL search params
  const urlQ = searchParams.get('q') || '';
  const category = searchParams.get('category') || 'All';
  const status = searchParams.get('status') || 'All';
  const priority = searchParams.get('priority') || 'All';
  const assignee = searchParams.get('assignee') || 'All';
  const sprintId = searchParams.get('sprintId') || 'All';
  const bookmarksOnly = searchParams.get('bookmarks') === '1';
  const sortBy = searchParams.get('sort') || 'newest';
  const page = Math.max(1, parseInt(searchParams.get('page') || '1', 10) || 1);
  const pageSize = Math.max(1, parseInt(searchParams.get('pageSize') || '9', 10) || 9);

  // Controlled search input with debounce
  const [searchInput, setSearchInput] = useState(urlQ);
  const debouncedSearch = useDebounce(searchInput, 320);

  // Keep local searchInput synced when browser back/forward changes URL
  useEffect(() => {
    setSearchInput(urlQ);
  }, [urlQ]);

  const updateUrlParams = useCallback(
    (updates) => {
      const next = new URLSearchParams(searchParams);
      Object.entries(updates).forEach(([key, val]) => {
        const isDefault =
          val === undefined ||
          val === null ||
          val === '' ||
          val === 'All' ||
          (key === 'sort' && val === 'newest') ||
          (key === 'page' && String(val) === '1') ||
          (key === 'pageSize' && String(val) === '9') ||
          (key === 'bookmarks' && val !== '1');

        if (isDefault) {
          next.delete(key);
        } else {
          next.set(key, String(val));
        }
      });

      if (!Object.prototype.hasOwnProperty.call(updates, 'page')) {
        next.delete('page');
      }
      setSearchParams(next);
    },
    [searchParams, setSearchParams]
  );

  // Sync debounced search into URL
  useEffect(() => {
    if (debouncedSearch !== urlQ) {
      updateUrlParams({ q: debouncedSearch });
    }
  }, [debouncedSearch, urlQ, updateUrlParams]);

  // Build stable API query parameters object
  const activeQueryParams = useMemo(
    () => ({
      q: urlQ,
      category,
      status,
      priority,
      assignee,
      sprintId,
      bookmarkedIds: bookmarksOnly ? bookmarkedIds : null,
      sortBy,
      page,
      pageSize,
    }),
    [
      urlQ,
      category,
      status,
      priority,
      assignee,
      sprintId,
      bookmarksOnly,
      bookmarkedIds,
      sortBy,
      page,
      pageSize,
    ]
  );

  // Prevent duplicate identical requests
  const lastQuerySignatureRef = useRef('');

  useEffect(() => {
    const signature = JSON.stringify(activeQueryParams);
    if (signature === lastQuerySignatureRef.current && listStatus === 'succeeded') {
      return;
    }
    lastQuerySignatureRef.current = signature;
    dispatch(fetchTasks(activeQueryParams));
  }, [activeQueryParams, dispatch, listStatus]);

  const refetch = useCallback(() => {
    lastQuerySignatureRef.current = '';
    dispatch(fetchTasks(activeQueryParams));
  }, [dispatch, activeQueryParams]);

  const resetAllFilters = useCallback(() => {
    setSearchInput('');
    lastQuerySignatureRef.current = '';
    setSearchParams(new URLSearchParams());
  }, [setSearchParams]);

  return {
    items,
    assigneesList,
    pagination,
    listStatus,
    listError,
    dataSource,
    filters: {
      searchInput,
      setSearchInput,
      category,
      status,
      priority,
      assignee,
      sprintId,
      bookmarksOnly,
      sortBy,
      page,
      pageSize,
    },
    activeQueryParams,
    updateUrlParams,
    resetAllFilters,
    refetch,
  };
}
