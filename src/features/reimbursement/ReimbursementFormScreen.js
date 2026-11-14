// Form reimbursement untuk Talent: satu sampai sepuluh item, masing-masing dengan jenis, nominal, catatan, dan foto nota.
// Juga dipakai untuk mengubah pengajuan dan untuk "Copy to new request" dari pengajuan yang ditolak.
import React, {useState, useEffect, useRef, useMemo} from "react";
import {
  View,
  Text,
  StyleSheet,
  StatusBar,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import {useNavigation, useRoute} from "@react-navigation/native";
import Icon from "react-native-vector-icons/MaterialCommunityIcons";
import {launchCamera, launchImageLibrary} from "react-native-image-picker";
import Screen from "../../presentation/components/common/Screen";
import Button from "../../presentation/components/common/Button";
import Input from "../../presentation/components/common/Input";
import AppModal from "../../presentation/components/common/AppModal";
import ConfirmModal from "../../presentation/components/common/ConfirmModal";
import {useDialog} from "../../presentation/hooks/useDialog";
import {useCameraPermission} from "../../presentation/hooks/useCameraPermission";
import {usePhotoStamp} from "../../presentation/hooks/usePhotoStamp";
import {useAppTheme} from "../../presentation/theme/useAppTheme";
import {SPACING, RADIUS} from "../../presentation/theme/spacing";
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
  formatRupiah,
  formatAmountInput,
  parseAmountInput,
} from "./reimbursementFormat";

const MAX_ITEMS = 10;

// Nomor unik untuk key tiap kartu item.
let nextItemKey = 1;

