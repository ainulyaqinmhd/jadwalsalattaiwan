/**
 * prayer-api.js
 * Pengaturan perhitungan waktu sholat (dipakai index.html & kalender.html)
 * dan akses ke API Aladhan.
 */
const PrayerApi = (() => {
    const METHOD = 20;      // Kemenag RI: Subuh -20°, Isya -18°
    const IHTIYATH = 2;     // menit pengaman: ditambahkan ke waktu salat, DIKURANGKAN dari Terbit
    // Kemenag membulatkan ke ATAS (Terbit ke bawah); Aladhan membulatkan ke menit terdekat.
    // true = tambah 1 menit agar hasil tidak pernah lebih awal dari pembulatan Kemenag.
    const PEMBULATAN_KEMENAG = true;
    const I = IHTIYATH + (PEMBULATAN_KEMENAG ? 1 : 0);
    // Urutan tune: Imsak, Fajr, Sunrise, Dhuhr, Asr, Maghrib, Sunset, Isha, Midnight
    const TUNE = `${I},${I},-${I},${I},${I},${I},0,${I},0`;
    const TIMEZONE = 'Asia/Taipei';
    const SCHOOL = 0;       // Ashar Syafi'i (bayangan = 1x)
    const ADJUSTMENT = 1;

    // Zona waktu Taipei hanya untuk koordinat di Taiwan (termasuk Kinmen & Penghu).
    // Lokasi GPS di luar Taiwan: zona waktu ditentukan Aladhan dari koordinat.
    const inTaiwan = (lat, lng) => lat >= 21.5 && lat <= 26.5 && lng >= 118 && lng <= 122.5;

    const params = (lat, lng) =>
        `latitude=${lat}&longitude=${lng}&method=${METHOD}&tune=${TUNE}` +
        (inTaiwan(lat, lng) ? `&timezonestring=${encodeURIComponent(TIMEZONE)}` : '') +
        `&school=${SCHOOL}&adjustment=${ADJUSTMENT}`;

    async function fetchApi(url) {
        const res = await fetch(url);
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        if (json.code !== 200 || !json.data) throw new Error(`API: ${json.status || 'respons tidak valid'}`);
        return json.data;
    }

    const pad2 = (n) => String(n).padStart(2, '0');

    return {
        params,
        fetchApi,
        /** Waktu sholat satu hari. `date` adalah objek Date (tanggal lokal). */
        timings: (lat, lng, date) => fetchApi(
            `https://api.aladhan.com/v1/timings/${pad2(date.getDate())}-${pad2(date.getMonth() + 1)}-${date.getFullYear()}?${params(lat, lng)}`
        ),
        /** Waktu sholat satu bulan Masehi (bulan 1–12). */
        calendar: (lat, lng, year, month) => fetchApi(
            `https://api.aladhan.com/v1/calendar?${params(lat, lng)}&month=${month}&year=${year}`
        )
    };
})();
