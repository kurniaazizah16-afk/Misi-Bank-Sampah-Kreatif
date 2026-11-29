import type {
  BottleColorId,
  BottlePartInfo,
  CraftPatternId,
  ExhibitionWork,
  MaterialQuizQuestion,
  MissionStageInfo,
  ProductType,
  SortingItem,
  SteamPillar,
} from '../types/mission';

export const PROBLEM_STATEMENT =
  'Botol plastik bekas air mineral menumpuk di sekolah. Bisakah kita membuat produk Lampu hias LED, pot gantung, atau tempat alat tulis yang menarik sehingga masyarakat tertarik mengumpulkan dan memilah botol plastik?';

export const MISSION_STAGES: MissionStageInfo[] = [
  {
    id: 'briefing',
    number: '01',
    shortTitle: 'Briefing Misi',
    fullTitle: '01. BRIEFING MISI – Kenali Permasalahan',
    subtitle: 'Pahami penumpukan botol plastik di sekolah, pilah jenis sampah, dan hitung dampak lingkungan.',
    steamFocus: 'Science · Mathematics',
    estimatedMinutes: 8,
  },
  {
    id: 'investigasi',
    number: '02',
    shortTitle: 'Investigasi',
    fullTitle: '02. INVESTIGASI – Kenali Bahan dan Potensi',
    subtitle: 'Bedah anatomi 3D botol PET #1 dan tutup HDPE #2 serta uji potensi setiap bagiannya.',
    steamFocus: 'Science · Engineering',
    estimatedMinutes: 10,
  },
  {
    id: 'create',
    number: '03',
    shortTitle: 'Create Challenge',
    fullTitle: '03. CREATE CHALLENGE – Ciptakan Produk Kreatif',
    subtitle: 'Rancang prototipe 3D Lampu Hias LED, Pot Gantung, atau Tempat Alat Tulis dan lengkapi spesifikasinya.',
    steamFocus: 'Technology · Engineering · Arts',
    estimatedMinutes: 15,
  },
  {
    id: 'exhibition',
    number: '04',
    shortTitle: 'Eco Exhibition',
    fullTitle: '04. ECO EXHIBITION – Pamerkan Solusimu!',
    subtitle: 'Pamerkan karyamu di galeri 3D sekolah, beri apresiasi teman, dan selesaikan refleksi misi.',
    steamFocus: 'Arts · Mathematics',
    estimatedMinutes: 7,
  },
];

export const STEAM_PILLARS: SteamPillar[] = [
  {
    letter: 'S',
    title: 'Science',
    indonesianLabel: 'Sains Polimer & Lingkungan',
    description:
      'Memahami sifat termoplastik PET (Polietilena Tereftalat, kode #1) yang jernih, ringan, lentur, namun sulit terurai secara alami hingga ratusan tahun.',
    exampleInMission: 'Membedakan botol PET (#1) dan tutup HDPE (#2) berdasarkan sifat optik dan kelenturannya.',
  },
  {
    letter: 'T',
    title: 'Technology',
    indonesianLabel: 'Teknologi Pencahayaan & Pembuatan',
    description:
      'Memanfaatkan rangkaian LED tegangan rendah (3V–5V) yang hemat energi dan aman, serta teknik pemotongan presisi dan penyambungan yang rapi.',
    exampleInMission: 'Mengintegrasikan untaian LED hangat dengan baterai kancing/AA ke dalam botol diffuser.',
  },
  {
    letter: 'E',
    title: 'Engineering',
    indonesianLabel: 'Rekayasa Konstruksi & Keamanan',
    description:
      'Merancang struktur stabil agar pot gantung kuat menahan media tanam lembap, serta melapisi tepi potongan botol agar tidak melukai tangan pengguna.',
    exampleInMission: 'Membuat simpul 3 titik tali rami pada pot gantung serta lubang drainase di bagian tutup.',
  },
  {
    letter: 'A',
    title: 'Arts',
    indonesianLabel: 'Estetika & Daya Tarik Produk',
    description:
      'Mengubah citra limbah menjadi produk dekoratif bernilai jual melalui pemilihan warna botol, pola potong kelopak, serta tekstur tali rami dan pita.',
    exampleInMission: 'Menghasilkan efek bias cahaya geometris yang estetik pada lampu meja kamar belajar.',
  },
  {
    letter: 'M',
    title: 'Mathematics',
    indonesianLabel: 'Pengukuran & Perhitungan Dampak',
    description:
      'Menghitung volume botol, panjang keliling pemotongan, jarak simetris lubang gantung (120°), serta estimasi pengurangan limbah plastik sekolah.',
    exampleInMission: 'Menghitung proyeksi pengurangan kilogram sampah plastik kelas per bulan.',
  },
];

