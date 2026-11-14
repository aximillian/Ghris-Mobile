// Panggilan API fitur Settings: profil, tanda tangan, ganti password, kontrak, dan berkas pribadi.
import {httpClient} from "../../infrastructure/http/HttpClient";
import {buildFileUrl} from "../../shared/utils/fileUrl";
import {readCachedUser, saveCachedUser} from "../../shared/utils/userCache";

// Ambil profil dari Service lalu simpan ke HP. Bentuk datanya dipakai layar lain, jadi jangan diubah.
export async function getMyProfile() {
  const response = await httpClient.post("/master/users/me", {});
  const data = response.data;

  let roleName = "";
  if (data.role) {
    roleName = data.role.RoleName;
  }
  let jobTitle = null;
  if (data.jobTitle) {
    jobTitle = data.jobTitle.JobTitleName;
  }
  let client = null;
  if (data.client) {
    client = {
      name: data.client.ClientName,
      location: data.client.ClientLocation,
    };
  }
  const skills = [];
  if (data.skills) {
    for (const skill of data.skills) {
      skills.push(skill.SkillName);
    }
  }

  const user = {
    id: data.UserId,
    name: data.UserName,
    email: data.UserEmail,
    phone: data.UserPhoneNo || "",
    address: data.UserAddress || "",
    gender: data.UserGender,
    profilePhoto: data.UserProfilePath || null,
    roleName: roleName,
    jobTitle: jobTitle,
    client: client,
    skills: skills,
    signaturePath: data.UserSignPath || null,
    needsSignature: !data.UserSignPath,
  };
  await saveCachedUser(user);
  return user;
}

// Ubah nomor HP, alamat, dan foto profil sendiri. Nama tidak dikirim karena hanya HR yang boleh mengubahnya.
// photo berisi {uri, type, name} dari kamera/galeri, atau null kalau tidak diganti.
export async function updateMyProfile(userId, phone, address, photo) {
  let body;
  let config;
  if (photo) {
    body = new FormData();
    body.append("UserId", userId);
    body.append("UserPhoneNo", phone);
    body.append("UserAddress", address);
    body.append("UserProfile", photo);
    config = {headers: {"Content-Type": "multipart/form-data"}};
  } else {
    body = {UserId: userId, UserPhoneNo: phone, UserAddress: address};
  }
  const response = await httpClient.post("/master/users/update", body, config);
  // Muat ulang profil supaya foto dan data di HP sama dengan Service.
  await getMyProfile();
  return response.message;
}

// Ganti password. Service mengecek semua kolom dan menolak dengan pesan per kolom.
// Setelah berhasil semua sesi keluar, termasuk HP ini.
export async function changeMyPassword(
  oldPassword,
  newPassword,
  confirmPassword,
) {
  const response = await httpClient.post("/master/users/change-password", {
    oldPassword: oldPassword,
    newPassword: newPassword,
    confirmPassword: confirmPassword,
  });
  return response.message;
}

// Simpan tanda tangan baru (PNG base64), lalu tandai di HP bahwa akun sudah punya tanda tangan.
export async function saveMySignature(signatureBase64) {
  const response = await httpClient.post("/master/users/me/signature", {
    UserSignBase64: signatureBase64,
  });
  const user = await readCachedUser();
  if (user) {
    user.needsSignature = false;
    await saveCachedUser(user);
  }
  return response.message;
}

// Nama jenis dokumen dari satu berkas, atau null kalau tidak ada.
function fileTypeName(file) {
  if (file.documentType) {
    return file.documentType.DocumentTypeName;
  }
  return null;
}

// Ambil kontrak yang sedang berlaku dan yang akan mulai (isUpcoming, hasil Renew) beserta berkasnya.
export async function getMyContracts() {
  const response = await httpClient.post("/master/users/me/documents", {
    type: "active",
  });
  let documents = response.data;
  if (!documents) {
    documents = [];
  }

  const contracts = [];
  for (const doc of documents) {
    let docFiles = doc.files;
    if (!docFiles) {
      docFiles = [];
    }
    const files = [];
    for (const file of docFiles) {
      files.push({
        id: file.DocumentFileId,
        name: file.FileLabel || file.FileName,
        type: fileTypeName(file),
        url: buildFileUrl(file.FilePath),
      });
    }
    contracts.push({
      id: doc.DocumentId,
      name: doc.DocumentName,
      startDate: String(doc.DocumentStart).slice(0, 10),
      isUpcoming: Boolean(doc.IsUpcoming),
      files: files,
    });
  }
  return contracts;
}

// Ambil berkas pribadi aktif (KTP, KK, ...). Alamat berkas diminta terpisah saat dibuka.
export async function getMyPersonalFiles() {
  const response = await httpClient.post("/document/personal/list", {});
  let rows = [];
  if (response.data && response.data.files) {
    rows = response.data.files;
  }

  const files = [];
  for (const file of rows) {
    if (file.IsActive) {
      files.push({
        id: file.DocumentFileId,
        name: file.FileLabel || file.FileName,
        type: fileTypeName(file),
        format: file.Format,
      });
    }
  }
  return files;
}

// Minta alamat satu berkas pribadi. Service mencatat siapa yang membukanya.
export async function getPersonalFileUrl(documentFileId) {
  const response = await httpClient.post("/document/personal/open", {
    DocumentFileId: documentFileId,
  });
  return buildFileUrl(response.data.FilePath);
}
