/**
 * Aizat & Amira — Editable Wedding E-Card Configuration
 * -------------------------------------------------------------------
 * Edit any text, schedule, bank details, contacts, or links below.
 * Changes reflect automatically across the entire e-wedding card.
 */
window.WEDDING_CONFIG = {
  // Couple & Title
  title: "Walimatul Urus",
  shortNames: {
    groom: "Aizat",
    bride: "Amira",
  },
  fullNames: {
    groom: "Muhammad Aizat bin Nasir",
    bride: "Nur Amira Izzaty binti Mohamad",
  },
  hashtag: "#AizatAmira2027",

  // Hosts (exact wording from wedding mock.pdf)
  hostsGroup1: ["Haji Nasir bin Nayan", "Hajah Suraya binti Mahamood"],
  hostsGroup2: ["Hajah Fadzilah binti Senawi", "Keluarga"],
  greeting:
    "Dengan penuh kesyukuran dan seikhlas hati kami menjemput Dato/Datin/Tuan/Puan/Encik/Cik bagi meraikan majlis perkahwinan anakanda kami",

  // Event Date & Time (Malaysia Time, UTC+8)
  eventDateISO: "2027-06-05T12:00:00+08:00",
  eventEndISO: "2027-06-05T16:00:00+08:00",
  displayDateShort: "05.06.2027",
  displayDateFull: "05 Jun 2027",
  displayDay: "Sabtu",
  displayTimeShort: "12:00 - 16:00",
  displayTimeFull: "12:00 tgh hari - 04:00 petang",

  // Venue & Navigation
  venueName: "Dewan Telekom, Taiping",
  venueAddress: "Dewan Telekom, Taiping, Perak, Malaysia",
  googleMapsUrl:
    "https://www.google.com/maps/search/?api=1&query=Dewan+Telekom+Taiping+Perak",
  wazeUrl: "https://waze.com/ul?q=Dewan+Telekom+Taiping+Perak&navigate=yes",
  mapEmbedUrl:
    "https://maps.google.com/maps?q=Dewan%20Telekom%20Taiping%20Perak&t=&z=15&ie=UTF8&iwloc=&output=embed",

  // Dress Code (optional note shown gently in itinerary)
  dressCode: "Bebas & Sopan (Tema Neutral / Krim / Coklat Lembut)",

  // Atur Cara Majlis (Editable itinerary — placeholder times based on 12:00–16:00)
  itinerary: [
    {
      time: "12:00 tgh hari",
      title: "Ketibaan Tetamu & Jamuan Makan",
      desc: "Kehadiran para tetamu dialu-alukan sambil menikmati juadah yang disediakan.",
    },
    {
      time: "01:30 petang",
      title: "Ketibaan Pengantin",
      desc: "Perarakan masuk pasangan mempelai ke dewan utama.",
    },
    {
      time: "02:00 petang",
      title: "Bacaan Doa & Sesi Bergambar",
      desc: "Majlis diteruskan dengan bacaan doa selamat serta sesi fotografi bersama keluarga.",
    },
    {
      time: "04:00 petang",
      title: "Majlis Bersurai",
      desc: "Terima kasih atas kehadiran, doa, dan restu anda semua.",
    },
  ],

  // Salam Kaut / Digital Gift (replace with your real bank details & QR image)
  gift: {
    enabled: true,
    note: "Doa restu anda adalah hadiah paling bermakna buat kami. Bagi yang berhasrat menghulurkan sumbangan tanda ingatan, boleh berbuat demikian melalui maklumat di bawah.",
    qrImagePath: "", // e.g. "assets/duitnow-qr.png" — leave empty to show styled placeholder
    bankName: "Nama Bank (Sila Kemaskini)",
    accountHolder: "Muhammad Aizat / Nur Amira",
    accountNumber: "XXXX XXXX XXXX",
  },

  // Hubungi / Family Contacts (synced with updated wedding mock.pdf)
  contactsBySide: {
    groomTitle: "Pihak Pengantin Lelaki",
    groom: [
      {
        name: "Sila Kemaskini",
        role: "Wakil Lelaki",
        phoneDisplay: "Nombor belum diisi",
        phoneRaw: "", // e.g. "60123456789"
      },
    ],
    brideTitle: "Pihak Pengantin Perempuan",
    bride: [
      {
        name: "Fadzilah (Ibu)",
        role: "Ibu Pengantin Perempuan",
        phoneDisplay: "013-405 9288",
        phoneRaw: "60134059288",
      },
      {
        name: "Fauzan (Abang)",
        role: "Abang Pengantin Perempuan",
        phoneDisplay: "013-505 3473",
        phoneRaw: "60135053473",
      },
    ],
  },

  // Background Music
  // Drop your own MP3 at "assets/music.mp3" to play it automatically.
  // If not found, a gentle built-in ambient music-box melody plays instead.
  musicFilePath: "assets/music.mp3",

  // Optional RSVP Webhook (e.g. Google Apps Script / Formspree endpoint)
  // Leave empty to store RSVPs & wishes locally in the browser (localStorage).
  rsvpEndpointUrl: "",

  // Optional Calendar Description
  calendarDescription:
    "Walimatul Urus Muhammad Aizat bin Nasir & Nur Amira Izzaty binti Mohamad di Dewan Telekom, Taiping.",

  // Sample starter wishes (shown before new guest wishes are submitted)
  starterWishes: [
    {
      name: "Keluarga Taiping",
      message:
        "Selamat pengantin baru Aizat & Amira! Semoga berkekalan hingga ke jannah dan dikurniakan zuriat yang soleh dan solehah.",
      status: "Hadir",
      time: "Baru sahaja",
    },
    {
      name: "Rakan Seperjuangan",
      message:
        "Barakallahu lakuma wa baraka 'alaikuma wa jama'a bainakuma fi khair. Tahniah buat kedua-dua mempelai!",
      status: "Hadir",
      time: "Hari ini",
    },
  ],
};