export const SORTING_BINS = [
  { id: 'pet', label: 'Botol PET (#1)', hint: 'Botol bening air mineral siap upcycling' },
  { id: 'hdpe', label: 'Tutup HDPE (#2)', hint: 'Plastik keras berwarna untuk aksen/kaki' },
  { id: 'residu', label: 'Kemasan Multilayer', hint: 'Sachet/alumunium foil tidak masuk botol PET' },
  { id: 'organik', label: 'Sampah Organik', hint: 'Sisa makanan/daun untuk kompos sekolah' },
] as const;

export const SORTING_ITEMS: SortingItem[] = [
  {
    id: 'botol-air',
    name: 'Botol Air Mineral 600 ml',
    description: 'Plastik bening bertanda segitiga angka 1 di bagian dasar.',
    correctBin: 'pet',
    reason: 'Simbol #1 adalah PET (Polyethylene Terephthalate), bahan utama Lampu LED, Pot Gantung, dan Tempat Alat Tulis.',
  },
  {
    id: 'tutup-biru',
    name: 'Tutup Botol Plastik Biru',
    description: 'Cincin dan tutup berulir keras di leher botol air mineral.',
    correctBin: 'hdpe',
    reason: 'Tutup botol terbuat dari HDPE (#2) atau PP (#5) yang lebih kaku dan tahan panas, cocok sebagai dudukan/aksen.',
  },
  {
    id: 'bungkus-snack',
    name: 'Bungkus Makanan Berlapis Aluminium',
    description: 'Kemasan jajanan kantin berlapis plastik dan foil metalik.',
    correctBin: 'residu',
    reason: 'Kemasan multilayer tidak dapat dicampur dengan botol PET karena berbeda titik leleh dan struktur lapisan.',
  },
  {
    id: 'daun-kantin',
    name: 'Daun Pisang & Sisa Buah Kantin',
    description: 'Limbah basah yang cepat membusuk dari area kantin sekolah.',
    correctBin: 'organik',
    reason: 'Sampah organik dipisahkan ke komposter sekolah agar tidak mengotori botol plastik yang akan diolah.',
  },
];

export const BOTTLE_PARTS: BottlePartInfo[] = [
  {
    id: 'cap',
    name: 'Tutup Ulir (Cap)',
    polymerCode: 'HDPE #2 / PP #5',
    properties: 'Keras, tebal, berwarna solid, tidak tembus cahaya.',
    craftPotential: 'Cocok sebagai pengunci dasar pot gantung (dilubangi untuk drainase), sakelar hias, atau kancing dekorasi.',
    safetyNote: 'Gunakan paku panas berpegangan kayu atau bor kecil dengan pengawasan guru saat melubangi tutup.',
  },
  {
    id: 'neckRing',
    name: 'Cincin Pengaman Leher',
    polymerCode: 'HDPE #2',
    properties: 'Cincin tipis bergerigi yang terkunci di bawah ulir leher.',
    craftPotential: 'Berfungsi sebagai penahan tali rami/kawat agar simpul gantungan pot tidak melorot ke bawah.',
    safetyNote: 'Lepas dengan hati-hati menggunakan gunting tumpul jika ingin membersihkan leher botol.',
  },
  {
    id: 'shoulder',
    name: 'Bahu & Leher Botol',
    polymerCode: 'PET #1',
    properties: 'Lengkungan mengerucut kaku yang menahan tekanan struktural.',
    craftPotential: 'Ideal sebagai kap diffuser bagian atas Lampu Hias LED atau corong wadah pot terbalik (sistem sumbu air).',
    safetyNote: 'Bagian ini cukup tebal; awali sayatan dengan cutter tajam lalu rapikan memakai gunting.',
  },
  {
    id: 'body',
    name: 'Badan Silinder Bergelombang',
    polymerCode: 'PET #1',
    properties: 'Dinding tipis transparan dengan alur horizontal penguat kekakuan.',
    craftPotential: 'Bagian terluas untuk dipotong pola kelopak/geometris lampu hias, bodi utama tempat pensil, atau badan pot gantung.',
    safetyNote: 'Tepi hasil potongan terasa tajam! Wajib dilapisi pita kain, tali rami, atau dipanaskan ringan dengan setrika/lilin terpantau.',
  },
  {
    id: 'label',
    name: 'Label Kemasan',
    polymerCode: 'OPP / Kertas',
    properties: 'Lapisan film tipis bermerek yang menempel dengan lem.',
    craftPotential: 'Harus dilepas dan dibersihkan lemnya agar transparansi cahaya LED maksimal dan permukaan siap dilukis/ditempel rami.',
    safetyNote: 'Rendam botol dalam air hangat bersabun 10 menit untuk melepas sisa lem tanpa bahan kimia keras.',
  },
  {
    id: 'base',
    name: 'Dasar Petaloid (5-Kaki)',
    polymerCode: 'PET #1',
    properties: 'Bentuk 5 kelopak tebal yang kokoh menopang botol berdiri tegak.',
    craftPotential: 'Sangat kuat dijadikan alas stabil Tempat Alat Tulis, cetakan kaki lampu, atau hiasan bunga kelopak.',
    safetyNote: 'Karena ketebalannya lebih tinggi, potong di atas garis alur dasar menggunakan gunting khusus.',
  },
];

