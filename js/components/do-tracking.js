Vue.component("do-tracking", {
  template: `
    <div>
        <div class="card mb-4">
            <div class="card-body bg-info bg-opacity-10">
                <label>Cari (Nomor DO / NIM):</label>
                <input 
                    type="text" 
                    class="form-control" 
                    v-model="searchQuery" 
                    placeholder="Tekan Enter untuk cari, Esc untuk reset..."
                    @keyup.enter="performSearch"
                    @keyup.esc="resetSearch"
                >
            </div>
        </div>

        <div v-if="searchResults.length > 0" class="mb-4">
            <h5>Hasil Pencarian:</h5>
            <div v-for="doItem in searchResults" :key="doItem.id" class="card mb-3 border-primary">
                <div class="card-header bg-primary text-white d-flex justify-content-between">
                    <span>DO: {{ doItem.id }}</span>
                    <span>Status: {{ doItem.status }}</span>
                </div>
                <div class="card-body">
                    <p><strong>NIM:</strong> {{ doItem.nim }} | <strong>Nama:</strong> {{ doItem.nama }}</p>
                    <p><strong>Paket:</strong> {{ doItem.paketKode }} | <strong>Total:</strong> {{ doItem.total | currency }}</p>
                    
                    <h6>History Perjalanan:</h6>
                    <ul class="list-group">
                        <li v-for="log in doItem.perjalanan" class="list-group-item d-flex justify-content-between">
                            <span>{{ log.keterangan }}</span>
                            <span class="text-muted small">{{ log.waktu }}</span>
                        </li>
                    </ul>
                    
                    <div class="mt-3 input-group">
                        <input type="text" v-model="newStatusText[doItem.id]" class="form-control" placeholder="Update Keterangan Lokasi...">
                        <button @click="addStatus(doItem.id)" class="btn btn-outline-primary">Update Posisi</button>
                    </div>
                </div>
            </div>
        </div>
        <div v-else-if="hasSearched" class="alert alert-warning">
            Data tidak ditemukan.
        </div>

        <hr>

        <div class="card">
            <div class="card-header">Input Delivery Order Baru</div>
            <div class="card-body">
                <div class="mb-2">
                    <label>Nomor DO (Auto):</label>
                    <input type="text" class="form-control" :value="generatedDoId" disabled>
                </div>
                <div class="mb-2">
                    <label>NIM:</label>
                    <input v-model="formDO.nim" class="form-control">
                </div>
                <div class="mb-2">
                    <label>Nama Mahasiswa:</label>
                    <input v-model="formDO.nama" class="form-control">
                </div>
                <div class="mb-2">
                    <label>Ekspedisi:</label>
                    <select v-model="formDO.ekspedisi" class="form-select">
                        <option v-for="e in ekspedisiList" :value="e.nama">{{ e.nama }}</option>
                    </select>
                </div>
                
                <div class="mb-2">
                    <label>Pilih Paket Bahan Ajar:</label>
                    <select v-model="selectedPaketIdx" class="form-select">
                        <option :value="-1">-- Pilih Paket --</option>
                        <option v-for="(p, idx) in paketList" :value="idx">{{ p.kode }} - {{ p.nama }}</option>
                    </select>
                </div>

                <div v-if="selectedPaketIdx !== -1" class="alert alert-secondary mt-2">
                    <strong>Isi Paket:</strong>
                    <ul>
                        <li v-for="isi in paketList[selectedPaketIdx].isi">{{ isi }}</li>
                    </ul>
                    <p class="mb-0">Harga: <strong>{{ paketList[selectedPaketIdx].harga | currency }}</strong></p>
                </div>

                <div class="mb-2">
                    <label>Tanggal Kirim:</label>
                    <input type="date" v-model="formDO.tanggalKirim" class="form-control">
                </div>

                <button @click="submitDO" class="btn btn-success mt-3 w-100">Simpan Pengiriman</button>
            </div>
        </div>
    </div>
    `,
  props: ["trackingInitial", "paketList", "upbjjList", "ekspedisiList"],
  data() {
    return {
      localTracking: [],
      searchQuery: "",
      searchResults: [],
      hasSearched: false,
      newStatusText: {}, // Object untuk menampung input status per item
      selectedPaketIdx: -1,
      formDO: {
        nim: "",
        nama: "",
        ekspedisi: "",
        tanggalKirim: new Date().toISOString().substr(0, 10),
      },
    };
  },
  created() {
    this.localTracking = JSON.parse(JSON.stringify(this.trackingInitial));
  },
  computed: {
    // Generate Auto ID: DO + Tahun + Sequence
    generatedDoId() {
      const year = new Date().getFullYear();
      // Simple logic: hitung total data + 1.
      // Di real app, ini harus cek max sequence number yang ada.
      const sequence = this.localTracking.length + 1;
      const seqPadded = sequence.toString().padStart(3, "0");
      return `DO${year}-${seqPadded}`;
    },
  },
  filters: {
    currency(val) {
      return "Rp " + (val || 0).toLocaleString("id-ID");
    },
  },
  methods: {
    performSearch() {
      if (!this.searchQuery) return;
      this.hasSearched = true;
      const query = this.searchQuery.toLowerCase();
      this.searchResults = this.localTracking.filter(
        (item) =>
          item.id.toLowerCase().includes(query) || item.nim.includes(query)
      );
    },
    resetSearch() {
      this.searchQuery = "";
      this.searchResults = [];
      this.hasSearched = false;
    },
    submitDO() {
      // Validasi Input
      if (
        !this.formDO.nim ||
        !this.formDO.nama ||
        this.selectedPaketIdx === -1
      ) {
        alert("Lengkapi data NIM, Nama, dan Paket!");
        return;
      }

      const paketDipilih = this.paketList[this.selectedPaketIdx];

      // Format Tanggal Manual (YYYY-MM-DD -> DD Bulan YYYY)
      const d = new Date(this.formDO.tanggalKirim);
      const months = [
        "Januari",
        "Februari",
        "Maret",
        "April",
        "Mei",
        "Juni",
        "Juli",
        "Agustus",
        "September",
        "Oktober",
        "November",
        "Desember",
      ];
      const formattedDate = `${d.getDate()} ${
        months[d.getMonth()]
      } ${d.getFullYear()}`;

      const newDO = {
        id: this.generatedDoId,
        nim: this.formDO.nim,
        nama: this.formDO.nama,
        status: "Diproses",
        ekspedisi: this.formDO.ekspedisi,
        tanggalKirim: formattedDate,
        paketKode: paketDipilih.kode,
        total: paketDipilih.harga,
        perjalanan: [
          {
            waktu: new Date().toLocaleString("id-ID"),
            keterangan: "Data Pengiriman Dibuat",
          },
        ],
      };

      this.localTracking.push(newDO);
      alert("DO Berhasil dibuat: " + newDO.id);
      // Reset form
      this.formDO.nim = "";
      this.formDO.nama = "";
      this.selectedPaketIdx = -1;
    },
    addStatus(id) {
      const text = this.newStatusText[id];
      if (!text) return;

      const item = this.localTracking.find((t) => t.id === id);
      if (item) {
        item.perjalanan.unshift({
          waktu: new Date().toLocaleString("id-ID"),
          keterangan: text,
        });
        // Update tampilan hasil pencarian juga
        this.performSearch();
        this.newStatusText[id] = ""; // clear input
      }
    },
  },
});
