// js/services/api.js

const ApiService = {
  // Lokasi sumber data (bisa diganti URL API asli nantinya)
  endpoint: "data/dataBahanAjar.json",

  /**
   * Mengambil seluruh data dari file JSON
   * @returns {Promise<Object>} Data JSON yang sudah diparsing
   */
  async getAllData() {
    try {
      const response = await fetch(this.endpoint);

      // Cek apakah response sukses (HTTP 200-299)
      if (!response.ok) {
        throw new Error(`HTTP Error! Status: ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (error) {
      console.error("ApiService Error:", error);
      // Lempar error agar bisa ditangkap oleh komponen yang memanggil
      throw error;
    }
  },

  /**
   * Simulasi fungsi lain jika nanti dibutuhkan
   * (Contoh: hanya mengambil data stok)
   */
  async getStockOnly() {
    const data = await this.getAllData();
    return data.stok || [];
  },
};
