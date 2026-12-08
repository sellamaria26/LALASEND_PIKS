// 1. DATA 
const STORAGE_USER = "lalaSendUser";
const STORAGE_ORDERS = "lalaSendOrders";
const STATUS_LIST = [
  "Pesanan dikonfirmasi",
  "Menunggu penjemputan",
  "Dalam perjalanan",
  "Pesanan selesai",
];

const vehicles = [
  {
    name: "Motor",
    price: 4000,
    distance: "4 km",
    weight: "20 kg",
    size: "40 x 40 x 50 cm",
    img: "motor.png",
    fit: "Dokumen, makanan, minuman, pakaian, dan paket kecil.",
  },
  {
    name: "Mobil",
    price: 8000,
    distance: "3 km",
    weight: "100 kg",
    size: "150 x 80 x 80 cm",
    img: "mobil.png",
    fit: "Barang elektronik, perlengkapan rumah tangga, dan barang berukuran sedang.",
  },
  {
    name: "Van",
    price: 15000,
    distance: "5 km",
    weight: "600 kg",
    size: "210 x 150 x 120 cm",
    img: "van.png",
    fit: "Barang besar, peralatan usaha, dan beberapa barang sekaligus.",
  },
  {
    name: "Pickup",
    price: 20000,
    distance: "5 km",
    weight: "800 kg",
    size: "200 x 160 x 120 cm",
    img: "pickup.png",
    fit: "Alat elektronik, muatan berat, bahan bangunan, dan perlengkapan konstruksi atau event.",
  },
];

const services = [
  { name: "Instant", price: 3000, badge: "+Rp3.000" },
  { name: "Same Day", price: 0, badge: "Gratis" },
];

function getUser() {
  const data = sessionStorage.getItem(STORAGE_USER);
  if (!data) {
    return null;
  }
  try {
    return JSON.parse(data);
  } catch (error) {
    return null;
  }
}

function saveUser(user) {
  sessionStorage.setItem(STORAGE_USER, JSON.stringify(user));
}

function getOrders() {
  const data = sessionStorage.getItem(STORAGE_ORDERS);
  if (!data) {
    return [];
  }
  try {
    const parsed = JSON.parse(data);
    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    return [];
  }
}

function saveOrders(orders) {
  sessionStorage.setItem(STORAGE_ORDERS, JSON.stringify(orders));
}

function formatRupiah(angka) {
  return "Rp" + Number(angka || 0).toLocaleString("id-ID");
}

