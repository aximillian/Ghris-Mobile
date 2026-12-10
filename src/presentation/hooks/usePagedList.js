import {useCallback, useRef, useState} from "react";
import {mergeListItems} from "../../shared/utils/listItems";

const EMPTY_LIST = {
  items: [],
  page: 0,
  hasMore: true,
  error: null,
  moreError: null,
  refreshing: false,
  loadingMore: false,
};

// Data daftar berhalaman, disimpan terpisah untuk tiap kunci daftar.
export function usePagedList(listKey, readPage) {
  const [lists, setLists] = useState({});
  const listsRef = useRef({});
  const busy = useRef({});
  const readRef = useRef(readPage);
  readRef.current = readPage;

  // Ambil keadaan terakhir satu daftar.
  function savedList(key) {
    if (listsRef.current[key]) {
      return listsRef.current[key];
    }
    return EMPTY_LIST;
  }

  // Ubah sebagian keadaan satu daftar.
  const saveList = useCallback((key, changes) => {
    let saved = EMPTY_LIST;
    if (listsRef.current[key]) {
      saved = listsRef.current[key];
    }
    listsRef.current = {...listsRef.current, [key]: {...saved, ...changes}};
    setLists(listsRef.current);
  }, []);

  // Muat dari halaman 1 sampai halaman terakhir yang sudah terbuka.
  const loadFrom = useCallback(
    async (key, onlyFirstPage) => {
      if (busy.current[key]) {
        return;
      }
      busy.current[key] = true;
      const read = readRef.current;
      let lastPage = 1;
      let saved = EMPTY_LIST;
      if (listsRef.current[key]) {
        saved = listsRef.current[key];
      }
      if (!onlyFirstPage && saved.page > 1) {
        lastPage = saved.page;
      }

      try {
        let items = [];
        let page = 0;
        let hasMore = false;
        for (let nextPage = 1; nextPage <= lastPage; nextPage++) {
          const result = await read(nextPage);
          items = mergeListItems(items, result.items);
          page = nextPage;
          hasMore = result.hasMore;
          if (!hasMore) {
            break;
          }
        }
        saveList(key, {
          items: items,
          page: page,
          hasMore: hasMore,
          error: null,
          moreError: null,
          refreshing: false,
        });
      } catch (error) {
        saveList(key, {error: error.message, refreshing: false});
      }
      busy.current[key] = false;
    },
    [saveList],
  );

  // Muat ulang saat layar tampil, halaman yang terbuka tetap.
  const reload = useCallback(() => {
    loadFrom(listKey, false);
  }, [listKey, loadFrom]);

  // Tarik ke bawah: mulai lagi dari halaman 1.
  function refresh() {
    if (busy.current[listKey]) {
      return;
    }
    saveList(listKey, {refreshing: true});
    loadFrom(listKey, true);
  }

  // Coba lagi setelah gagal memuat.
  function retry() {
    saveList(listKey, {error: null});
    loadFrom(listKey, false);
  }

  // Muat halaman berikutnya saat daftar digulir ke bawah.
  async function loadMore() {
    const key = listKey;
    const saved = savedList(key);
    if (busy.current[key] || saved.page === 0 || !saved.hasMore) {
      return;
    }
    busy.current[key] = true;
    const read = readRef.current;
    saveList(key, {loadingMore: true, moreError: null});
    try {
      const nextPage = saved.page + 1;
      const result = await read(nextPage);
      saveList(key, {
        items: mergeListItems(savedList(key).items, result.items),
        page: nextPage,
        hasMore: result.hasMore,
        loadingMore: false,
      });
    } catch (error) {
      saveList(key, {moreError: error.message, loadingMore: false});
    }
    busy.current[key] = false;
  }

  // Ubah isi daftar di layar tanpa memuat ulang.
  function updateItems(change) {
    saveList(listKey, {items: change(savedList(listKey).items)});
  }

  let current = EMPTY_LIST;
  if (lists[listKey]) {
    current = lists[listKey];
  }

  return {
    items: current.items,
    hasMore: current.hasMore,
    isLoading: current.page === 0 && !current.error,
    isRefreshing: current.refreshing,
    isLoadingMore: current.loadingMore,
    loadError: current.error,
    moreError: current.moreError,
    reload: reload,
    refresh: refresh,
    retry: retry,
    loadMore: loadMore,
    updateItems: updateItems,
  };
}
