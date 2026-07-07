# 🔍 UI/UX Analysis - Pattern yang Sudah Ada

## ✅ Pattern Yang SUDAH KONSISTEN (Dipertahankan)

### 1. **Container Pattern** - SUDAH BAGUS ✅

```tsx
container: {
  flex: 1,
  backgroundColor: theme.background,
}
```

**Ditemukan di:** Semua screens (50+ matches)
**Status:** ✅ KONSISTEN - Gunakan yang ini
**Action:** TIDAK PERLU DIUBAH

### 2. **Loading Container Pattern** - SUDAH BAGUS ✅

```tsx
loadingContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
}
```

**Ditemukan di:** FeedbackScreen, HomeScreen, SettingsScreen, dll
**Status:** ✅ KONSISTEN
**Action:** TIDAK PERLU DIUBAH

### 3. **Header Pattern - ADA 2 TIPE**

#### Type A: Screen Header (List/Detail Screens) ✅

```tsx
header: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: SPACING.lg,
  paddingVertical: SPACING.md,
  backgroundColor: theme.backgroundCard,
  borderBottomWidth: 1,
  borderBottomColor: theme.border,
}
```

**Digunakan di:** LeaveScreen, ReimbursementScreen, AttendanceDetailScreen, EditProfileScreen
**Status:** ✅ KONSISTEN - Pattern standar

#### Type B: Blue Gradient Header (HomeScreen) ✅

```tsx
header: {
  backgroundColor: theme.primaryBlue,
  paddingTop: SPACING.md,
  paddingBottom: SPACING.lg,
  paddingHorizontal: SPACING.lg,
  elevation: 4,
  shadowColor: '#000',
  shadowOffset: {width: 0, height: 2},
  shadowOpacity: 0.15,
  shadowRadius: 6,
}
```

**Digunakan di:** HomeScreen, LeadHomeScreen
**Status:** ✅ KHUSUS untuk Home - Tidak diubah

**Action:** Pertahankan 2 pattern ini, gunakan sesuai context

### 4. **Card Pattern** - SUDAH KONSISTEN ✅

```tsx
card: {
  backgroundColor: theme.backgroundCard,
  borderRadius: 12,
  padding: SPACING.lg,
  marginBottom: SPACING.md,
  elevation: 2,
  shadowColor: '#000',
  shadowOffset: {width: 0, height: 2},
  shadowOpacity: 0.08,
  shadowRadius: 4,
}
```

**Ditemukan di:** 22+ screens
**Values yang konsisten:**

- borderRadius: **12** (standar)
- padding: **SPACING.lg** (16px)
- marginBottom: **SPACING.md** (12px)
- elevation: **2** (subtle shadow)

**Status:** ✅ SUDAH BAGUS
**Action:** TIDAK PERLU DIUBAH

### 5. **Input Container Pattern** - SUDAH KONSISTEN ✅

```tsx
inputContainer: {
  marginBottom: SPACING.md,
}

input: {
  backgroundColor: theme.backgroundSecondary,
  borderWidth: 1,
  borderColor: theme.border,
  borderRadius: 8,
  padding: SPACING.md,
  color: theme.text,
}
```

**Ditemukan di:** EditProfileScreen, FeedbackScreen, ChangePasswordScreen
**Status:** ✅ KONSISTEN
**Action:** TIDAK PERLU DIUBAH

### 6. **Empty State Pattern** - SUDAH KONSISTEN ✅

```tsx
emptyContainer: {
  flex: 1,
  justifyContent: 'center',
  alignItems: 'center',
  padding: SPACING.xl,
}

emptyStateTitle: {
  ...TYPOGRAPHY.h3,
  color: theme.text,
  textAlign: 'center',
  marginTop: SPACING.md,
}

emptyStateMessage: {
  ...TYPOGRAPHY.body,
  color: theme.textSecondary,
  textAlign: 'center',
  marginTop: SPACING.sm,
}
```

**Ditemukan di:** LeaveScreen, ReimbursementScreen, FeedbackScreen
**Status:** ✅ KONSISTEN
**Action:** TIDAK PERLU DIUBAH

### 7. **Modal Header Pattern** - SUDAH KONSISTEN ✅

```tsx
modalHeader: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: SPACING.lg,
}

modalTitle: {
  ...TYPOGRAPHY.h2,
  color: theme.text,
  fontWeight: '600',
}
```

**Ditemukan di:** FeedbackScreen, LeaveDetailScreen, NewReimbursementScreen
**Status:** ✅ KONSISTEN
**Action:** TIDAK PERLU DIUBAH

## ⚠️ INKONSISTENSI YANG DITEMUKAN

### 1. **EditProfileScreen Header** - BERBEDA

**Current:**

```tsx
header: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: SPACING.lg,
  paddingVertical: SPACING.md,
  backgroundColor: theme.white,           // ❌ Hardcoded
  borderBottomWidth: 1,
  borderBottomColor: theme.lightGray,     // ❌ Hardcoded
}
```

