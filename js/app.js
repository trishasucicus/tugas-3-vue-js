var app = new Vue({
  el: "#app",
  data: {
    currentView: "stock",
    isLoading: false, // Opsional: untuk menampilkan loading spinner
    db: {
      upbjjList: [],
      kategoriList: [],
      pengirimanList: [],
      paket: [],
      stok: [],
      tracking: [],
    },
  },
  mounted() {
    this.fetchData();
  },
  methods: {
    async fetchData() {
      this.isLoading = true;

      try {
        // MENGGUNAKAN API SERVICE DI SINI
        // Kita memanggil fungsi yang sudah kita buat di file api.js
        const data = await ApiService.getAllData();

        // Masukkan data ke variable state Vue
        this.db = data;
        console.log("Data berhasil dimuat dari ApiService");
      } catch (error) {
        alert(
          "Gagal memuat data. Pastikan Anda menjalankan file ini menggunakan Live Server (bukan double click file HTML)."
        );
        console.error(error);
      } finally {
        this.isLoading = false;
      }
    },
  },
});
