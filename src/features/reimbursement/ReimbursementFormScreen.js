import React, {useState, useEffect, useMemo} from "react";
import {
  Text,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {useNavigation, useRoute} from "@react-navigation/native";
import Screen from "../../presentation/components/common/Screen";
import ScreenHeader from "../../presentation/components/common/ScreenHeader";
import Button from "../../presentation/components/common/Button";
import SkeletonCards from "../../presentation/components/common/SkeletonCards";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useDiscardGuard} from "../../presentation/hooks/useDiscardGuard";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, SCREEN_MARGIN} from "../../presentation/theme/spacing";
import {TYPOGRAPHY} from "../../presentation/theme/typography";
import {surface} from "../../presentation/theme/commonStyles";
import {
  saveDraft,
  isOfflineError,
  DRAFT_SAVED_MESSAGE,
} from "../../shared/utils/drafts";
import {
  getReimbursementTypes,
  createReimbursement,
  updateReimbursement,
} from "./reimbursementApi";
import {
  emptyItem,
  startItems,
  replaceItem,
  findMissingPhotos,
  totalAmount,
  isFilled,
  buildPayload,
  buildDraft,
} from "./reimbursementItems";
import ReimbursementItemCard from "./ReimbursementItemCard";
import ReimbursementTypeSheet from "./ReimbursementTypeSheet";
import ReimbursementFormFooter from "./ReimbursementFormFooter";

const MAX_ITEMS = 10;

