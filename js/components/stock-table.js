Vue.component("stock-table", {
  template: `
    <div>
        <div class="row mb-3">
            <div class="col-md-3">
                <label>Filter UPBJJ:</label>
                <select v-model="filterUpbjj" class="form-select">
                    <option value="">Semua UPBJJ</option>
                    <option v-for="u in upbjjList" :value="u">{{ u }}</option>
                </select>
            </div>
            
            <div class="col-md-3" v-if="filterUpbjj"> <label>Filter Kategori:</label>
                <select v-model="filterKategori" class="form-select">
                    <option value="">Semua Kategori</option>
                    <option v-for="k in kategoriList" :value="k">{{ k }}</option>
                </select>
            </div>

            <div class="col-md-3">
                <label>Opsi Tampilan:</label>
                <div class="form-check">
                    <input class="form-check-input" type="checkbox" v-model="filterLowStock" id="lowStock">
                    <label class="form-check-label" for="lowStock">Perlu Re-order (Stok < Safety)</label>
                </div>
            </div>

            <div class="col-md-3">
                <label>Urutkan:</label>
                <select v-model="sortBy" class="form-select">
                    <option value="judul">Judul (A-Z)</option>
                    <option value="qty">Stok (Sedikit-Banyak)</option>
                    <option value="harga">Harga (Murah-Mahal)</option>
                </select>
            </div>
            
            <div class="col-md-12 mt-2 text-end">
                <button @click="resetFilters" class="btn btn-secondary btn-sm">Reset Filter</button>
            </div>
        </div>

        <div class="card mb-4 p-3 bg-white">
            <h5>{{ isEditing ? 'Edit Bahan Ajar' : 'Tambah Bahan Ajar Baru' }}</h5>
            <div class="row g-2">
                <div class="col-md-2"><input v-model="formData.kode" placeholder="Kode MK" class="form-control" :disabled="isEditing"></div>
                <div class="col-md-3"><input v-model="formData.judul" placeholder="Nama MK" class="form-control" @keyup.enter="saveData"></div>
                <div class="col-md-2">
                    <select v-model="formData.upbjj" class="form-select">
                        <option value="" disabled>Pilih UPBJJ</option>
                        <option v-for="u in upbjjList" :value="u">{{ u }}</option>
                    </select>
                </div>
                <div class="col-md-2"><input type="number" v-model.number="formData.harga" placeholder="Harga" class="form-control"></div>
                <div class="col-md-1"><input type="number" v-model.number="formData.qty" placeholder="Qty" class="form-control"></div>
                <div class="col-md-1"><input type="number" v-model.number="formData.safety" placeholder="Safety" class="form-control" @keyup.enter="saveData"></div>
                <div class="col-md-1">
                    <button @click="saveData" class="btn btn-primary w-100">{{ isEditing ? 'Upd' : 'Add' }}</button>
                </div>
            </div>
            <small class="text-muted" v-if="!isEditing">*Tekan Enter di kolom Nama/Safety untuk simpan cepat</small>
        </div>

        <div class="table-responsive">
            <table class="table table-bordered table-hover">
                <thead class="table-dark">
                    <tr>
                        <th>Kode/Nama MK</th>
                        <th>Kategori</th>
                        <th>UPBJJ</th>
                        <th>Lokasi</th>
                        <th>Harga</th>
                        <th>Stok (Buah)</th>
                        <th>Safety (Buah)</th>
                        <th>Status</th>
                        <th>Aksi</th>
                    </tr>
                </thead>
                <tbody>
                    <tr v-for="(item, index) in filteredList" :key="item.kode">
                        <td>
                            <strong>{{ item.kode }}</strong><br>
                            {{ item.judul }}
                        </td>
                        <td>{{ item.kategori }}</td>
                        <td>{{ item.upbjj }}</td>
                        <td>{{ item.lokasiRak }}</td>
                        <td>{{ item.harga | currency }}</td>
                        <td>{{ item.qty }} buah</td>
                        <td>{{ item.safety }} buah</td>
                        
                        <td class="cursor-pointer" :title="stripTags(item.catatanHTML)">
                            <span v-if="item.qty === 0" class="badge bg-danger">Kosong</span>
                            <span v-else-if="item.qty < item.safety" class="badge bg-warning text-dark">Menipis</span>
                            <span v-else class="badge bg-success">Aman</span>
                        </td>

                        <td>
                            <button @click="editItem(item)" class="btn btn-sm btn-warning">Edit</button>
                            <button @click="deleteItem(item.kode)" class="btn btn-sm btn-danger">Hapus</button>
                        </td>
                    </tr>
                    <tr v-if="filteredList.length === 0">
                        <td colspan="9" class="text-center">Data tidak ditemukan / Loading...</td>
                    </tr>
                </tbody>
            </table>
        </div>
    </div>
    `,
  props: ["stokInitial", "upbjjList", "kategoriList"],
  data() {
    return {
      localStok: [],
      filterUpbjj: "",
      filterKategori: "",
      filterLowStock: false,
      sortBy: "judul",
      isEditing: false,
      formData: {
        kode: "",
        judul: "",
        kategori: "MK Wajib",
        upbjj: "",
        lokasiRak: "-",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      },
    };
  },
  created() {
    // Inisialisasi awal
    if (this.stokInitial) {
      this.localStok = JSON.parse(JSON.stringify(this.stokInitial));
    }
  },
  computed: {
    filteredList() {
      let result = this.localStok;

      // Filtering
      if (this.filterUpbjj) {
        result = result.filter((item) => item.upbjj === this.filterUpbjj);
      }
      if (this.filterKategori && this.filterUpbjj) {
        result = result.filter((item) => item.kategori === this.filterKategori);
      }
      if (this.filterLowStock) {
        result = result.filter(
          (item) => item.qty < item.safety || item.qty === 0
        );
      }

      // Sorting
      return result.sort((a, b) => {
        if (this.sortBy === "judul") return a.judul.localeCompare(b.judul);
        if (this.sortBy === "qty") return a.qty - b.qty;
        if (this.sortBy === "harga") return a.harga - b.harga;
      });
    },
  },
  watch: {
    filterUpbjj(newVal) {
      this.filterKategori = "";
    },

    stokInitial: {
      handler(newVal) {
        if (newVal && newVal.length > 0) {
          this.localStok = JSON.parse(JSON.stringify(newVal));
        }
      },
      deep: true,
      immediate: true,
    },
  },
  filters: {
    currency(value) {
      if (!value) return "Rp 0";
      return "Rp " + value.toLocaleString("id-ID");
    },
  },
  methods: {
    saveData() {
      if (!this.formData.kode || !this.formData.judul || !this.formData.upbjj) {
        alert("Mohon lengkapi Kode, Judul, dan UPBJJ!");
        return;
      }
      if (this.isEditing) {
        const index = this.localStok.findIndex(
          (i) => i.kode === this.formData.kode
        );
        if (index !== -1) {
          this.localStok.splice(index, 1, { ...this.formData });
          alert("Data berhasil diperbaharui!");
        }
        this.isEditing = false;
      } else {
        this.localStok.push({ ...this.formData });
        alert("Data baru ditambahkan!");
      }
      this.resetForm();
    },
    editItem(item) {
      this.formData = { ...item };
      this.isEditing = true;
    },
    deleteItem(kode) {
      if (confirm("Apakah Anda yakin ingin menghapus data bahan ajar ini?")) {
        this.localStok = this.localStok.filter((item) => item.kode !== kode);
      }
    },
    resetForm() {
      this.formData = {
        kode: "",
        judul: "",
        kategori: "MK Wajib",
        upbjj: "",
        lokasiRak: "-",
        harga: 0,
        qty: 0,
        safety: 0,
        catatanHTML: "",
      };
      this.isEditing = false;
    },
    resetFilters() {
      this.filterUpbjj = "";
      this.filterKategori = "";
      this.filterLowStock = false;
    },
    stripTags(html) {
      let div = document.createElement("div");
      div.innerHTML = html;
      return div.textContent || div.innerText || "";
    },
  },
});
