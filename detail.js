(() => {
const $=s=>document.querySelector(s), esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), money=v=>new Intl.NumberFormat('id-ID').format(v), id=new URLSearchParams(location.search).get('id'), fallback='./assets/batam-bintan.jpg', backend=window.njBackend;
const wa=m=>'https://wa.me/6282389571315?text='+encodeURIComponent(m);
function render(item){const root=$('#detailContent');if(!item||item.visible===false){root.innerHTML='<div class="detail-not-found"><div class="eyebrow dark">JOURNEY COLLECTION</div><h1>Paket tidak tersedia</h1><p>Paket ini mungkin sudah tidak ditampilkan. Silakan kembali ke katalog untuk menjelajahi pilihan perjalanan lainnya.</p><a class="button navy" href="./index.html#paket">Jelajahi paket</a></div>';document.title='Paket Tidak Tersedia - Nusantara Journey';return;}
const image=item.image||fallback, destination=item.destination||'Destinasi pilihan', duration=item.duration||'Durasi menunggu konfirmasi', videoUrl=item.videoUrl||'https://cdn.coverr.co/videos/coverr-tropical-beach-3382/1080p.mp4', videoProvider=videoUrl.includes('pexels.com')?'Video: Pexels':videoUrl.includes('pixabay.com')?'Video: Pixabay':videoUrl.includes('coverr.co')?'Video: Coverr':'Video destinasi';
const message='Halo Nusantara Journey, saya ingin bertanya tentang paket '+item.name+' ('+destination+'). Mohon info jadwal, harga terbaru, dan fasilitasnya.';
const rows = (arr, empty) => arr && arr.length ? arr.map((entry, index) => {
  let day, activities;
  if (typeof entry === 'object' && entry) {
    day = entry.day || `Hari ${index + 1}`;
    activities = entry.activities || '';
  } else {
    const legacy = String(entry);
    const match = legacy.match(/^((?:Hari\s*)?\d+)\s*[—–-]\s*/i);
    day = match ? match[1] : `Hari ${index + 1}`;
    activities = match ? legacy.slice(match[0].length) : legacy;
  }

  const schedule = Array.isArray(activities)
    ? '<ul class="itinerary-activities">' + activities.map(activityEntry => {
      const activity = typeof activityEntry === 'object' && activityEntry
        ? (activityEntry.activity || activityEntry.description || '')
        : String(activityEntry || '');
      const start = typeof activityEntry === 'object' && activityEntry
        ? (activityEntry.startTime || activityEntry.time || '')
        : '';
      const end = typeof activityEntry === 'object' && activityEntry ? (activityEntry.endTime || '') : '';
      if (!activity) return '';
      const timeLabel = start && end ? `${esc(start)}–${esc(end)}`
        : start ? `${esc(start)}–(jam selesai belum diisi)`
          : end ? `(jam mulai belum diisi)–${esc(end)}` : '';
      const time = timeLabel ? `<time>${timeLabel}</time>` : '';
      return `<li class="itinerary-activity">${time}<span>${esc(activity)}</span></li>`;
    }).join('') + '</ul>'
    : '<p>' + esc(activities) + '</p>';

  return `<li class="itinerary-item"><span class="itinerary-index">${esc(day)}</span><div class="itinerary-day-content">${schedule}</div></li>`;
}).join('') : '<li class="detail-empty">' + empty + '</li>';
const facilities=(arr,empty)=>arr&&arr.length?arr.map(x=>'<li>'+esc(x)+'</li>').join(''):'<li>'+empty+'</li>';
const videoAutoplay=window.matchMedia('(prefers-reduced-motion: reduce)').matches?'':'autoplay';
root.innerHTML='<article class="package-detail"><section class="detail-hero"><video class="detail-hero-media detail-hero-video" poster="'+esc(image)+'" muted loop playsinline preload="metadata" '+videoAutoplay+' aria-label="Video suasana perjalanan '+esc(destination)+'"><source src="'+esc(videoUrl)+'" type="video/mp4"></video><div class="detail-hero-shade"></div><div class="detail-hero-copy"><div class="detail-breadcrumb"><a href="./index.html#paket">Paket wisata</a><span>/</span>'+esc(item.category||'Perjalanan')+'</div><span class="detail-hero-kicker">DISCOVER WITH NUSANTARA JOURNEY</span><h1>'+esc(item.name)+'</h1><p class="detail-hero-destination"><span aria-hidden="true">&#8982;</span> '+esc(destination)+'</p><div class="detail-hero-facts"><span>'+esc(duration)+'</span><span>'+esc(item.category||'Paket wisata')+'</span></div></div><span class="detail-video-credit">'+videoProvider+'</span><button class="detail-video-toggle" type="button" aria-label="Jeda video">Jeda video</button><a class="detail-scroll" href="#cerita">JELAJAHI PERJALANAN <span aria-hidden="true">&#8595;</span></a></section><div class="detail-main"><div class="detail-content-grid"><div class="detail-story"><section class="detail-intro" id="cerita"><span class="detail-section-kicker">THE JOURNEY</span><h2>Sebuah perjalanan,<br><em>cerita yang berbeda.</em></h2><p>'+esc(item.description||'Rencanakan pengalaman perjalanan yang berkesan bersama Nusantara Journey.')+'</p></section><section class="detail-section"><div class="detail-section-heading"><span class="detail-section-kicker">01 / YOUR ITINERARY</span><h2>Rencana perjalanan</h2><p>Gambaran perjalanan yang dapat disesuaikan saat konsultasi.</p></div><ol class="itinerary-list">'+rows(item.itinerary,'Rencana perjalanan akan dikonfirmasi bersama tim.')+'</ol></section><section class="detail-section"><div class="detail-section-heading"><span class="detail-section-kicker">02 / GOOD TO KNOW</span><h2>Fasilitas perjalanan</h2></div><div class="detail-inclusions"><div class="inclusion-card"><span class="inclusion-symbol" aria-hidden="true">&#10003;</span><h3>Termasuk</h3><ul>'+facilities(item.included,'Menunggu konfirmasi.')+'</ul></div><div class="inclusion-card exclusion-card"><span class="inclusion-symbol" aria-hidden="true">&#8212;</span><h3>Tidak termasuk</h3><ul>'+facilities(item.excluded,'Menunggu konfirmasi.')+'</ul></div></div></section></div><aside class="detail-booking"><span class="detail-section-kicker">PLAN YOUR ESCAPE</span><h2>Mulai rencanakan<br>perjalananmu.</h2><div class="detail-booking-price"><span>HARGA MULAI / ORANG</span><strong>'+(item.price?'Rp '+money(item.price):'Hubungi kami')+'</strong></div><a class="button navy" target="_blank" rel="noopener" href="'+wa(message)+'">Tanyakan ketersediaan <span aria-hidden="true">&#8594;</span></a><p class="booking-note"><span aria-hidden="true">&#9679;</span> Tim kami siap membantu melalui WhatsApp</p><div class="booking-divider"></div><p class="booking-small">Jadwal dan kebutuhan perjalanan bisa dibicarakan bersama tim kami.</p></aside></div></div></article>';
const video=root.querySelector('.detail-hero-video'),toggle=root.querySelector('.detail-video-toggle');video.addEventListener('error',()=>{video.poster=fallback;toggle.hidden=true},{once:true});if(videoAutoplay)video.play().catch(()=>{toggle.textContent='Putar video';toggle.setAttribute('aria-label','Putar video')});else{video.pause();toggle.textContent='Putar video';toggle.setAttribute('aria-label','Putar video')}toggle.addEventListener('click',async()=>{if(video.paused){try{await video.play();toggle.textContent='Jeda video';toggle.setAttribute('aria-label','Jeda video')}catch{toggle.textContent='Video gagal diputar'}}else{video.pause();toggle.textContent='Putar video';toggle.setAttribute('aria-label','Putar video')}});document.title=item.name+' - Nusantara Journey';}
async function load(){$('#year').textContent=new Date().getFullYear();let cache=[];try{cache=JSON.parse(localStorage.getItem(backend&&backend.ready?'nj-public-packages':'nj-packages')||'[]')}catch{}const cached=cache.find(x=>String(x.id)===String(id));if(!backend||!backend.ready){render(cached);return}try{const items=await backend.loadPackages();try{localStorage.setItem('nj-public-packages',JSON.stringify(items))}catch{}render(items.find(x=>String(x.id)===String(id)))}catch{render(cached)}}load();})();
