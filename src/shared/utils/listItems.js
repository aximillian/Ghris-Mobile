// Gabungkan halaman tanpa menampilkan ID yang sama dua kali.
export function mergeListItems(previous, incoming) {
  const items = previous.slice();
  for (const item of incoming) {
    const index = items.findIndex(row => row.id === item.id);
    if (index === -1) {
      items.push(item);
    } else {
      items[index] = item;
    }
  }
  return items;
}
