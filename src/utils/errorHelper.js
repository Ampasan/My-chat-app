/**
 * Maps Firebase Auth error codes to user-friendly Indonesian messages.
 * 
 * @param {object|string} error The Firebase error object or error code string
 * @returns {string} User-friendly error message in Indonesian
 */
export const getAuthErrorMessage = (error) => {
  if (!error) return "Terjadi kesalahan. Silakan coba lagi.";

  const code = error.code || (typeof error === "string" ? error : error.message);
  
  switch (code) {
    case "auth/invalid-email":
      return "Format alamat email tidak valid.";
    case "auth/user-disabled":
      return "Akun ini telah dinonaktifkan.";
    case "auth/user-not-found":
      return "Akun tidak ditemukan. Silakan daftar terlebih dahulu.";
    case "auth/wrong-password":
      return "Kata sandi salah. Silakan coba lagi.";
    case "auth/email-already-in-use":
      return "Alamat email sudah terdaftar oleh pengguna lain.";
    case "auth/weak-password":
      return "Kata sandi terlalu lemah. Gunakan minimal 6 karakter.";
    case "auth/operation-not-allowed":
      return "Metode masuk ini tidak diaktifkan.";
    case "auth/invalid-credential":
      return "Email atau kata sandi salah. Silakan periksa kembali.";
    case "auth/too-many-requests":
      return "Terlalu banyak percobaan masuk yang gagal. Silakan coba beberapa saat lagi.";
    case "auth/network-request-failed":
      return "Koneksi jaringan gagal. Periksa koneksi internet Anda.";
    default:
      return error.message || "Terjadi kesalahan. Silakan coba lagi.";
  }
};
