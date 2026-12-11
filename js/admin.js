(() => {
  const backend = window.njBackend;
  const siteConfig = window.NJ_SUPABASE_CONFIG || {};
  const configured = Boolean(window.NJ_SUPABASE_CONFIG?.url &&
    !window.NJ_SUPABASE_CONFIG.url.includes('YOUR_PROJECT_REF') &&
    window.NJ_SUPABASE_CONFIG.anonKey && !window.NJ_SUPABASE_CONFIG.anonKey.includes('YOUR_SUPABASE'));
  const $ = selector => document.querySelector(selector);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  }[char]));
  const money = value => new Intl.NumberFormat('id-ID').format(value);
  let packages = [];
  let reviews = [];
  let adminEmail = '';
  const captchaSiteKey = siteConfig.captchaSiteKey || '';
  const captchaTokens = { login: '', password: '' };
  const captchaWidgets = { login: null, password: null };
  const captchaPending = { login: false, password: false };

  function showPackageSaveMessage(message, kind = '') {
    const nodes = [$('#packageMessage'), $('#packageSaveMessage')];
    nodes.forEach(node => {
      node.textContent = message;
      node.className = `inline-message ${kind}`.trim();
    });
  }

  function syncCaptchaButton(kind) {
    if (!captchaSiteKey) return;
    const button = kind === 'login' ? $('#loginSubmit') : $('#changePass');
    button.disabled = captchaPending[kind] || !captchaTokens[kind];
  }

  function resetCaptcha(kind) {
    captchaTokens[kind] = '';
    if (captchaWidgets[kind] !== null && window.turnstile) window.turnstile.reset(captchaWidgets[kind]);
    syncCaptchaButton(kind);
  }

  if (captchaSiteKey) {
    syncCaptchaButton('login');
    syncCaptchaButton('password');
    const renderCaptcha = kind => {
      if (captchaWidgets[kind] !== null || !window.turnstile) return;
      const container = kind === 'login' ? $('#loginCaptcha') : $('#passwordCaptcha');
      captchaWidgets[kind] = window.turnstile.render(container, {
        sitekey: captchaSiteKey,
        callback: token => { captchaTokens[kind] = token; syncCaptchaButton(kind); },
        'expired-callback': () => { captchaTokens[kind] = ''; syncCaptchaButton(kind); },
        'error-callback': () => { captchaTokens[kind] = ''; syncCaptchaButton(kind); }
      });
    };
    const captchaScript = document.createElement('script');
    captchaScript.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
    captchaScript.async = true;
    captchaScript.defer = true;
    captchaScript.onload = () => {
      renderCaptcha('login');
      $('.password-settings').addEventListener('toggle', event => {
        if (event.currentTarget.open) renderCaptcha('password');
      });
    };
    captchaScript.onerror = () => {
      $('#loginError').textContent = 'Verifikasi keamanan gagal dimuat. Periksa koneksi, lalu muat ulang halaman.';
      $('#passMessage').textContent = 'Verifikasi keamanan gagal dimuat. Muat ulang halaman.';
    };
    document.head.append(captchaScript);
  }

  function showMessage(message, kind = '') {
    const node = $('#adminNotice');
    node.textContent = message;
    node.className = `admin-notice ${kind}`.trim();
  }

  function notifyCatalogChanged() {
    localStorage.setItem('nj-package-catalog-updated', String(Date.now()));
  }

  function renderList() {
    $('#adminList').innerHTML = packages.map(item => `
      <article class="admin-list-item">
        <div class="admin-list-copy"><strong>${esc(item.name)}</strong><small>${esc(item.destination)} · ${esc(item.category)} · ${item.visible === false ? 'Disembunyikan' : item.price ? `Rp ${money(item.price)}` : 'Hubungi kami'}</small></div>
        <div class="admin-actions"><button type="button" data-edit="${esc(item.id)}">Edit</button><button type="button" data-toggle="${esc(item.id)}">${item.visible === false ? 'Tampilkan' : 'Sembunyikan'}</button><button type="button" class="delete" data-delete="${esc(item.id)}">Hapus</button></div>
      </article>`).join('') || '<p class="admin-empty">Belum ada paket. Tambahkan paket menggunakan formulir.</p>';
  }

  function normalizeItineraryDay(day, index) {
    if (typeof day === 'object' && day) {
      const activities = Array.isArray(day.activities)
        ? day.activities.map(activity => typeof activity === 'object' && activity
          ? { startTime: activity.startTime || activity.time || '', endTime: activity.endTime || '', activity: activity.activity || activity.description || '' }
          : { startTime: '', endTime: '', activity: String(activity || '') })
        : [{ startTime: '', endTime: '', activity: String(day.activities || '') }];
      return { day: day.day || `Hari ${index + 1}`, activities };
    }
    const legacy = String(day || '');
    const match = legacy.match(/^((?:Hari\s*)?\d+\s*[—–-])\s*/i);
    return { day: match ? match[1].replace(/[—–-]\s*$/, '').trim() : `Hari ${index + 1}`, activities: [{ startTime: '', endTime: '', activity: match ? legacy.slice(match[0].length) : legacy }] };
  }

  function renderItineraryActivities(activities = []) {
    const rows = activities.length ? activities : [{ startTime: '', endTime: '', activity: '' }];
    return rows.map((entry, index) => `
      <div class="itinerary-activity-row" data-start-time="${esc(entry.startTime || entry.time || '')}" data-end-time="${esc(entry.endTime || '')}">
        <label>Kegiatan<input data-activity-text value="${esc(entry.activity || '')}" maxlength="300" placeholder="Contoh: Sarapan di hotel" aria-label="Keterangan kegiatan ${index + 1}"></label>
        <button type="button" class="text-button itinerary-activity-remove" aria-label="Hapus kegiatan ${index + 1}">Hapus</button>
      </div>`).join('');
  }

  function renderItineraryDays(days = []) {
    const container = $('#itineraryDays');
    container.innerHTML = (days.length ? days : [{ day: 'Hari 1', activities: [] }]).map((entry, index) => {
      const day = normalizeItineraryDay(entry, index);
      return `<article class="itinerary-day-card"><div class="itinerary-day-top"><strong>Hari perjalanan ${index + 1}</strong><button type="button" class="text-button itinerary-day-remove" aria-label="Hapus hari ${index + 1}">Hapus hari</button></div><label>Nama hari<input data-itinerary-day value="${esc(day.day)}" maxlength="40" placeholder="Hari ${index + 1}"></label><div class="itinerary-activity-heading"><span>Rundown kegiatan</span><button type="button" class="outline-button itinerary-activity-add">+ Tambah kegiatan</button></div><div class="itinerary-activity-list">${renderItineraryActivities(day.activities)}</div></article>`;
    }).join('');
  }

  function readItineraryDays() {
    return [...$('#itineraryDays').querySelectorAll('.itinerary-day-card')].map((card, index) => ({
      day: card.querySelector('[data-itinerary-day]').value.trim() || `Hari ${index + 1}`,
      activities: [...card.querySelectorAll('.itinerary-activity-row')].map(row => ({
        startTime: row.dataset.startTime || '',
        endTime: row.dataset.endTime || '',
        activity: row.querySelector('[data-activity-text]').value.trim()
      }))
    }));
  }

  function renderPackageItems(containerId, attribute, items = []) {
    const container = $(`#${containerId}`);
    container.innerHTML = (items.length ? items : ['']).map((item, index) => `
      <div class="package-item-row"><input ${attribute} aria-label="Item ${index + 1}" value="${esc(item)}" maxlength="300" placeholder="Tulis fasilitas"><button type="button" class="text-button package-item-remove" aria-label="Hapus item ${index + 1}">Hapus</button></div>`).join('');
  }

  function readPackageItems(containerId, attribute) {
    return [...$(`#${containerId}`).querySelectorAll(`[${attribute}]`)].map(input => input.value.trim()).filter(Boolean);
  }

  function showDashboard(user) {
    adminEmail = user?.email || '';
    $('#loginPanel').classList.add('hidden');
    $('#dashboardPanel').classList.remove('hidden');
    $('#adminWelcome').textContent = adminEmail ? `Masuk sebagai ${adminEmail}. Perubahan katalog langsung tersimpan.` : 'Masuk sebagai admin.';
    loadPackages();
    loadReviews();
  }

  async function loadPackages() {
    $('#adminList').innerHTML = '<p class="admin-empty">Memuat paket…</p>';
    try {
      if (backend?.ready) packages = await backend.loadPackages(true);
      else packages = JSON.parse(localStorage.getItem('nj-packages') || 'null') || [];
      renderList();
      showMessage(`${packages.length} paket berhasil dimuat.`, 'success');
    } catch (error) {
      renderList();
      showMessage(error.message || 'Paket belum dapat dimuat. Coba muat ulang.', 'error');
    }
  }

  async function loadReviews() {
    const list = $('#reviewAdminList');
    if (!backend?.ready) { list.innerHTML = '<p class="admin-empty">Hubungkan Supabase untuk mengelola ulasan bersama.</p>'; return; }
    list.innerHTML = '<p class="admin-empty">Memuat ulasan...</p>';
    try { reviews = await backend.loadReviews(true); renderReviews(); }
    catch (error) { list.innerHTML = '<p class="error">' + esc(error.message || 'Gagal memuat ulasan.') + '</p>'; }
  }

  function renderReviews() {
    $('#reviewAdminList').innerHTML = reviews.map(item => '<article class="admin-list-item review-admin-item"><div class="admin-list-copy"><strong>' + esc(item.author) + ' &middot; ' + '&#9733;'.repeat(item.rating) + '</strong><small>' + esc(item.package_name || 'Tanpa nama paket') + ' &middot; ' + (item.visible ? 'Tampil' : 'Menunggu persetujuan') + '<br>' + esc(item.quote) + '</small></div><div class="admin-actions"><button type="button" data-review-toggle="' + esc(item.id) + '">' + (item.visible ? 'Sembunyikan' : 'Setujui & tampilkan') + '</button><button type="button" class="delete" data-review-delete="' + esc(item.id) + '">Hapus</button></div></article>').join('') || '<p class="admin-empty">Belum ada ulasan pelanggan.</p>';
  }

  $('#reviewAdminList').addEventListener('click', async event => {
    const button = event.target.closest('[data-review-toggle],[data-review-delete]'); if (!button) return;
    const item = reviews.find(review => review.id === (button.dataset.reviewToggle || button.dataset.reviewDelete)); if (!item) return;
    button.disabled = true;
    try { if (button.dataset.reviewToggle) await backend.setReviewVisible(item.id, !item.visible); else if (confirm('Hapus ulasan ini?')) await backend.removeReview(item.id); else return; await loadReviews(); }
    catch (error) { showMessage(error.message || 'Perubahan ulasan gagal.', 'error'); }
    finally { button.disabled = false; }
  });
  $('#reloadReviews').addEventListener('click', loadReviews);

  function resetForm() {
    $('#packageForm').reset();
    $('#editId').value = '';
    $('#formHeading').textContent = 'Tambah paket';
    $('#cancelEdit').classList.add('hidden');
    $('#packageMessage').textContent = '';
    $('#packageSaveMessage').textContent = '';
    renderItineraryDays();
    renderPackageItems('excludedItems', 'data-excluded-item');
  }

  function editPackage(item) {
    $('#editId').value = item.id;
    $('#pName').value = item.name || '';
    $('#pDestination').value = item.destination || '';
    $('#pCategory').value = item.category || 'Domestik';
    $('#pPrice').value = item.price || '';
    $('#pVideoUrl').value = item.videoUrl || '';
    $('#pDuration').value = item.duration || '';
    $('#pDescription').value = item.description || '';
    renderItineraryDays(item.itinerary || []);
    renderPackageItems('excludedItems', 'data-excluded-item', item.excluded || []);
    $('#formHeading').textContent = 'Edit paket';
    $('#cancelEdit').classList.remove('hidden');
    $('#packageMessage').textContent = '';
    $('#packageSaveMessage').textContent = '';
    $('#pName').focus();
    document.querySelector('.package-editor').scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  $('#addItineraryDay').addEventListener('click', () => {
    const days = readItineraryDays();
    days.push({ day: `Hari ${days.length + 1}`, activities: [] });
    renderItineraryDays(days);
    $('#itineraryDays .itinerary-day-card:last-child [data-activity-text]').focus();
  });

  $('#itineraryNoteFile').addEventListener('change', async event => {
    const file = event.currentTarget.files[0];
    if (!file) return;
    if (file.size > 12000) {
      $('#itineraryAiMessage').textContent = 'Ukuran file maksimal 12 KB. Tempel sebagian catatan jika lebih panjang.';
      event.currentTarget.value = '';
      return;
    }
    try {
      $('#itineraryNoteText').value = await file.text();
      $('#itineraryAiMessage').textContent = `Catatan “${file.name}” siap dikonversi.`;
    } catch {
      $('#itineraryAiMessage').textContent = 'File tidak dapat dibaca. Gunakan file teks .txt atau .md.';
    }
  });

  $('#convertItineraryNote').addEventListener('click', async event => {
    const button = event.currentTarget;
    const note = $('#itineraryNoteText').value.trim();
    if (!note) {
      $('#itineraryAiMessage').textContent = 'Pilih file catatan atau tempel teks itinerary terlebih dahulu.';
      $('#itineraryNoteText').focus();
      return;
    }
    const hasCurrentActivities = [...$('#itineraryDays').querySelectorAll('[data-activity-text]')].some(input => input.value.trim());
    if (hasCurrentActivities && !confirm('Ganti rundown yang sedang ada di editor dengan hasil konversi AI?')) return;

    button.disabled = true;
    $('#itineraryAiMessage').textContent = 'AI sedang menyusun urutan hari dan kegiatan…';
    try {
      if (!backend?.ready) throw new Error('Hubungkan Supabase untuk memakai konversi AI.');
      const result = await backend.parseItinerary({ text: note });
      if (!Array.isArray(result.days) || !result.days.length) throw new Error('AI tidak menemukan susunan hari. Tambahkan detail itinerary lalu coba lagi.');
      renderItineraryDays(result.days);
      $('#itineraryAiMessage').textContent = 'Rundown terisi. Periksa dan sesuaikan urutan serta keterangannya sebelum menyimpan paket.';
      $('#itineraryDays').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } catch (error) {
      $('#itineraryAiMessage').textContent = error.message || 'Catatan gagal dikonversi. Coba lagi.';
    } finally {
      button.disabled = false;
    }
  });

  $('#itineraryDays').addEventListener('click', event => {
    const addActivity = event.target.closest('.itinerary-activity-add');
    if (addActivity) {
      const card = addActivity.closest('.itinerary-day-card');
      const days = readItineraryDays();
      const dayIndex = [...$('#itineraryDays').querySelectorAll('.itinerary-day-card')].indexOf(card);
      days[dayIndex].activities.push({ startTime: '', endTime: '', activity: '' });
      renderItineraryDays(days);
      $(`#itineraryDays .itinerary-day-card:nth-child(${dayIndex + 1}) .itinerary-activity-row:last-child [data-activity-text]`).focus();
      return;
    }
    const removeActivity = event.target.closest('.itinerary-activity-remove');
    if (removeActivity) {
      const card = removeActivity.closest('.itinerary-day-card');
      const days = readItineraryDays();
      const dayIndex = [...$('#itineraryDays').querySelectorAll('.itinerary-day-card')].indexOf(card);
      const activityIndex = [...card.querySelectorAll('.itinerary-activity-row')].indexOf(removeActivity.closest('.itinerary-activity-row'));
      days[dayIndex].activities.splice(activityIndex, 1);
      renderItineraryDays(days);
      return;
    }
    const button = event.target.closest('.itinerary-day-remove');
    if (!button) return;
    const cards = [...$('#itineraryDays').querySelectorAll('.itinerary-day-card')];
    const days = readItineraryDays().filter((_, index) => cards[index] !== button.closest('.itinerary-day-card'));
    renderItineraryDays(days);
  });

  function addPackageItem(containerId, attribute) {
    const items = [...$(`#${containerId}`).querySelectorAll(`[${attribute}]`)].map(input => input.value);
    items.push('');
    renderPackageItems(containerId, attribute, items);
    $(`#${containerId} .package-item-row:last-child input`).focus();
  }

  $('#addExcludedItem').addEventListener('click', () => addPackageItem('excludedItems', 'data-excluded-item'));
  document.querySelector('.package-editor').addEventListener('click', event => {
    const button = event.target.closest('.package-item-remove');
    if (!button) return;
    const row = button.closest('.package-item-row');
    const container = row.parentElement;
    const items = [...container.querySelectorAll('.package-item-row')].filter(item => item !== row)
      .map(item => item.querySelector('input').value);
    renderPackageItems(container.id, 'data-excluded-item', items);
  });

  $('#loginForm').addEventListener('submit', async event => {
    event.preventDefault();
    if (captchaSiteKey && !captchaTokens.login) {
      $('#loginError').textContent = 'Selesaikan verifikasi keamanan terlebih dahulu.';
      return;
    }
    const email = $('#loginEmail').value.trim();
    const password = $('#loginPassword').value;
    const button = $('#loginSubmit');
    const captchaToken = captchaTokens.login;
    captchaPending.login = true;
    button.disabled = true;
    $('#loginError').textContent = '';
    try {
      let user;
      if (backend?.ready) user = await backend.signIn(email, password, captchaToken);
      else throw new Error(configured ? 'Supabase belum termuat. Periksa koneksi lalu muat ulang halaman.' : 'Panel admin belum dikonfigurasi. Hubungkan Supabase untuk mengaktifkan login admin.');
      showDashboard(user);
    } catch (error) {
      $('#loginError').textContent = error.message || 'Tidak dapat masuk. Periksa email dan kata sandi.';
    } finally {
      captchaPending.login = false;
      resetCaptcha('login');
      if (!captchaSiteKey) button.disabled = false;
    }
  });

  $('#packageForm').addEventListener('submit', async event => {
    event.preventDefault();
    const form = $('#packageForm');
    const button = $('#savePackageButton');
    const invalidField = form.querySelector(':invalid');
    if (invalidField) {
      showPackageSaveMessage(`Periksa kolom yang belum valid: ${invalidField.validationMessage}` , 'error');
      invalidField.focus();
      invalidField.reportValidity();
      return;
    }
    const existingId = $('#editId').value;
    const oldItem = packages.find(item => item.id === existingId);
    const file = $('#pImage').files[0];
    const videoFile = $('#pVideoFile').files[0];
    const item = {
      id: existingId || crypto.randomUUID(),
      name: $('#pName').value.trim(),
      destination: $('#pDestination').value.trim(),
      category: $('#pCategory').value,
      price: Number($('#pPrice').value) || null,
      videoUrl: videoFile ? '' : $('#pVideoUrl').value.trim(),
      duration: $('#pDuration').value.trim() || 'Belum dikonfirmasi',
      description: $('#pDescription').value.trim(),
      itinerary: readItineraryDays().map(day => ({ ...day, activities: day.activities.filter(entry => entry.activity) })).filter(day => day.activities.length),
      included: [],
      excluded: readPackageItems('excludedItems', 'data-excluded-item'),
      image: oldItem?.image || './assets/batam-bintan.jpg',
      imagePath: oldItem?.imagePath || null,
      imageAlt: oldItem?.imageAlt || '',
      visible: oldItem?.visible !== false
    };
    const videoHasMp4Type = videoFile && /\.mp4$/i.test(videoFile.name);
    if (videoFile && (!videoHasMp4Type || videoFile.size > 30 * 1024 * 1024)) {
      showPackageSaveMessage('Video harus berformat MP4 dan maksimal 30 MB.', 'error');
      return;
    }
    if (item.videoUrl) {
      let video;
      try { video = new URL(item.videoUrl); } catch { video = null; }
      const supabaseOrigin = window.NJ_SUPABASE_CONFIG?.url ? new URL(window.NJ_SUPABASE_CONFIG.url).origin : '';
      const allowedHosts = ['cdn.coverr.co', 'videos.pexels.com', 'cdn.pixabay.com'];
      if (!video || video.protocol !== 'https:' || !video.pathname.toLowerCase().endsWith('.mp4') || (!allowedHosts.includes(video.hostname) && video.origin !== location.origin && video.origin !== supabaseOrigin)) {
        showPackageSaveMessage('Masukkan URL file MP4 langsung dari Coverr, Pexels, Pixabay, atau situs ini.', 'error');
        return;
      }
    }
    if (file && file.size > 5 * 1024 * 1024) {
      $('#packageMessage').textContent = 'Ukuran foto maksimal 5 MB.';
      return;
    }
    button.disabled = true;
    $('#packageMessage').textContent = 'Menyimpan perubahan…';
    try {
      if (backend?.ready) {
        const savedItem = await backend.savePackage(item, file, oldItem, videoFile);
        if (savedItem) item.id = savedItem.id;
        packages = oldItem ? packages.map(existing => existing.id === oldItem.id ? (savedItem || item) : existing) : [savedItem || item, ...packages];
      } else {
        if (file) {
          if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) throw new Error('Foto harus JPG, PNG, atau WebP.');
          item.image = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }
        packages = oldItem ? packages.map(existing => existing.id === oldItem.id ? item : existing) : [item, ...packages];
        localStorage.setItem('nj-packages', JSON.stringify(packages));
      }
      renderList();
      resetForm();
      notifyCatalogChanged();
      showMessage(oldItem ? 'Paket berhasil diperbarui dan katalog disegarkan.' : 'Paket berhasil ditambahkan dan katalog disegarkan.', 'success');
    } catch (error) {
      showPackageSaveMessage(error.message || 'Paket gagal disimpan. Periksa koneksi lalu coba lagi.', 'error');
      $('#packageSaveMessage').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    } finally {
      button.disabled = false;
      button.textContent = originalButtonText;
    }
  });

  $('#adminList').addEventListener('click', async event => {
    const button = event.target.closest('button[data-edit],button[data-toggle],button[data-delete]');
    if (!button) return;
    const id = button.dataset.edit || button.dataset.toggle || button.dataset.delete;
    const item = packages.find(entry => entry.id === id);
    if (!item) return;
    if (button.dataset.edit) { editPackage(item); return; }
    if (button.dataset.delete && !confirm(`Hapus paket “${item.name}”? Tindakan ini tidak dapat dibatalkan.`)) return;
    button.disabled = true;
    try {
      if (button.dataset.delete) {
        if (backend?.ready) await backend.removePackage(item);
        packages = packages.filter(entry => entry.id !== id);
        if (!backend?.ready) localStorage.setItem('nj-packages', JSON.stringify(packages));
        renderList();
        notifyCatalogChanged();
        showMessage(`Paket “${item.name}” sudah dihapus dari katalog.`, 'success');
      } else if (button.dataset.toggle) {
        const visible = item.visible === false;
        if (backend?.ready) await backend.setVisible(item, visible);
        item.visible = visible;
        if (!backend?.ready) localStorage.setItem('nj-packages', JSON.stringify(packages));
        renderList();
        notifyCatalogChanged();
        showMessage(visible ? 'Paket sekarang tampil di katalog.' : 'Paket disembunyikan dari katalog.', 'success');
      }
    } catch (error) {
      showMessage(error.message || 'Perubahan gagal disimpan. Coba lagi.', 'error');
    } finally {
      button.disabled = false;
    }
  });

  $('#generateDescription').addEventListener('click', async event => {
    const button = event.currentTarget;
    const name = $('#pName').value.trim();
    const destination = $('#pDestination').value.trim();
    if (!name || !destination) {
      $('#packageMessage').textContent = 'Isi nama paket dan destinasi terlebih dahulu.';
      return;
    }
    button.disabled = true;
    $('#packageMessage').textContent = 'AI sedang menyusun draf…';
    try {
      if (!backend?.ready) throw new Error('Hubungkan Supabase untuk memakai AI.');
      $('#pDescription').value = await backend.generateDescription({
        name, destination, category: $('#pCategory').value,
        duration: $('#pDuration').value.trim(), itinerary: readItineraryDays().map(day => ({ ...day, activities: day.activities.filter(entry => entry.activity) })).filter(day => day.activities.length)
      });
      $('#packageMessage').textContent = 'Draf selesai. Periksa dan sesuaikan sebelum menyimpan.';
    } catch (error) {
      $('#packageMessage').textContent = error.message || 'AI gagal membuat deskripsi.';
    } finally {
      button.disabled = false;
    }
  });

  $('#cancelEdit').addEventListener('click', resetForm);
  $('#reloadPackages').addEventListener('click', loadPackages);
  $('#logout').addEventListener('click', async () => {
    if (backend?.ready) {
      try { await backend.signOut(); } catch (error) { showMessage(error.message || 'Tidak dapat keluar.', 'error'); return; }
    }
    packages = [];
    $('#dashboardPanel').classList.add('hidden');
    $('#loginPanel').classList.remove('hidden');
    $('#loginPassword').value = '';
    $('#loginError').textContent = '';
    showMessage('Kamu sudah keluar dari dashboard.', 'success');
  });

  $('#changePass').addEventListener('click', async () => {
    const message = $('#passMessage');
    const oldPassword = $('#oldPass').value;
    const newPassword = $('#newPass').value;
    const confirmation = $('#confirmPass').value;
    if (newPassword.length < 8) { message.textContent = 'Kata sandi baru minimal 8 karakter.'; return; }
    if (newPassword !== confirmation) { message.textContent = 'Konfirmasi kata sandi belum cocok.'; return; }
    if (captchaSiteKey && !captchaTokens.password) { message.textContent = 'Selesaikan verifikasi keamanan terlebih dahulu.'; return; }
    const captchaToken = captchaTokens.password;
    captchaPending.password = true;
    syncCaptchaButton('password');
    try {
      if (backend?.ready) await backend.changePassword(adminEmail, oldPassword, newPassword, captchaToken);
      else throw new Error('Hubungkan Supabase untuk mengubah kata sandi admin.');
      message.textContent = 'Kata sandi berhasil diperbarui.';
      $('#oldPass').value = $('#newPass').value = $('#confirmPass').value = '';
    } catch (error) {
      message.textContent = error.message || 'Kata sandi gagal diperbarui.';
    } finally {
      captchaPending.password = false;
      resetCaptcha('password');
    }
  });

  async function restoreSession() {
    if (!backend?.ready) {
      $('#loginHelp').textContent = configured
        ? 'Supabase belum termuat. Periksa koneksi lalu muat ulang halaman.'
        : 'Panel admin belum dikonfigurasi. Hubungkan Supabase untuk mengaktifkan akses admin.';
      return;
    }
    try {
      const user = await backend.currentAdmin();
      if (user) showDashboard(user);
    } catch (error) {
      $('#loginError').textContent = error.message || 'Sesi admin tidak dapat diperiksa. Silakan masuk kembali.';
    }
  }

  renderItineraryDays();
  renderPackageItems('excludedItems', 'data-excluded-item');
  restoreSession();
})();
