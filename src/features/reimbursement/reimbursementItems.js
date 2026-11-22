import {formatAmountInput, parseAmountInput} from "./reimbursementFormat";

// Nomor unik untuk key tiap kartu item.
let nextItemKey = 1;

// Item kosong untuk form baru.
export function emptyItem() {
  const item = {
    key: nextItemKey,
    typeId: "",
    typeName: "",
    amount: "",
    note: "",
    photo: null,
    existingPath: null,
    existingUrl: null,
  };
  nextItemKey++;
  return item;
}

// Item dari pengajuan lama.
export function itemFrom(detail) {
  const item = emptyItem();
  item.typeId = detail.reimbursesTypeId;
  item.typeName = detail.reimbursesTypeName || "";
  item.amount = formatAmountInput(Math.round(detail.reimbursesAmount));
  item.note = detail.reimbursesNote || "";
  item.existingPath = detail.reimbursesPath;
  item.existingUrl = detail.fileUrl;
  return item;
}

// Item awal form.
export function startItems(editing, copyFrom) {
  let source = editing;
  if (!source) {
    source = copyFrom;
  }
  const items = [];
  if (source) {
    for (const detail of source.details) {
      items.push(itemFrom(detail));
    }
  } else {
    items.push(emptyItem());
  }
  return items;
}

// Ganti satu item dalam daftar.
export function replaceItem(items, key, changeItem) {
  const nextItems = [];
  for (const item of items) {
    if (item.key === key) {
      nextItems.push(changeItem(item));
    } else {
      nextItems.push(item);
    }
  }
  return nextItems;
}

// Key item yang belum punya foto nota, baik baru maupun lama.
export function findMissingPhotos(items) {
  const missing = [];
  for (const item of items) {
    if (!item.photo && !item.existingPath) {
      missing.push(item.key);
    }
  }
  return missing;
}

// Jumlah nominal semua item.
export function totalAmount(items) {
  let total = 0;
  for (const item of items) {
    total += parseAmountInput(item.amount);
  }
  return total;
}

// Cek item ini sudah diisi sesuatu.
export function isFilled(item) {
  return (
    item.typeId !== "" ||
    item.amount !== "" ||
    item.note !== "" ||
    item.photo !== null
  );
}

// Ubah isian form jadi data kirim.
export function buildPayload(items) {
  const payload = [];
  for (const item of items) {
    payload.push({
      typeId: item.typeId,
      amount: parseAmountInput(item.amount),
      note: item.note.trim(),
      photo: item.photo,
      existingPath: item.existingPath,
    });
  }
  return payload;
}

// Data draf reimbursement.
export function buildDraft(items, payload) {
  for (const item of payload) {
    if (item.existingPath) {
      return null;
    }
  }
  const draftItems = [];
  const draftPhotos = [];
  for (let index = 0; index < items.length; index++) {
    draftItems.push({
      typeId: payload[index].typeId,
      typeName: items[index].typeName,
      amount: payload[index].amount,
      note: payload[index].note,
    });
    draftPhotos.push(payload[index].photo);
  }
  return {items: draftItems, photos: draftPhotos};
}