**Seharusnya:**

```tsx
header: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'space-between',
  paddingHorizontal: SPACING.lg,
  paddingVertical: SPACING.md,
  backgroundColor: theme.backgroundCard,  // ✅ Dari theme
  borderBottomWidth: 1,
  borderBottomColor: theme.border,        // ✅ Dari theme
}
```

### 2. **EditProfileScreen - Hardcoded Colors**

**Issues:**

- `theme.white` → seharusnya `theme.backgroundCard`
- `theme.lightGray` → seharusnya `theme.border`
- `theme.textMain` → seharusnya `theme.text`
- `theme.darkGray` → seharusnya `theme.textSecondary`

### 3. **FeedbackScreen Dropdown** - Styling Baru

**Current:** Sudah bagus, tapi belum ada di screen lain
**Action:** Dokumentasikan sebagai pattern baru untuk dropdown

### 4. **Button Inconsistencies**

#### Pattern A: Direct TouchableOpacity (Paling Umum) ✅

```tsx
<TouchableOpacity
  style={[
    styles.button,
    isDisabled && styles.buttonDisabled
  ]}
>
  <Icon name="icon" size={20} color={theme.white} />
  <Text style={styles.buttonText}>Label</Text>
</TouchableOpacity>

button: {
  flexDirection: 'row',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: theme.primaryBlue,
  paddingVertical: SPACING.md,
  paddingHorizontal: SPACING.lg,
  borderRadius: 8,
  gap: SPACING.sm,
}
```

#### Pattern B: Custom Button Component (FeedbackScreen)

```tsx
import Button from '../../components/common/Button';
<Button onPress={handleSubmit} />;
```

**Recommendation:** Gunakan Pattern A (Direct TouchableOpacity) karena lebih umum digunakan

## 📊 KESIMPULAN

### ✅ YANG SUDAH BAGUS (Tidak Perlu Diubah):

1. ✅ Container pattern
2. ✅ Loading container
3. ✅ Card styling (borderRadius: 12, elevation: 2)
4. ✅ Input fields pattern
5. ✅ Empty states
6. ✅ Modal headers
7. ✅ List items
8. ✅ Status badges (sudah ada StatusBadgeHelper)

### 🔄 YANG PERLU DIPERBAIKI:

1. ⚠️ EditProfileScreen - Ganti hardcoded colors ke theme
2. ⚠️ Beberapa screens masih pakai hardcoded hex colors
3. ⚠️ Border radius ada yang 8 dan 12 (standarkan ke 12)

### 📝 DESIGN SYSTEM YANG SUDAH ADA:

#### Colors (dari theme)

```typescript
theme = {
  background: '#F5F5F5',
  backgroundCard: '#FFFFFF',
  backgroundSecondary: '#F9FAFB',
  border: '#E5E7EB',
  text: '#1F2937',
  textSecondary: '#6B7280',
  textMuted: '#9CA3AF',
  primaryBlue: '#3B82F6',
  white: '#FFFFFF',
};
```

#### Spacing (SUDAH ADA)

```typescript
SPACING = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
};
```

#### Typography (SUDAH ADA)

```typescript
TYPOGRAPHY = {
  h1: {fontSize: 32, fontWeight: '700'},
  h2: {fontSize: 24, fontWeight: '600'},
  h3: {fontSize: 20, fontWeight: '600'},
  body: {fontSize: 16, fontWeight: '400'},
  caption: {fontSize: 14, fontWeight: '400'},
};
```

## 🎯 ACTION PLAN

### Priority 1: Fix Hardcoded Colors

**Screens to update:**

1. EditProfileScreen.tsx - Ganti `theme.white`, `theme.lightGray`, `theme.textMain`
2. Cari semua hardcoded hex colors dan ganti ke theme

### Priority 2: Standardize Border Radius

**Current:** Mix of 8px and 12px
**Standard:** 12px untuk cards, 8px untuk inputs/buttons
**Action:** Review dan konsistenkan

### Priority 3: Dokumentasi

**Action:** Buat style guide dengan pattern yang sudah ada

## 🚫 JANGAN LAKUKAN:

❌ Buat common styles baru yang berbeda dari yang sudah ada
❌ Ubah pattern yang sudah konsisten
❌ Ganti structure yang sudah jalan
❌ Override theme colors yang sudah ada

## ✅ LAKUKAN:

✅ Gunakan pattern yang SUDAH ADA
✅ Ganti hardcoded colors ke theme variables
✅ Konsistenkan values yang bervariasi (radius, spacing)
✅ Pertahankan structure yang sudah bagus

---

**Status:** Analisis selesai berdasarkan code yang ADA
**Rekomendasi:** Perbaiki EditProfileScreen saja, sisanya sudah bagus
