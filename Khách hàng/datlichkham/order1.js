// ====== UI interactions: expand/collapse doctor details ======
document.querySelectorAll('.arrow-btn').forEach(btn => {
  btn.addEventListener('click', e => {
    e.stopPropagation();
    const card = btn.closest('.doctor-card');
    const details = card.querySelector('.details');

    document.querySelectorAll('.doctor-card').forEach(c => {
      if (c !== card) {
        const d = c.querySelector('.details');
        const a = c.querySelector('.arrow-btn');
        if (d) { d.style.maxHeight = null; d.setAttribute('aria-hidden', 'true'); }
        if (a) { a.classList.remove('open'); a.setAttribute('aria-expanded', 'false'); }
      }
    });

    const isOpen = btn.classList.contains('open');
    if (isOpen) {
      btn.classList.remove('open');
      btn.setAttribute('aria-expanded', 'false');
      details.style.maxHeight = null;
      details.setAttribute('aria-hidden', 'true');
    } else {
      btn.classList.add('open');
      btn.setAttribute('aria-expanded', 'true');
      details.style.maxHeight = details.scrollHeight + "px";
      details.setAttribute('aria-hidden', 'false');
      card.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });
});

// ====== Day selection per doctor ======
document.querySelectorAll('.days').forEach(daysWrap => {
  daysWrap.addEventListener('click', e => {
    const day = e.target.closest('.day-card');
    if (!day) return;
    daysWrap.querySelectorAll('.day-card').forEach(d => d.classList.remove('selected'));
    day.classList.add('selected');
  });
});

// ====== Dropdown Khoa logic ======
const khoaInput = document.getElementById("khoaInput");
const dropdown = document.getElementById("dropdownKhoa");

async function loadKhoa() {
  try {
    const res = await fetch("http://localhost:3000/api/khoa");
    const data = await res.json();
    dropdown.innerHTML = "";
    data.forEach(khoa => {
      const item = document.createElement("div");
      item.className = "dropdown-item";
      item.tabIndex = 0;
      item.textContent = khoa.tenKhoa;
      item.dataset.id = khoa.idKhoa;
      item.addEventListener("click", () => {
        khoaInput.value = khoa.tenKhoa;
        khoaInput.dataset.id = khoa.idKhoa;
        dropdown.style.display = "none";
        khoaInput.setAttribute('aria-expanded', 'false');
      });
      dropdown.appendChild(item);
    });
  } catch (err) {
    console.error("❌ Lỗi tải danh sách khoa:", err);
  }
}
loadKhoa();

khoaInput.addEventListener('click', e => {
  e.stopPropagation();
  const isOpen = dropdown.style.display === 'block';
  dropdown.style.display = isOpen ? 'none' : 'block';
  khoaInput.setAttribute('aria-expanded', String(!isOpen));
});

document.addEventListener('click', e => {
  if (!e.target.closest('.input-box')) {
    dropdown.style.display = 'none';
    khoaInput.setAttribute('aria-expanded', 'false');
  }
});

// ====== Time button logic + popup ======
document.querySelectorAll('.times').forEach(timesWrap => {
  timesWrap.addEventListener('click', e => {
    const t = e.target.closest('.time-btn');
    if (!t) return;

    timesWrap.querySelectorAll('.time-btn').forEach(x => x.classList.remove('time-selected'));
    t.classList.add('time-selected');

    const card = t.closest('.doctor-card');
    const selectedDay = card.querySelector('.day-card.selected');
    const dayText = selectedDay ? selectedDay.getAttribute('data-date') : "";
    const timeText = t.textContent.trim();

    const hoTen = document.getElementById('fullname').value.trim();
    const lyDo = document.getElementById('reason').value.trim();
    const khoaTen = khoaInput.value.trim();

    if (!hoTen || !lyDo || !khoaTen || !dayText || !timeText) {
      alert("⚠️ Vui lòng nhập đầy đủ họ tên, lý do, khoa, ngày và giờ!");
      return;
    }

    // Populate popup
    const summaryEl = document.getElementById('confirmSummary');
    summaryEl.innerHTML = `
      <strong>Người bệnh:</strong> ${escapeHtml(hoTen)}<br>
      <strong>Khoa:</strong> ${escapeHtml(khoaTen)}<br>
      <strong>Ngày:</strong> ${escapeHtml(dayText)}<br>
      <strong>Giờ:</strong> ${escapeHtml(timeText)}<br>
      <strong>Lý do:</strong> ${escapeHtml(lyDo)}
    `;
    openPopup();
  });
});

function escapeHtml(str) {
  return str.replace(/[&<>"']/g, m => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[m]));
}

// ====== Popup logic ======
const popup = document.getElementById('confirmPopup');
const yesBtn = document.getElementById('confirmYes');
const noBtn = document.getElementById('confirmNo');

function openPopup() {
  popup.style.display = 'flex';
  popup.setAttribute('aria-hidden', 'false');
  yesBtn.focus();
  document.body.style.overflow = 'hidden';
}
function closePopup() {
  popup.style.display = 'none';
  popup.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}
noBtn.addEventListener('click', closePopup);
popup.querySelector('.popup-content').addEventListener('click', e => e.stopPropagation());
document.addEventListener('keydown', e => { if(e.key === 'Escape') closePopup(); });

// ====== Hàm format ngày cho MySQL ======
function formatDateForSQL(dateStr) {
  if (!dateStr) return '';
  const [day, month] = dateStr.split('/');
  const year = new Date().getFullYear();
  return `${year}-${month.padStart(2,'0')}-${day.padStart(2,'0')}`;
}

// ====== Confirm booking ======
yesBtn.addEventListener('click', async () => {
  const hoTen = document.getElementById('fullname').value.trim();
  const lyDo = document.getElementById('reason').value.trim();
  const idKhoa = khoaInput.dataset.id;
  const khoaTen = khoaInput.value.trim();

  const selectedTimeBtn = document.querySelector('.time-btn.time-selected');
  const selectedDayCard = document.querySelector('.day-card.selected');

  if (!hoTen || !lyDo || !idKhoa || !selectedTimeBtn || !selectedDayCard) {
    alert("⚠️ Vui lòng nhập đủ thông tin!");
    return;
  }

  const gioKham = selectedTimeBtn.textContent.trim();
  const ngayKhamRaw = selectedDayCard.getAttribute('data-date');
  const ngayKham = formatDateForSQL(ngayKhamRaw); // <- đã chỉnh sửa
  const idKH = null; // placeholder
  const idBacSi = selectedTimeBtn.closest('.doctor-card')?.dataset.id || 1;

  try {
    const res = await fetch('http://localhost:3000/api/dat-lich', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hoTen, lyDo, idKH, idBacSi, idKhoa, ngayKham, gioKham })
    });
    const data = await res.json();
    alert(data.message || "✅ Đặt lịch thành công!");
  } catch (err) {
    console.error("❌ Lỗi khi đặt lịch khám:", err);
    alert("🚫 Lỗi kết nối server!");
  } finally {
    closePopup();
    document.getElementById('fullname').value = '';
    document.getElementById('reason').value = '';
    khoaInput.value = '';
    delete khoaInput.dataset.id;
    document.querySelectorAll('.time-btn.time-selected').forEach(x => x.classList.remove('time-selected'));
    document.querySelectorAll('.day-card.selected').forEach(d => d.classList.remove('selected'));
  }
});
