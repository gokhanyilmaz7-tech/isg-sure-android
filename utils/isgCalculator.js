export const calculateISG = (tehlikeSinifi, calisanSayisi) => {
  const sayi = parseInt(calisanSayisi, 10);
  if (isNaN(sayi) || sayi <= 0) {
    return null;
  }

  let igu = { tamGunSayisi: 0, kismiSureliDakika: 0 };
  let ih = { tamGunSayisi: 0, kismiSureliDakika: 0 };
  let dsp = { dakika: 0, mesaj: "" };

  // İGU (İş Güvenliği Uzmanı) Hesaplaması
  if (tehlikeSinifi === "az") {
    igu.tamGunSayisi = Math.floor(sayi / 1000);
    igu.kismiSureliDakika = (sayi % 1000) * 10;
  } else if (tehlikeSinifi === "tehlikeli") {
    igu.tamGunSayisi = Math.floor(sayi / 500);
    igu.kismiSureliDakika = (sayi % 500) * 20;
  } else if (tehlikeSinifi === "cok") {
    igu.tamGunSayisi = Math.floor(sayi / 250);
    igu.kismiSureliDakika = (sayi % 250) * 40;
  }

  // İH (İşyeri Hekimi) Hesaplaması
  if (tehlikeSinifi === "az") {
    ih.tamGunSayisi = Math.floor(sayi / 2000);
    ih.kismiSureliDakika = (sayi % 2000) * 5;
  } else if (tehlikeSinifi === "tehlikeli") {
    ih.tamGunSayisi = Math.floor(sayi / 1000);
    ih.kismiSureliDakika = (sayi % 1000) * 10;
  } else if (tehlikeSinifi === "cok") {
    ih.tamGunSayisi = Math.floor(sayi / 750);
    ih.kismiSureliDakika = (sayi % 750) * 15;
  }

  // DSP (Diğer Sağlık Personeli) Hesaplaması
  // Kural: Tam süreli işyeri hekiminin görevlendirildiği işyerlerinde, DSP görevlendirilmesi şartı aranmaz.
  if (ih.tamGunSayisi > 0) {
    dsp.mesaj = "Tam süreli İşyeri Hekimi bulunduğu için Diğer Sağlık Personeli görevlendirilmesi şartı aranmaz.";
  } else if (tehlikeSinifi === "cok") {
    if (sayi >= 10 && sayi <= 49) {
      dsp.dakika = sayi * 10;
    } else if (sayi >= 50 && sayi <= 249) {
      dsp.dakika = sayi * 15;
    } else if (sayi >= 250) {
      dsp.dakika = sayi * 20;
    } else {
      dsp.mesaj = "10 çalışandan az olduğu için Diğer Sağlık Personeli zorunlu değildir.";
    }
  } else {
    dsp.mesaj = "Sadece 'Çok Tehlikeli' sınıftaki işyerleri için zorunludur.";
  }

  return { igu, ih, dsp };
};