// Item kosong untuk form baru.
function emptyItem() {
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

// Item terisi dari pengajuan lama, termasuk foto notanya. Dipakai Edit dan "Copy to new request" (POC-24).
function itemFrom(detail) {
  const item = emptyItem();
  item.typeId = detail.reimbursesTypeId;
  item.typeName = detail.reimbursesTypeName || "";
  item.amount = formatAmountInput(Math.round(detail.reimbursesAmount));
  item.note = detail.reimbursesNote || "";
  item.existingPath = detail.reimbursesPath;
  item.existingUrl = detail.fileUrl;
  return item;
}

// Cek item ini sudah diisi sesuatu.
function isFilled(item) {
  return (
    item.typeId !== "" ||
    item.amount !== "" ||
    item.note !== "" ||
    item.photo !== null
  );
}

const ReimbursementFormScreen = () => {
  const theme = useAppTheme();
  const s = useMemo(() => createStyles(theme), [theme]);
  const navigation = useNavigation();
  const route = useRoute();
  const {dialogProps, show} = useDialog();
  const ensureCamera = useCameraPermission(show);
  const stampPhoto = usePhotoStamp();
  // Item yang fotonya sedang diberi stempel, atau null.
  const [stampingKey, setStampingKey] = useState(null);

  // Dibuka dari Edit (param reimbursement) atau dari Copy to new request (param copyFrom).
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
  const [items, setItems] = useState(() => {
    const start = [];
    if (editing) {
      for (const detail of editing.details) {
        start.push(itemFrom(detail));
      }
    } else if (copyFrom) {
      for (const detail of copyFrom.details) {
        start.push(itemFrom(detail));
      }
    } else {
      start.push(emptyItem());
    }
    return start;
  });
  const [types, setTypes] = useState([]);
  const [loadingTypes, setLoadingTypes] = useState(true);
  // Item yang sedang memilih jenis lewat lembar pilihan.
  const [typePickerKey, setTypePickerKey] = useState(null);
  // Item yang belum punya foto ditandai setelah tombol Send ditekan.
  const [missingPhotoKeys, setMissingPhotoKeys] = useState([]);
  const [formError, setFormError] = useState(null);
  const [changed, setChanged] = useState(false);
  const [sending, setSending] = useState(false);
  // Setelah terkirim, layar boleh ditutup tanpa pertanyaan "Discard changes?".
  const sentRef = useRef(false);

  let total = 0;
  for (const item of items) {
    total += parseAmountInput(item.amount);
  }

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
        setLoadingTypes(false);
      }
    }
    loadTypes();
  }, [show]);

  // Tanya dulu sebelum keluar kalau form sudah diubah, termasuk lewat tombol back Android.
  // Salinan dari pengajuan ditolak juga dianggap berubah karena isinya belum terkirim.
  const hasChanges = changed || copyFrom !== null;
  useEffect(() => {
    const unsubscribe = navigation.addListener("beforeRemove", event => {
      if (!hasChanges || sentRef.current) {
        return;
      }
      event.preventDefault();
      show({
        type: "confirm",
        variant: "warning",
        title: "Discard changes?",
        message: "Your reimbursement won't be saved.",
        confirmText: "Discard",
        cancelText: "Keep editing",
        confirmVariant: "destructive",
        onConfirm: () => navigation.dispatch(event.data.action),
      });
    });
    return unsubscribe;
  }, [navigation, hasChanges, show]);

  // Ubah satu isian pada satu item. Pakai updater supaya aman untuk foto yang datang belakangan.
  function updateItem(key, field, value) {
    setItems(previous =>
      previous.map(item => {
        if (item.key !== key) {
          return item;
        }
        const copy = {...item};
        copy[field] = value;
        return copy;
      }),
    );
    setChanged(true);
  }

  // Pasang foto baru pada item. Foto lama item itu tidak dipakai lagi.
  function setItemPhoto(key, photo) {
    setItems(previous =>
      previous.map(item => {
        if (item.key !== key) {
          return item;
        }
        return {...item, photo: photo, existingPath: null, existingUrl: null};
      }),
    );
    setMissingPhotoKeys(previous => previous.filter(k => k !== key));
    setChanged(true);
  }

  function addItem() {
    setItems(items.concat([emptyItem()]));
    setChanged(true);
  }

  // Hapus item. Item yang sudah diisi dikonfirmasi dulu.
  function askRemoveItem(item) {
    function removeIt() {
      setItems(previous => previous.filter(other => other.key !== item.key));
      setChanged(true);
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

  function chooseType(type) {
    setItems(previous =>
      previous.map(item => {
        if (item.key !== typePickerKey) {
          return item;
        }
        return {...item, typeId: type.id, typeName: type.name};
      }),
    );
    setTypePickerKey(null);
    setChanged(true);
  }

  // Ambil foto nota dari kamera lalu beri stempel waktu dan nama, sama seperti presensi (§4.2, POC-24).
  async function takePhoto(key) {
    const allowed = await ensureCamera("take a photo of your receipt");
    if (!allowed) {
      return;
    }
    const result = await launchCamera({
      mediaType: "photo",
      quality: 0.8,
      saveToPhotos: false,
    });
    if (result.didCancel) {
      return;
    }
    if (result.errorCode || !result.assets || result.assets.length === 0) {
      show({
        type: "info",
        variant: "error",
        title: "Couldn't open the camera",
        message: "Try again.",
      });
      return;
    }
    setStampingKey(key);
    try {
      const stamped = await stampPhoto(result.assets[0]);
      setItemPhoto(key, stamped);
    } catch (error) {
      show({
        type: "info",
        variant: "error",
        title: "Couldn't use this photo",
        message: error.message,
      });
    } finally {
      setStampingKey(null);
    }
  }

  // Ambil foto nota dari galeri.
  function choosePhoto(key) {
    launchImageLibrary(
      {mediaType: "photo", quality: 0.8, selectionLimit: 1},
      response => {
        if (response.errorCode) {
          show({
            type: "info",
            variant: "error",
            title: "Couldn't open your photos",
            message: "Try again.",
          });
          return;
        }
        if (response.assets && response.assets.length > 0) {
          setItemPhoto(key, response.assets[0]);
        }
      },
    );
  }

  // Kirim. Foto nota dicek di HP dulu, isian lain dicek Service.
  async function handleSend() {
    const missing = [];
    for (const item of items) {
      if (!item.photo && !item.existingPath) {
        missing.push(item.key);
      }
    }
    setMissingPhotoKeys(missing);
    if (missing.length > 0) {
      setFormError("Each item needs a receipt photo.");
      return;
    }

    setSending(true);
    setFormError(null);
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
      sentRef.current = true;

      // Ubah: kembali ke detail. Baru: kembali ke tab Reimbursement, pengajuan baru di paling atas.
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
      // Pengajuan baru yang gagal karena tidak tersambung disimpan sebagai draf, lalu kembali ke daftar.
      // Draf hanya menyimpan foto di HP, jadi salinan yang masih memakai foto lama tidak dijadikan draf.
      let usesOldPhoto = false;
      for (const item of payload) {
        if (item.existingPath) {
          usesOldPhoto = true;
        }
      }
      let savedAsDraft = false;
      if (!isEdit && !usesOldPhoto && isOfflineError(error)) {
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
        savedAsDraft = await saveDraft(
          "reimbursement",
          {items: draftItems},
          draftPhotos,
        );
      }
      if (savedAsDraft) {
        sentRef.current = true;
        navigation.navigate("Home", {
          screen: "Reimbursement",
          params: {sentMessage: DRAFT_SAVED_MESSAGE},
        });
      } else if (error.fieldErrors && error.fieldErrors.details) {
        // Isian yang salah dari balasan 422 tampil di atas tombol Send. Pesan lain tampil di dialog.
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
      setSending(false);
    }
  }

  function renderPhoto(item) {
    let uri = null;
    if (item.photo) {
      uri = item.photo.uri;
    } else if (item.existingUrl) {
      uri = item.existingUrl;
    }
    if (uri) {
      return (
        <View style={s.photoRow}>
          <Image source={{uri: uri}} style={s.photo} />
          <View style={s.photoActions}>
            <Button
              title="Change"
              variant="tonal"
              size="small"
              disabled={sending}
              onPress={() => choosePhoto(item.key)}
            />
            <Button
              title="Retake"
              variant="tertiary"
              size="small"
              disabled={sending || stampingKey !== null}
              loading={stampingKey === item.key}
              onPress={() => takePhoto(item.key)}
            />
          </View>
        </View>
      );
    }
    const missing = missingPhotoKeys.includes(item.key);
    return (
      <View>
        <View style={s.photoButtons}>
          <Button
            title="Take photo"
            variant="tonal"
            leftIcon="camera"
            disabled={sending || stampingKey !== null}
            loading={stampingKey === item.key}
            onPress={() => takePhoto(item.key)}
            style={s.flex}
          />
          <Button
            title="Gallery"
            variant="tonal"
            leftIcon="image"
            disabled={sending}
            onPress={() => choosePhoto(item.key)}
            style={s.flex}
          />
        </View>
        {missing && <Text style={s.errorText}>Add a receipt photo</Text>}
      </View>
    );
  }

  function renderItem(item, index) {
    return (
      <View key={item.key} style={s.itemCard}>
        <View style={s.itemHeader}>
          <Text style={s.itemTitle}>Item {index + 1}</Text>
          {items.length > 1 && (
            <TouchableOpacity
              style={s.iconButton}
              onPress={() => askRemoveItem(item)}
              disabled={sending}
              accessibilityLabel={`Remove item ${index + 1}`}>
              <Icon
                name="trash-can-outline"
                size={22}
                color={theme.errorColor}
              />
            </TouchableOpacity>
          )}
        </View>

        <Text style={s.label}>Type</Text>
        <TouchableOpacity
          style={s.selector}
          onPress={() => setTypePickerKey(item.key)}
          disabled={sending}>
          <Text style={item.typeName ? s.selectorText : s.placeholder}>
            {item.typeName || "Choose a type"}
          </Text>
          <Icon name="chevron-down" size={20} color={theme.textSecondary} />
        </TouchableOpacity>

        <Input
          label="Amount"
          placeholder="0"
          value={item.amount}
          onChangeText={text =>
            updateItem(item.key, "amount", formatAmountInput(text))
          }
          keyboardType="number-pad"
          editable={!sending}
        />
        <Input
          label="Note"
          placeholder="What was it for?"
          value={item.note}
          onChangeText={text => updateItem(item.key, "note", text)}
          editable={!sending}
        />

        <Text style={s.label}>Receipt photo</Text>
        {renderPhoto(item)}
      </View>
    );
  }

  function renderTypePicker() {
    return (
      <AppModal
        visible={typePickerKey !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setTypePickerKey(null)}>
        <View style={s.sheetOverlay}>
          <View style={s.sheet}>
            <View style={s.sheetHeader}>
              <Text style={s.sheetTitle}>Type</Text>
              <TouchableOpacity
                style={s.iconButton}
                onPress={() => setTypePickerKey(null)}
                accessibilityLabel="Close">
                <Icon name="close" size={24} color={theme.textMain} />
              </TouchableOpacity>
            </View>
            <ScrollView>
              {types.map(type => (
                <TouchableOpacity
                  key={type.id}
                  style={s.sheetItem}
                  onPress={() => chooseType(type)}>
                  <Text style={s.sheetItemText}>{type.name}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </View>
      </AppModal>
    );
  }

  let barStyle = "dark-content";
  if (theme.isDark) {
    barStyle = "light-content";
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

  return (
    <Screen style={s.container}>
      <StatusBar barStyle={barStyle} backgroundColor={theme.white} />

      <View style={s.header}>
        <TouchableOpacity
          style={s.iconButton}
          onPress={() => navigation.goBack()}
          accessibilityLabel="Back">
          <Icon name="arrow-left" size={24} color={theme.textMain} />
        </TouchableOpacity>
        <Text style={s.headerTitle}>{title}</Text>
        <View style={s.iconButton} />
      </View>

      {loadingTypes ? (
        <View style={s.centerContainer}>
          <ActivityIndicator size="large" color={theme.primaryBlue} />
        </View>
      ) : (
        <KeyboardAvoidingView style={s.flex} behavior={keyboardBehavior}>
          <ScrollView
            contentContainerStyle={s.content}
            keyboardShouldPersistTaps="handled">
            {items.map(renderItem)}

            {items.length < MAX_ITEMS ? (
              <Button
                title="Add item"
                variant="tonal"
                leftIcon="plus"
                fullWidth
                disabled={sending}
                onPress={addItem}
              />
            ) : (
              <Text style={s.hint}>Up to 10 items per request</Text>
            )}
          </ScrollView>

          <View style={s.footer}>
            {formError && <Text style={s.footerError}>{formError}</Text>}
            <View style={s.totalRow}>
              <Text style={s.totalLabel}>Total</Text>
              <Text style={s.totalValue}>{formatRupiah(total)}</Text>
            </View>
            <Button
              title={sendTitle}
              size="large"
              fullWidth
              loading={sending}
              disabled={stampingKey !== null}
              onPress={handleSend}
            />
          </View>
        </KeyboardAvoidingView>
      )}

      {renderTypePicker()}
      <ConfirmModal {...dialogProps} />
    </Screen>
  );
};

const createStyles = theme =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.background,
    },
    flex: {
      flex: 1,
    },
    header: {
      ...surface.header(theme),
    },
    iconButton: {
      ...surface.iconButton(),
    },
    headerTitle: {
      ...surface.headerTitle(theme),
    },
    centerContainer: {
      flex: 1,
      justifyContent: "center",
      alignItems: "center",
    },
    content: {
      ...surface.content(560),
      padding: SPACING.md,
      gap: SPACING.smd,
    },
    itemCard: {
      ...surface.card(theme),
      padding: SPACING.md,
    },
    itemHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: SPACING.xs,
    },
    itemTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    label: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textBody,
      marginBottom: SPACING.xs,
    },
    selector: {
      minHeight: 48,
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      backgroundColor: theme.white,
      borderRadius: RADIUS.md,
      borderWidth: 1,
      borderColor: theme.border,
      paddingHorizontal: SPACING.md,
      marginBottom: SPACING.md,
    },
    selectorText: {
      ...TYPOGRAPHY.body,
      color: theme.text,
    },
    placeholder: {
      ...TYPOGRAPHY.body,
      color: theme.textMuted,
    },
    photoButtons: {
      flexDirection: "row",
      gap: SPACING.sm,
    },
    photoRow: {
      flexDirection: "row",
      alignItems: "center",
      gap: SPACING.md,
    },
    photo: {
      width: 96,
      height: 96,
      borderRadius: RADIUS.md,
    },
    photoActions: {
      gap: SPACING.xs,
    },
    errorText: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
      marginTop: SPACING.xs,
    },
    hint: {
      ...TYPOGRAPHY.footnote,
      color: theme.textSecondary,
      textAlign: "center",
    },
    footer: {
      paddingHorizontal: SPACING.md,
      paddingTop: SPACING.sm,
      paddingBottom: SPACING.md,
      backgroundColor: theme.background,
      borderTopWidth: 1,
      borderTopColor: theme.separator,
      gap: SPACING.sm,
    },
    footerError: {
      ...TYPOGRAPHY.footnote,
      color: theme.errorColor,
    },
    totalRow: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
    },
    totalLabel: {
      ...TYPOGRAPHY.subheadline,
      color: theme.textSecondary,
    },
    totalValue: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    sheetOverlay: {
      flex: 1,
      backgroundColor: theme.overlay,
      justifyContent: "flex-end",
    },
    sheet: {
      backgroundColor: theme.white,
      borderTopLeftRadius: RADIUS.xl,
      borderTopRightRadius: RADIUS.xl,
      maxHeight: "50%",
      paddingBottom: SPACING.md,
    },
    sheetHeader: {
      flexDirection: "row",
      justifyContent: "space-between",
      alignItems: "center",
      paddingLeft: SPACING.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    sheetTitle: {
      ...TYPOGRAPHY.headline,
      color: theme.textMain,
    },
    sheetItem: {
      minHeight: 48,
      justifyContent: "center",
      paddingHorizontal: SPACING.md,
      borderBottomWidth: StyleSheet.hairlineWidth,
      borderBottomColor: theme.border,
    },
    sheetItemText: {
      ...TYPOGRAPHY.body,
      color: theme.textMain,
    },
  });

export default ReimbursementFormScreen;