export const MATERIAL_QUIZ: MaterialQuizQuestion[] = [
  {
    id: 'q1',
    question: 'Mengapa bagian badan botol PET cocok dijadikan kap Lampu Hias LED?',
    options: [
      { id: 'a', text: 'Karena terbuat dari plastik hitam yang menyerap seluruh cahaya' },
      { id: 'b', text: 'Karena jernih, ringan, memiliki alur gelombang yang membiaskan cahaya dengan lembut' },
      { id: 'c', text: 'Karena tahan suhu bara api hingga 500°C' },
    ],
    correctOptionId: 'b',
    explanation: 'Polimer PET (#1) bersifat transparan dan beralur sehingga membiaskan cahaya LED berdaya rendah tanpa panas berlebih.',
  },
  {
    id: 'q2',
    question: 'Langkah keselamatan wajib setelah memotong bagian atas botol untuk Tempat Alat Tulis adalah…',
    options: [
      { id: 'a', text: 'Membiarkan tepi potongan tajam terbuka agar terlihat alami' },
      { id: 'b', text: 'Melapisi tepi potongan dengan lilitan tali rami, pita, atau merapikan dengan panas ringan' },
      { id: 'c', text: 'Mengisi botol dengan air mendidih agar plastiknya meleleh rata' },
    ],
    correctOptionId: 'b',
    explanation: 'Tepi potongan PET cukup tajam; melapisi dengan tali rami/pita atau perapian termal ringan mencegah tangan tergores.',
  },
  {
    id: 'q3',
    question: 'Pada pembuatan Pot Gantung, di mana lubang drainase air sebaiknya dibuat?',
    options: [
      { id: 'a', text: 'Pada bagian terendah wadah atau tutup botol agar kelebihan air tidak membusukkan akar' },
      { id: 'b', text: 'Hanya di tali gantungannya saja' },
      { id: 'c', text: 'Tidak perlu lubang agar air terus menggenang' },
    ],
    correctOptionId: 'a',
    explanation: 'Lubang drainase di titik terendah menjaga kelembapan tanah seimbang dan mencegah akar tanaman membusuk.',
  },
];

export const PRODUCT_OPTIONS: {
  id: ProductType;
  label: string;
  shortDesc: string;
  defaultBottles: number;
  baseCostIdr: number;
  featureToggleLabel: string;
  engineeringSummary: string;
}[] = [
  {
    id: 'lampu-led',
    label: 'Lampu Hias LED',
    shortDesc: 'Lampu meja ambient hemat energi dengan bias cahaya melalui ukiran/pola botol PET.',
    defaultBottles: 2,
    baseCostIdr: 8500,
    featureToggleLabel: 'Sakelar Lampu LED',
    engineeringSummary: 'Menggunakan LED micro-wire 3V (tanpa panas berlebih) + dudukan pemberat bawah.',
  },
  {
    id: 'pot-gantung',
    label: 'Pot Gantung',
    shortDesc: 'Pot tanaman vertikal hemat ruang dengan tali rami 3-titik seimbang dan katup drainase.',
    defaultBottles: 1,
    baseCostIdr: 4500,
    featureToggleLabel: 'Uji Siram & Tanaman',
    engineeringSummary: 'Distribusi gaya tarik 3 tali bersudut 120° untuk menjaga keseimbangan saat media tanam basah.',
  },
  {
    id: 'tempat-alat-tulis',
    label: 'Tempat Alat Tulis',
    shortDesc: 'Organizer meja belajar bertingkat dua dari botol PET dengan bibir pengaman lilitan rami.',
    defaultBottles: 2,
    baseCostIdr: 5000,
    featureToggleLabel: 'Simulasi Isi Alat Tulis',
    engineeringSummary: 'Dua kompartemen beda ketinggian (14 cm & 9 cm) pada alas kayu/karton tebal anti-guling.',
  },
];

