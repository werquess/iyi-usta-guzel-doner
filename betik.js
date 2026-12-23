/* Sitenin üç küçük oyunu: kapıdaki kuyruk, tezgâhtaki müşteriler, dükkânın süsleri ve kepenk.
   Betik çalışmazsa sayfanın bütün metni ve resimleri yine yerindedir. */
(() => {
  const $ = (s, k = document) => k.querySelector(s);
  const $$ = (s, k = document) => [...k.querySelectorAll(s)];
  const sakin = matchMedia('(prefers-reduced-motion: reduce)');

  // kapıdaki kuyruk: dokunulan müşteri konuşur
  const kuyruk = $('.kuyruk');
  if (kuyruk) {
    const balon = $('.kuyruk__balon', kuyruk);
    const kisiler = $$('.kisi', kuyruk);
    kisiler.forEach((k, i) => k.addEventListener('click', () => {
      kisiler.forEach(d => d.setAttribute('aria-pressed', String(d === k)));
      balon.style.setProperty('--i', i);
      $('.balon__ad', balon).textContent = k.dataset.ad;
      $('.balon__soz', balon).textContent = k.dataset.soz;
    }));
  }

  // tezgâh: gece 18.00'de başlar, her müşteride saat ilerler, sabah biter
  const oyun = $('#siparis');
  if (oyun) {
    const veri = JSON.parse($('#tezgah-veri').textContent);
    const [ad, soz, saat, resim, sonraki] = ['[data-ad]', '[data-soz]', '[data-saat]', '[data-musteri]', '[data-sonraki]'].map(s => $(s, oyun));
    const kap = resim.parentElement;
    const arka = $('[data-arka]', oyun);
    const gok = () => {
      const yeni = arka.src.replace(/dukkan-\w+\.webp/, `dukkan-${m().gok}.webp`);
      if (yeni === arka.src) return;
      const eski = arka.cloneNode();
      eski.removeAttribute('data-arka');
      arka.after(eski);
      arka.src = yeni;
      const bitir = () => {
        if (sakin.matches || !eski.animate) { eski.remove(); return; }
        eski.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 700, easing: 'ease', fill: 'forwards' }).onfinish = () => eski.remove();
      };
      arka.decode().then(bitir, bitir);
    };
    const cevaplar = $$('[data-cevap]', oyun);
    let i = 0;
    const m = () => veri.musteriler[i];
    const yol = (k, ifade) => `${veri.kok}gorsel/musteri/${k}-${ifade}.webp`;
    const hazirla = k => ['normal', 'mutlu', 'kizgin'].forEach(f => { new Image().src = yol(k.id, f); });
    const bekle = ms => new Promise(r => setTimeout(r, sakin.matches ? 0 : ms));

    const gorur = new IntersectionObserver(g => {
      if (g.some(x => x.isIntersecting)) { hazirla(m()); gorur.disconnect(); }
    }, { rootMargin: '400px' });
    gorur.observe(oyun);

    cevaplar.forEach(b => b.addEventListener('click', () => {
      const c = b.dataset.cevap;
      if (c === 'nasil') { soz.textContent = m().acik; b.hidden = true; return; }
      resim.src = yol(m().id, c === 'tamam' ? 'mutlu' : 'kizgin');
      soz.textContent = c === 'tamam' ? m().iyi : m().ret;
      oyun.classList.toggle('oldu', c === 'tamam');
      cevaplar.forEach(d => { d.hidden = true; });
      sonraki.textContent = i === veri.musteriler.length - 1 ? veri.basaDon : veri.sonraki;
      sonraki.hidden = false;
      sonraki.focus({ preventScroll: true });
      hazirla(veri.musteriler[(i + 1) % veri.musteriler.length]);
    }));

    sonraki.addEventListener('click', async () => {
      sonraki.hidden = true;
      kap.classList.add('inik');
      await bekle(280);
      i = (i + 1) % veri.musteriler.length;
      oyun.classList.remove('oldu');
      gok();
      saat.textContent = m().saat;
      resim.src = yol(m().id, 'normal');
      resim.alt = m().ad;
      await Promise.race([resim.decode?.().catch(() => {}), bekle(600)]);
      kap.classList.remove('inik');
      ad.textContent = m().ad;
      soz.textContent = m().soz;
      cevaplar.forEach(d => { d.hidden = false; });
      cevaplar[0].focus({ preventScroll: true });
    });
  }

  // süsler ve usta
  $$('[data-sus-dugme]').forEach(b => b.addEventListener('click', () => {
    const acik = b.getAttribute('aria-pressed') !== 'true';
    b.setAttribute('aria-pressed', String(acik));
    $(`[data-sus="${b.dataset.susDugme}"]`).classList.toggle('asili', acik);
  }));
  const ustaDugme = $('[data-usta]');
  if (ustaDugme) {
    const r = $('[data-usta-resim]');
    let u = 1;
    ustaDugme.addEventListener('click', () => {
      u = u % 5 + 1;
      r.src = r.src.replace(/usta-\d/, `usta-${u}`);
      new Image().src = r.src.replace(/usta-\d/, `usta-${u % 5 + 1}`);
    });
  }

  // kepenk
  const kepenk = $('[data-kepenk]');
  kepenk?.addEventListener('click', () => {
    const vitrin = $('#vitrin');
    $('[data-ic]', vitrin).hidden = false;   // içerisi ilk açılışta yüklenir
    const acik = vitrin.classList.toggle('acik');
    kepenk.setAttribute('aria-expanded', String(acik));
    kepenk.textContent = acik ? kepenk.dataset.indir : kepenk.dataset.kaldir;
  });
})();