// Judul, kartu item, tombol Add item, total, dan tombol kirim.
function ReimbursementFormScreen() {
  const theme = useAppTheme();
  const styles = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  // Item yang fotonya sedang diberi stempel, atau null.
  const [stampingKey, setStampingKey] = useState(null);

  // Asal pembukaan form.
  let editing = null;
  let copyFrom = null;
  if (route.params) {
    if (route.params.reimbursement) {
      editing = route.params.reimbursement;
    }
    if (route.params.copyFrom) {
      copyFrom = route.params.copyFrom;
    }
  }
  const isEdit = editing !== null;

  // Isian awal hanya dibuat sekali saat layar dibuka.
  const [items, setItems] = useState(() => startItems(editing, copyFrom));
  const [types, setTypes] = useState([]);
  const [isLoadingTypes, setIsLoadingTypes] = useState(true);
  // Item yang sedang memilih jenis lewat lembar pilihan.
  const [typePickerKey, setTypePickerKey] = useState(null);
  // Tandai item tanpa foto.
  const [missingPhotoKeys, setMissingPhotoKeys] = useState([]);
  const [formError, setFormError] = useState(null);
  const [hasEdited, setHasEdited] = useState(false);
  const [isSending, setIsSending] = useState(false);

  // Muat jenis reimbursement untuk pilihan.
  useEffect(() => {
    async function loadTypes() {
      try {
        const result = await getReimbursementTypes();
        setTypes(result);
      } catch (error) {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't load reimbursement types",
          message: error.message,
        });
      } finally {
        setIsLoadingTypes(false);
      }
    }
    loadTypes();
  }, [show]);

  // Salinan dianggap sudah berubah.
  const hasChanges = hasEdited || copyFrom !== null;
  const allowLeave = useDiscardGuard(
    hasChanges,
    show,
    "Your reimbursement won't be saved.",
  );

  // Ubah satu isian item.
  function updateItem(key, field, value) {
    setItems(previous =>
      replaceItem(previous, key, item => {
        const copy = {...item};
        copy[field] = value;
        return copy;
      }),
    );
    setHasEdited(true);
  }

  // Pasang foto baru pada item.
  function setItemPhoto(key, photo) {
    setItems(previous =>
      replaceItem(previous, key, item => {
        return {...item, photo: photo, existingPath: null, existingUrl: null};
      }),
    );
    setMissingPhotoKeys(previous => previous.filter(other => other !== key));
    setHasEdited(true);
  }

  // Tambah satu item kosong di bawah.
  function addItem() {
    setItems(items.concat([emptyItem()]));
    setHasEdited(true);
  }

  // Hapus item. Item yang sudah diisi dikonfirmasi dulu.
  function askRemoveItem(item) {
    function removeIt() {
      setItems(previous => previous.filter(other => other.key !== item.key));
      setHasEdited(true);
    }
    if (!isFilled(item)) {
      removeIt();
      return;
    }
    show({
      type: "confirm",
      variant: "warning",
      title: "Remove this item?",
      message: "What you typed for this item will be cleared.",
      confirmText: "Remove",
      cancelText: "Keep it",
      confirmVariant: "destructive",
      onConfirm: removeIt,
    });
  }

  // Simpan jenis yang dipilih.
  function chooseType(type) {
    setItems(previous =>
      replaceItem(previous, typePickerKey, item => {
        return {...item, typeId: type.id, typeName: type.name};
      }),
    );
    setTypePickerKey(null);
    setHasEdited(true);
  }

  // Kirim. Foto nota dicek di HP dulu, isian lain dicek Service.
  async function handleSend() {
    const missing = findMissingPhotos(items);
    setMissingPhotoKeys(missing);
    if (missing.length > 0) {
      setFormError("Each item needs a receipt photo.");
      return;
    }

    setIsSending(true);
    setFormError(null);
    const payload = buildPayload(items);
    try {
      let message;
      if (isEdit) {
        message = await updateReimbursement(editing.id, payload);
      } else {
        let copyFromId = null;
        if (copyFrom) {
          copyFromId = copyFrom.id;
        }
        message = await createReimbursement(payload, copyFromId);
      }
      allowLeave();

      // Kembali setelah tersimpan.
      if (isEdit) {
        navigation.navigate("ReimbursementDetail", {
          reimbursementId: editing.id,
          sentMessage: message,
        });
      } else {
        navigation.navigate("Home", {
          screen: "Reimbursement",
          params: {sentMessage: message},
        });
      }
    } catch (error) {
      // Simpan draf kalau tidak tersambung.
      let savedAsDraft = false;
      if (!isEdit && isOfflineError(error)) {
        const draft = buildDraft(items, payload);
        if (draft) {
          savedAsDraft = await saveDraft(
            "reimbursement",
            {items: draft.items},
            draft.photos,
          );
        }
      }
      if (savedAsDraft) {
        allowLeave();
        navigation.navigate("Home", {
          screen: "Reimbursement",
          params: {sentMessage: DRAFT_SAVED_MESSAGE},
        });
      } else if (error.fieldErrors && error.fieldErrors.details) {
        // Tampilkan pesan dari balasan 422.
        setFormError(error.fieldErrors.details);
      } else {
        show({
          type: "info",
          variant: "error",
          title: "Couldn't send your reimbursement",
          message: error.message,
        });
      }
    } finally {
      setIsSending(false);
    }
  }

  let keyboardBehavior = "height";
  if (Platform.OS === "ios") {
    keyboardBehavior = "padding";
  }
  let title = "New reimbursement";
  let sendTitle = "Send";
  if (isEdit) {
    title = "Edit reimbursement";
    sendTitle = "Save changes";
  }

  // Jenis yang sudah dipilih pada item yang sedang diubah.
  let pickerTypeId = null;
  const pickerItem = items.find(item => item.key === typePickerKey);
  if (pickerItem) {
    pickerTypeId = pickerItem.typeId;
  }

  return (
    <Screen style={styles.container}>
      <ScreenHeader title={title} onBack={() => navigation.goBack()} />

      {isLoadingTypes ? (
        <SkeletonCards count={2} lines={2} />
      ) : (
        <KeyboardAvoidingView style={styles.flex} behavior={keyboardBehavior}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled">
            {items.map((item, index) => (
              <ReimbursementItemCard
                key={item.key}
                item={item}
                index={index}
                show={show}
                canRemove={items.length > 1}
                isSending={isSending}
                isTypePickerOpen={typePickerKey === item.key}
                isMissingPhoto={missingPhotoKeys.includes(item.key)}
                stampingKey={stampingKey}
                onStampingChange={setStampingKey}
                onPhoto={setItemPhoto}
                onChange={updateItem}
                onPickType={setTypePickerKey}
                onRemove={askRemoveItem}
              />
            ))}

            {items.length < MAX_ITEMS ? (
              <Button
                title="Add item"
                variant="tonal"
                leftIcon="plus"
                fullWidth
                disabled={isSending}
                onPress={addItem}
              />
            ) : (
              <Text style={styles.hint}>Up to 10 items per request</Text>
            )}
          </ScrollView>

          <ReimbursementFormFooter
            formError={formError}
            total={totalAmount(items)}
            sendTitle={sendTitle}
            isSending={isSending}
            isDisabled={stampingKey !== null}
            onSend={handleSend}
          />
        </KeyboardAvoidingView>
      )}

      <ReimbursementTypeSheet
        visible={typePickerKey !== null && !isSending}
        types={types}
        selectedId={pickerTypeId}
        disabled={isSending}
        onChoose={chooseType}
        onClose={() => setTypePickerKey(null)}
      />
      <ConfirmModal {...dialogProps} />
    </Screen>
  );
}

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    flex: {
      flex: 1,
    },
    content: {
      ...surface.content(560),
      padding: SCREEN_MARGIN,
      gap: SPACING.md,
    },
    hint: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      textAlign: "center",
    },
  });

export default ReimbursementFormScreen;