export const BOTTLE_COLORS: { id: BottleColorId; label: string; hex: string; tintName: string }[] = [
  { id: 'bening', label: 'Bening Kristal', hex: '#D8EEF2', tintName: 'Transparan Alami' },
  { id: 'biru-aqua', label: 'Biru Aqua', hex: '#38BDF8', tintName: 'Biru Botol Mineral' },
  { id: 'hijau-zamrud', label: 'Hijau Zamrud', hex: '#10B981', tintName: 'Hijau Botol Soda' },
  { id: 'kuning-amber', label: 'Kuning Amber', hex: '#F59E0B', tintName: 'Kuning Hangat' },
];

export const CRAFT_PATTERNS: { id: CraftPatternId; label: string; extraCostIdr: number; detail: string }[] = [
  { id: 'polos', label: 'Minimalis Bersih', extraCostIdr: 0, detail: 'Mempertahankan alur garis asli botol PET.' },
  { id: 'geometris', label: 'Pola Geometris', extraCostIdr: 1500, detail: 'Aksen rusuk geometris untuk efek bayangan & tekstur.' },
  { id: 'kelopak', label: 'Kelopak Mekar', extraCostIdr: 1000, detail: 'Potongan mahkota kelopak melengkung di bagian tepi.' },
  { id: 'anyaman', label: 'Lilitan Tali Rami', extraCostIdr: 2500, detail: 'Balutan tali rami alami untuk keamanan tepi & nuansa rustic.' },
];

export const SEED_EXHIBITION_WORKS: ExhibitionWork[] = [
  {
    id: 'seed-lampu-kunang',
    title: 'Lentera Kunang-Kunang Kelas 8B',
    creatorName: 'Nadia Putri & Kelompok 2',
    classLabel: 'VIII-B',
    productType: 'lampu-led',
    bottleColor: 'kuning-amber',
    pattern: 'kelopak',
    featureActive: true,
    bottleCount: 2,
    description:
      'Lampu belajar malam berbahan dua botol air mineral 600 ml dengan mahkota kelopak pemantul dan rangkaian LED 3V bertenaga baterai kancing.',
    toolsAndMaterials: '2 botol PET bekas, untaian LED 2 meter, tutup HDPE, tali rami, cutter, gunting, lem tembak.',
    stepsSummary: 'Cuci bersih botol, potong pola kelopak bagian atas, pasang alas dudukan tutup, lilitkan tali rami di leher, lalu masukkan LED hangat.',
    likes: 24,
    comments: [
      {
        id: 'c1',
        author: 'Ibu Kurnia (Guru Prakarya)',
        text: 'Finishing tepi kelopaknya rapi dan pencahayaan hangatnya sangat cocok untuk meja belajar.',
        createdAt: '2 hari lalu',
      },
    ],
  },
  {
    id: 'seed-pot-sirih',
    title: 'Pot Gantung Hidro-Sumbu Teras',
    creatorName: 'Raka Pratama & Tim Adiwiyata',
    classLabel: 'VIII-A',
    productType: 'pot-gantung',
    bottleColor: 'hijau-zamrud',
    pattern: 'anyaman',
    featureActive: true,
    bottleCount: 1,
    description:
      'Pot gantung vertikal untuk tanaman sirih gading di koridor kelas menggunakan simpul 3 tali rami seimbang dan lubang drainase di tutup botol.',
    toolsAndMaterials: '1 botol PET hijau, 3 meter tali rami, sumbu kain flanel, media tanam sekam, bibit sirih gading.',
    stepsSummary: 'Potong sepertiga atas botol, buat 3 lubang simetris 120 derajat, pasang tali rami dengan cincin leher pengunci, isi media tanam.',
    likes: 19,
    comments: [
      {
        id: 'c2',
        author: 'Siti Aisyah (VIII-C)',
        text: 'Tali gantungannya simetris dan tidak miring saat disiram air!',
        createdAt: '1 hari lalu',
      },
    ],
  },
  {
    id: 'seed-organizer-duo',
    title: 'Duo Desk Caddy Anti-Tumpah',
    creatorName: 'Bagas & Kelompok Kreatif 4',
    classLabel: 'VIII-D',
    productType: 'tempat-alat-tulis',
    bottleColor: 'biru-aqua',
    pattern: 'geometris',
    featureActive: true,
    bottleCount: 2,
    description:
      'Tempat alat tulis bertingkat dua (tinggi untuk penggaris/gunting, pendek untuk penghapus/klip) dengan bibir pengaman lilitan pita rami.',
    toolsAndMaterials: '2 botol PET biru aqua, alas karton tebal/kayu lapis, tali rami, lem tembak, gunting.',
    stepsSummary: 'Potong dua botol dengan tinggi berbeda (14 cm & 9 cm), lapisi bibir potongan dengan tali rami agar aman, rekatkan pada alas.',
    likes: 17,
    comments: [],
  },
];