function escapeHtml(text) {
  return String(text || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

function getSelectedValue(name) {
  const selected = document.querySelector('input[name="' + name + '"]:checked');
  if (selected) {
    return selected.value;
  }
  return "";
}

// 2. CEK HALAMAN TERPROTEKSI
if (document.body.getAttribute("data-protected") === "true" && !getUser()) {
  const currentPage = window.location.pathname.split("/").pop();
  window.location.href = "login.html?next=" + encodeURIComponent(currentPage);
}

// 3. NAVBAR
function initNavbar() {
  const menuButton = document.getElementById("menuButton");
  const mobileMenu = document.getElementById("mobileMenu");
  const authLink = document.getElementById("authLink");
  const mobileAuthLink = document.getElementById("mobileAuthLink");
  const dropdown = document.querySelector("#desktopMenu details");

  if (menuButton && mobileMenu) {
    menuButton.addEventListener("click", function () {
      const isHidden = mobileMenu.classList.contains("hidden");
      if (isHidden) {
        mobileMenu.classList.remove("hidden");
        menuButton.setAttribute("aria-expanded", "true");
      } else {
        mobileMenu.classList.add("hidden");
        menuButton.setAttribute("aria-expanded", "false");
      }
    });

    const mobileLinks = mobileMenu.querySelectorAll("a");
    for (let i = 0; i < mobileLinks.length; i++) {
      mobileLinks[i].addEventListener("click", function () {
        mobileMenu.classList.add("hidden");
        menuButton.setAttribute("aria-expanded", "false");
      });
    }
  }

  document.addEventListener("click", function (event) {
    if (dropdown && !dropdown.contains(event.target)) {
      dropdown.open = false;
    }
  });

  const user = getUser();
  const authElements = [authLink, mobileAuthLink];

  for (let i = 0; i < authElements.length; i++) {
    const link = authElements[i];
    if (!link) continue;

    if (user) {
      link.textContent = "Keluar";
      link.href = "#logout";
      link.addEventListener("click", function (event) {
        event.preventDefault();
        sessionStorage.removeItem(STORAGE_USER);
        window.location.href = "index.html";
      });
    } else {
      link.textContent = "Masuk";
      link.href = "login.html";
    }
  }
}

// 4. PILIHAN KENDARAAN DI BERANDA
function initVehicles() {
  const tabs = document.getElementById("vehicleTabs");
  const detail = document.getElementById("vehicleDetail");
  if (!tabs || !detail) return;

  let tabsHtml = "";
  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    tabsHtml += `
      <button type="button" data-vehicle="${v.name}" aria-expanded="false"
        class="flex flex-col items-center gap-2 rounded-xl border-b-4 border-transparent bg-[#E9ECEF] px-3 py-4 font-head text-base font-extrabold text-[#20252B] hover:bg-[#E2E6EA] md:text-xl">
        <img src="${v.img}" alt="${v.name}" class="h-20 w-full max-w-[160px] object-contain md:h-24 md:max-w-[200px]">
        <span>${v.name}</span>
        <span class="vehicle-arrow text-2xl leading-none text-orange transition-transform">⌄</span>
      </button>
    `;
  }
  tabs.innerHTML = tabsHtml;

  const buttons = tabs.querySelectorAll("button");
  for (let i = 0; i < buttons.length; i++) {
    buttons[i].addEventListener("click", function () {
      const clickedButton = this;
      const wasOpen = clickedButton.getAttribute("aria-expanded") === "true";

      // Reset semua tombol dulu
      for (let j = 0; j < buttons.length; j++) {
        buttons[j].setAttribute("aria-expanded", "false");
        buttons[j].classList.remove("border-orange", "bg-white");
        buttons[j].classList.add("border-transparent", "bg-[#E9ECEF]");
        const arrow = buttons[j].querySelector(".vehicle-arrow");
        if (arrow) arrow.classList.remove("rotate-180");
      }

      if (wasOpen) {
        detail.classList.add("hidden");
        return;
      }

      // Cari data kendaraan yang diklik
      let selectedVehicle = null;
      for (let k = 0; k < vehicles.length; k++) {
        if (vehicles[k].name === clickedButton.getAttribute("data-vehicle")) {
          selectedVehicle = vehicles[k];
          break;
        }
      }
      if (!selectedVehicle) return;

      clickedButton.setAttribute("aria-expanded", "true");
      clickedButton.classList.remove("border-transparent", "bg-[#E9ECEF]");
      clickedButton.classList.add("border-orange", "bg-white");
      const activeArrow = clickedButton.querySelector(".vehicle-arrow");
      if (activeArrow) activeArrow.classList.add("rotate-180");

      const rows = [
        ["Biaya Pengiriman", formatRupiah(selectedVehicle.price)],
        ["Berat Maksimal", selectedVehicle.weight],
        ["Batas Ukuran (P x L x T)", selectedVehicle.size],
        ["Wilayah", "Bandung"],
        ["Cocok untuk mengirimkan", selectedVehicle.fit],
      ];

      let detailHtml = `<h3 class="mb-3 font-head text-xl font-extrabold text-[#333B45] md:mb-4 md:text-2xl">${selectedVehicle.name}</h3>`;
      for (let r = 0; r < rows.length; r++) {
        detailHtml += `
          <div class="grid gap-1 border-b border-[#CCD1D6] py-3 text-sm leading-relaxed text-[#20252B] last:border-0 md:grid-cols-3 md:gap-4 md:py-4">
            <span class="font-medium">${rows[r][0]}</span>
            <strong class="font-semibold text-[#303942] md:col-span-2">${rows[r][1]}</strong>
          </div>
        `;
      }

      detail.innerHTML = detailHtml;
      detail.classList.remove("hidden");
      detail.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }
}

// 5. LOGIN / DAFTAR (SIMULASI)
function initLogin() {
  const loginForm = document.getElementById("loginForm");
  const switchAuth = document.getElementById("switchAuth");
  const nameField = document.getElementById("nameField");
  const loginName = document.getElementById("loginName");
  const loginEmail = document.getElementById("loginEmail");
  const loginPassword = document.getElementById("loginPassword");
  const loginTitle = document.getElementById("loginTitle");
  const loginDescription = document.getElementById("loginDescription");
  const loginSubmit = document.getElementById("loginSubmit");
  const switchText = document.getElementById("switchText");
  const loginMessage = document.getElementById("loginMessage");

  if (!loginForm || !switchAuth) return;

  let registerMode = false;

  switchAuth.addEventListener("click", function () {
    registerMode = !registerMode;

    if (registerMode) {
      nameField.classList.remove("hidden");
      loginName.required = true;
      loginTitle.textContent = "Buat Akun";
      loginDescription.textContent = "Isi data singkat untuk membuat akun demonstrasi.";
      loginSubmit.textContent = "Daftar";
      switchText.textContent = "Sudah punya akun?";
      switchAuth.textContent = "Masuk";
    } else {
      nameField.classList.add("hidden");
      loginName.required = false;
      loginTitle.textContent = "Masuk ke Akun";
      loginDescription.textContent = "Masuk untuk membuat dan melihat pesanan pengirimanmu.";
      loginSubmit.textContent = "Masuk";
      switchText.textContent = "Belum punya akun?";
      switchAuth.textContent = "Daftar";
    }
    loginMessage.textContent = "";
  });

  loginForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const email = loginEmail.value.trim();
    const password = loginPassword.value;
    const name = loginName.value.trim();

    if (!email || !password || (registerMode && !name)) {
      loginMessage.textContent = "Lengkapi semua data terlebih dahulu.";
      return;
    }

    const displayName = registerMode ? name : email.split("@")[0] || "Pengguna";
    saveUser({ name: displayName, email: email });

    const params = new URLSearchParams(window.location.search);
    const next = params.get("next");
    if (next === "pengiriman.html" || next === "pesanan.html") {
      window.location.href = next;
    } else {
      window.location.href = "index.html";
    }
  });
}

// 6. KOMPONEN TAMPILAN PESANAN
function createDetailItem(label, value) {
  return `
    <div class="min-w-0 border-b border-slate-100 py-3">
      <small class="mb-1 block text-xs text-muted">${label}</small>
      <strong class="block break-words text-sm text-navy">${escapeHtml(value)}</strong>
    </div>
  `;
}

function createOrderItemsHtml(order) {
  const fields = [
    ["Alamat penjemputan", order.pickup],
    ["Alamat tujuan", order.destination],
    ["Jenis barang", order.package],
    ["Nama pengirim", order.sender],
    ["Nomor pengirim", order.senderPhone],
    ["Nama penerima", order.receiver],
    ["Nomor penerima", order.receiverPhone],
    ["Kendaraan", order.vehicle],
    ["Layanan", order.service],
    ["Pembayaran", order.payment],
  ];

  let html = "";
  for (let i = 0; i < fields.length; i++) {
    html += createDetailItem(fields[i][0], fields[i][1]);
  }
  return html;
}

function createTotalRowHtml(total) {
  return `
    <div class="mt-5 flex items-center justify-between gap-4 border-t border-line py-4 text-navy">
      <span>Total pembayaran</span>
      <strong class="text-2xl font-extrabold text-primary">${formatRupiah(total)}</strong>
    </div>
  `;
}

function createStatusBarHtml(status) {
  return `
    <div class="mt-4 flex flex-col justify-between gap-1.5 rounded-xl bg-pale p-4 md:flex-row md:items-center">
      <span class="text-xs text-muted">Status pesanan</span>
      <strong class="text-sm font-extrabold text-primary">${escapeHtml(status)}</strong>
    </div>
  `;
}

function createStatusFlowHtml() {
  let stepsHtml = "";
  for (let i = 0; i < STATUS_LIST.length; i++) {
    const circleClass =
      i === 0
        ? "border-primary bg-primary text-white"
        : "border-[#B8C9D9] bg-white text-[#7B8DA0]";

    stepsHtml += `
      <div class="flex flex-col items-center gap-2 text-center">
        <span class="flex h-9 w-9 items-center justify-center rounded-full border-2 text-xs font-extrabold ${circleClass}">
          ${i + 1}
        </span>
        <span class="max-w-[130px] text-xs leading-snug text-[#68798B]">${STATUS_LIST[i]}</span>
      </div>
    `;
  }

  return `
    <div class="mt-5 border-t border-line pt-4">
      <h4 class="mb-4 text-base font-extrabold text-navy">Urutan Proses Pengiriman</h4>
      <div class="grid grid-cols-2 gap-4 md:grid-cols-4">
        ${stepsHtml}
      </div>
    </div>
  `;
}

function createReceiptHtml(order) {
  return `
    <div class="flex flex-col items-start justify-between gap-5 border-b border-line pb-5 md:flex-row">
      <div>
        <span class="mb-4 flex h-10 w-10 items-center justify-center rounded-full bg-[#E8F7EF] text-xl font-extrabold text-[#218653]">✓</span>
        <p class="text-xs font-extrabold tracking-wider text-[#218653]">PESANAN BERHASIL DIBUAT</p>
        <h2 class="mt-2 font-head text-2xl font-extrabold text-navy">Terima kasih sudah memesan!</h2>
        <p class="mt-2 text-sm leading-relaxed text-muted">Pesananmu berhasil dibuat. Berikut informasi dan urutan status pengiriman.</p>
      </div>
      <span class="rounded-full bg-[#E8F7EF] px-3 py-1.5 text-xs font-extrabold text-[#218653]">Berhasil</span>
    </div>

    <div class="my-5 rounded-xl border border-dashed border-[#9FC7E8] bg-pale p-4">
      <small class="block text-xs font-extrabold tracking-wider text-muted">NOMOR PESANAN</small>
      <strong class="mt-1.5 block break-all text-lg tracking-wider text-navy md:text-xl">${escapeHtml(order.code)}</strong>
    </div>

    <h3 class="mb-2.5 text-lg font-extrabold text-navy">Detail Pengiriman</h3>
    <div class="grid gap-x-6 md:grid-cols-2">
      ${createOrderItemsHtml(order)}
    </div>
    ${createTotalRowHtml(order.total)}
    ${createStatusBarHtml(order.status)}
    ${createStatusFlowHtml()}

    <p class="mt-3 text-xs text-muted">Dibuat pada ${escapeHtml(order.date)}</p>
    <div class="mt-6 flex flex-col gap-3 sm:flex-row">
      <a href="index.html" class="btn text-sm">Kembali ke Beranda</a>
      <a href="pesanan.html#riwayat" class="rounded-xl border border-line px-5 py-3 text-center text-sm font-extrabold text-navy hover:bg-slate-50">
        Buka Riwayat Pesanan
      </a>
    </div>
  `;
}

function createHistoryCardHtml(order) {
  return `
    <article class="rounded-2xl border border-line border-l-4 border-l-primary bg-white p-4 shadow-card md:p-6">
      <div class="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 md:flex-row">
        <div>
          <small class="text-xs font-extrabold tracking-wider text-muted">KODE PESANAN</small>
          <h2 class="mt-1 text-xl font-extrabold text-navy">${escapeHtml(order.code)}</h2>
          <p class="mt-1 text-xs text-slate-400">${escapeHtml(order.date)}</p>
        </div>
        <strong class="text-lg font-extrabold text-primary">${formatRupiah(order.total)}</strong>
      </div>
      <div class="mt-3 grid gap-x-6 md:grid-cols-2">
        ${createDetailItem("Penerima", order.receiver)}
        ${createDetailItem("Alamat tujuan", order.destination)}
        ${createDetailItem("Kendaraan", order.vehicle + " · " + order.service)}
        ${createDetailItem("Jenis barang", order.package)}
      </div>
      ${createStatusBarHtml(order.status)}
      ${createStatusFlowHtml()}
    </article>
  `;
}

// 7. FORM PEMESANAN
function initOrderForm() {
  const form = document.getElementById("orderForm");
  const vehicleOptions = document.getElementById("vehicleOptions");
  const serviceOptions = document.getElementById("serviceOptions");
  const estimateEl = document.getElementById("estimate");
  const packageType = document.getElementById("packageType");
  const customPackageWrapper = document.getElementById("customPackageWrapper");
  const customPackage = document.getElementById("customPackage");
  const orderPreview = document.getElementById("orderPreview");
  const previewContent = document.getElementById("previewContent");
  const editOrderBtn = document.getElementById("editOrder");
  const confirmOrderBtn = document.getElementById("confirmOrder");

  if (!form) return;

  let currentOrder = null;

  // Pilihan kendaraan
  let vehicleHtml = "";
  for (let i = 0; i < vehicles.length; i++) {
    const v = vehicles[i];
    const checkedAttr = i === 0 ? "checked" : "";
    const activeClass = i === 0 ? "active" : "";
    vehicleHtml += `
      <label class="choice-card ${activeClass}">
        <input type="radio" name="vehicle" value="${v.name}" ${checkedAttr} class="accent-primary">
        <span class="flex flex-1 items-center justify-between gap-2">
          <b class="font-head font-extrabold text-navy">${v.name}</b>
          <span class="badge">${formatRupiah(v.price)}</span>
        </span>
      </label>
    `;
  }
  vehicleOptions.innerHTML = vehicleHtml;

  // pilihan layanan
  let serviceHtml = "";
  for (let i = 0; i < services.length; i++) {
    const s = services[i];
    const checkedAttr = i === 0 ? "checked" : "";
    const activeClass = i === 0 ? "active" : "";
    serviceHtml += `
      <label class="choice-card ${activeClass}">
        <input type="radio" name="service" value="${s.name}" ${checkedAttr} class="accent-primary">
        <span class="flex flex-1 items-center justify-between gap-2">
          <b class="font-head font-extrabold text-navy">${s.name}</b>
          <span class="badge">${s.badge}</span>
        </span>
      </label>
    `;
  }
  serviceOptions.innerHTML = serviceHtml;

  function updateChoiceStyles() {
    const cards = form.querySelectorAll(".choice-card");
    for (let i = 0; i < cards.length; i++) {
      const radio = cards[i].querySelector('input[type="radio"]');
      if (radio && radio.checked) {
        cards[i].classList.add("active");
      } else {
        cards[i].classList.remove("active");
      }
    }
  }

  function calculatePrice() {
    const selectedVehicleName = getSelectedValue("vehicle");
    const selectedServiceName = getSelectedValue("service");
    let vehiclePrice = 0;
    let servicePrice = 0;

    for (let i = 0; i < vehicles.length; i++) {
      if (vehicles[i].name === selectedVehicleName) {
        vehiclePrice = vehicles[i].price;
      }
    }

    for (let i = 0; i < services.length; i++) {
      if (services[i].name === selectedServiceName) {
        servicePrice = services[i].price;
      }
    }

    const total = vehiclePrice + servicePrice;
    estimateEl.textContent = formatRupiah(total);
    return total;
  }

  form.addEventListener("change", function () {
    updateChoiceStyles();
    calculatePrice();
  });
  calculatePrice();

  packageType.addEventListener("change", function () {
    if (packageType.value === "Lainnya") {
      customPackageWrapper.classList.remove("hidden");
      customPackage.required = true;
    } else {
      customPackageWrapper.classList.add("hidden");
      customPackage.required = false;
      customPackage.value = "";
    }
  });

  form.addEventListener("submit", function (event) {
    event.preventDefault();

    const pkg =
      packageType.value === "Lainnya"
        ? customPackage.value.trim()
        : packageType.value;

    if (!pkg) {
      alert("Silakan pilih atau isi jenis barang.");
      return;
    }

    currentOrder = {
      pickup: document.getElementById("pickup").value.trim(),
      destination: document.getElementById("destination").value.trim(),
      package: pkg,
      sender: document.getElementById("sender").value.trim(),
      senderPhone: document.getElementById("senderPhone").value.trim(),
      receiver: document.getElementById("receiver").value.trim(),
      receiverPhone: document.getElementById("receiverPhone").value.trim(),
      vehicle: getSelectedValue("vehicle"),
      service: getSelectedValue("service"),
      payment: document.getElementById("payment").value,
      total: calculatePrice(),
    };

    previewContent.innerHTML =
      `<div class="grid gap-x-6 md:grid-cols-2">${createOrderItemsHtml(currentOrder)}</div>` +
      createTotalRowHtml(currentOrder.total);

    form.classList.add("hidden");
    orderPreview.classList.remove("hidden");
    orderPreview.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  editOrderBtn.addEventListener("click", function () {
    orderPreview.classList.add("hidden");
    form.classList.remove("hidden");
    form.scrollIntoView({ behavior: "smooth", block: "start" });
  });

  confirmOrderBtn.addEventListener("click", function () {
    if (!currentOrder) {
      alert("Silakan isi formulir terlebih dahulu.");
      return;
    }

    const newOrder = {
      code: "LS" + Date.now().toString().slice(-8),
      date: new Date().toLocaleString("id-ID"),
      status: STATUS_LIST[0],
      pickup: currentOrder.pickup,
      destination: currentOrder.destination,
      package: currentOrder.package,
      sender: currentOrder.sender,
      senderPhone: currentOrder.senderPhone,
      receiver: currentOrder.receiver,
      receiverPhone: currentOrder.receiverPhone,
      vehicle: currentOrder.vehicle,
      service: currentOrder.service,
      payment: currentOrder.payment,
      total: currentOrder.total,
    };

    const orders = getOrders();
    orders.push(newOrder);
    saveOrders(orders);

    orderPreview.innerHTML = createReceiptHtml(newOrder);
    orderPreview.scrollIntoView({ behavior: "smooth", block: "start" });
    currentOrder = null;
  });
}

// 8. RIWAYAT PESANAN
function initHistory() {
  const historyList = document.getElementById("historyList");
  if (!historyList) return;

  const orders = getOrders();
  if (orders.length === 0) {
    historyList.innerHTML = '<p class="empty">Belum ada riwayat pesanan pada sesi ini.</p>';
    return;
  }

  let html = "";
  for (let i = orders.length - 1; i >= 0; i--) {
    html += createHistoryCardHtml(orders[i]);
  }
  historyList.innerHTML = html;
}

// 9. JALANKAN SEMUA FUNGSI
initNavbar();
initVehicles();
initLogin();
initOrderForm();
initHistory();
