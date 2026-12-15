const SHEET_NAMES = {
  USERS: "Users",
  PRODUCTS: "Products",
  ORDERS: "Orders",
  KURIR_LOGS: "KurirLogs",
  NOTES: "Notes",
  MESSAGES: "Messages",
  SETTINGS: "Settings"
};

const DEFAULT_SETTINGS = {
  qrUrl: "https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=SHAPII-QRIS",
  accountName: "SHAPII OFFICIAL",
  accountInfo: "QRIS All Payment / BCA 1234567890",
  adminWa: "6281234567890",
  kurirPass: "Budi:1111, Sari:2222, Andi:3333",
  ongkirLat: "-6.914744",
  ongkirLng: "109.726376",
  ongkirKurang1Km: 5000,
  ongkir1Km: 8000,
  ongkirPerKm: 3000,
  ongkir: 8000,
  marqueeText: "🚀 Selamat datang di SHAPII — Dukung produk UMKM lokal & layanan jasa terpercaya! Transaksi mudah & cepat.",
  video1Url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
  video2Url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
  video3Url: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
  subPrice1Month: 25000,
  subPrice3Month: 65000,
  subPrice6Month: 120000,
  subPrice1Year: 220000
};

function setupSheets() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();

  ensureSheetWithHeaders(ss, SHEET_NAMES.USERS, [
    "id", "fullname", "username", "wa", "email", "password", "address", "createdAt"
  ]);

  ensureSheetWithHeaders(ss, SHEET_NAMES.PRODUCTS, [
    "id", "owner", "category", "name", "merchant", "price", "stock",
    "wa", "image", "video", "desc", "lat", "lng", "openTime", "closeTime", "storeStatus"
  ]);

  ensureSheetWithHeaders(ss, SHEET_NAMES.ORDERS, [
    "id", "buyerUsername", "buyerName", "buyerWa", "itemsJson", "itemsSummary",
    "subtotal", "ongkir", "distanceKm", "buyerLat", "buyerLng", "total",
    "payment", "paymentStatus", "address", "status", "assignedDriver", "date"
  ]);

  ensureSheetWithHeaders(ss, SHEET_NAMES.KURIR_LOGS, [
    "idLog", "orderId", "driverName", "buyerName", "buyerWa", "address",
    "itemsSummary", "total", "payment", "status", "time"
  ]);

  ensureSheetWithHeaders(ss, SHEET_NAMES.NOTES, [
    "id", "username", "senderName", "occassion", "emoji", "cardTheme",
    "animStyle", "musicTheme", "text", "createdAt", "expiresAt"
  ]);

  ensureSheetWithHeaders(ss, SHEET_NAMES.MESSAGES, [
    "id", "username", "senderName", "wa", "senderRole", "text", "time"
  ]);

  const settingsSheet = ensureSheetWithHeaders(ss, SHEET_NAMES.SETTINGS, [
    "key", "value", "updatedAt"
  ]);

  const existingMap = getSettingsMap(settingsSheet);
  const nowStr = new Date().toISOString();
  Object.keys(DEFAULT_SETTINGS).forEach(k => {
    if (!Object.prototype.hasOwnProperty.call(existingMap, k)) {
      settingsSheet.appendRow([k, DEFAULT_SETTINGS[k], nowStr]);
    }
  });

  return { status: "success", message: "Semua tab sheet SHAPII siap digunakan." };
}

function ensureSheetWithHeaders(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(headers);
  } else {
    const currentHeaders = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    if (headers.length > currentHeaders.length) {
      sheet.getRange(1, 1, 1, headers.length).setValues([headers]);
    }
  }
  return sheet;
}

function getSettingsMap(sheet) {
  const map = Object.assign({}, DEFAULT_SETTINGS);
  const sh = sheet || SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.SETTINGS);
  if (!sh || sh.getLastRow() < 2) return map;
  const rows = sh.getRange(2, 1, sh.getLastRow() - 1, 2).getDisplayValues();
  rows.forEach(r => {
    const key = String(r[0] || "").trim();
    if (key) {
      map[key] = r[1];
    }
  });
  return map;
}

function getSheetRowsAsObjects(sheetName, useDisplayValues = false) {
  const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sh || sh.getLastRow() < 2) return [];
  const range = sh.getDataRange();
  const data = useDisplayValues ? range.getDisplayValues() : range.getValues();
  const headers = data[0].map(h => String(h || "").trim());
  const out = [];
  for (let i = 1; i < data.length; i++) {
    const row = data[i];
    if (row.every(cell => cell === "" || cell === null || cell === undefined)) continue;
    const obj = {};
    headers.forEach((h, idx) => {
      if (h) obj[h] = row[idx];
    });
    out.push(obj);
  }
  return out;
}

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    setupSheets();
    const action = (e && e.parameter && e.parameter.action) ? String(e.parameter.action) : "getAllData";
    if (action === "getAllData" || action === "ping") {
      const settings = getSettingsMap();
      const products = getSheetRowsAsObjects(SHEET_NAMES.PRODUCTS, true).map(p => {
        p.price = Number(String(p.price || "0").replace(/[^\d.-]/g, "")) || 0;
        p.stock = Number(String(p.stock || "0").replace(/[^\d.-]/g, "")) || 0;
        return p;
      });
      const orders = getSheetRowsAsObjects(SHEET_NAMES.ORDERS, true).map(o => {
        try {
          o.items = o.itemsJson ? JSON.parse(o.itemsJson) : [];
        } catch (err) {
          o.items = [];
        }
        o.subtotal = Number(String(o.subtotal || "0").replace(/[^\d.-]/g, "")) || 0;
        o.ongkir = Number(String(o.ongkir || "0").replace(/[^\d.-]/g, "")) || 0;
        o.total = Number(String(o.total || "0").replace(/[^\d.-]/g, "")) || 0;
        return o;
      });
      const notes = getSheetRowsAsObjects(SHEET_NAMES.NOTES, true);
      const messages = getSheetRowsAsObjects(SHEET_NAMES.MESSAGES, true);
      const kurirLogs = getSheetRowsAsObjects(SHEET_NAMES.KURIR_LOGS, true);

      return jsonResponse({
        status: "success",
        settings,
        products,
        orders,
        notes,
        messages,
        kurirLogs
      });
    }
    return jsonResponse({ status: "error", message: "Action GET tidak dikenal." });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.message || String(err) });
  }
}

function normalizeWaServer(raw) {
  let d = String(raw || "").replace(/\D+/g, "");
  if (!d) return "";
  if (d.startsWith("0")) d = "62" + d.slice(1);
  if (!d.startsWith("62")) d = "62" + d;
  return d;
}

function parseKurirAccountsServer(rawPass) {
  const text = String(rawPass || "").trim();
  if (!text) return [{ driver: "Kurir", pass: "kurir123" }];
  const parts = text.split(/[\n,]+/).map(s => s.trim()).filter(Boolean);
  const list = [];
  parts.forEach((p, idx) => {
    const i = p.indexOf(":");
    if (i > 0) {
      const d = p.slice(0, i).trim();
      const pw = p.slice(i + 1).trim();
      if (d && pw) list.push({ driver: d, pass: pw });
    } else {
      list.push({ driver: "Driver " + (idx + 1), pass: p });
    }
  });
  return list.length ? list : [{ driver: "Kurir", pass: text }];
}

function verifyKurirPassServer(pass) {
  const settings = getSettingsMap();
  const accounts = parseKurirAccountsServer(settings.kurirPass);
  return accounts.find(a => a.pass === String(pass || "").trim()) || null;
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    setupSheets();

    const rawBody = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const body = JSON.parse(rawBody);
    const action = String(body.action || "");

    if (action === "register") {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.USERS);
      const id = body.id || ("USR-" + Date.now());
      const username = String(body.username || "").trim().toLowerCase();
      const wa = normalizeWaServer(body.wa);

      const existingUsers = getSheetRowsAsObjects(SHEET_NAMES.USERS, true);
      const isDuplicate = existingUsers.some(u =>
        String(u.username || "").trim().toLowerCase() === username ||
        (wa && normalizeWaServer(u.wa) === wa)
      );
      if (isDuplicate) {
        return jsonResponse({ status: "error", message: "Username atau Nomor WhatsApp sudah terdaftar." });
      }

      sh.appendRow([
        id,
        String(body.fullname || "").trim(),
        username,
        "'" + wa,
        String(body.email || "").trim(),
        String(body.password || ""),
        String(body.address || "").trim(),
        new Date().toISOString()
      ]);
      return jsonResponse({ status: "success", id });
    }

    if (action === "login") {
      const identityRaw = String(body.identity || "").trim();
      const identityLower = identityRaw.toLowerCase();
      const identityWa = normalizeWaServer(identityRaw);
      const password = String(body.password || "");
      const users = getSheetRowsAsObjects(SHEET_NAMES.USERS, true);
      const found = users.find(u => {
        const uName = String(u.username || "").trim().toLowerCase();
        const uWa = normalizeWaServer(u.wa);
        const matchId = (uName && uName === identityLower) || (uWa && identityWa && uWa === identityWa);
        return matchId && String(u.password || "") === password;
      });
      if (!found) {
        return jsonResponse({ status: "error", message: "Username/Nomor WhatsApp atau kata sandi salah." });
      }
      return jsonResponse({
        status: "success",
        user: {
          id: found.id,
          fullname: found.fullname,
          username: found.username,
          wa: normalizeWaServer(found.wa),
          address: found.address || ""
        }
      });
    }

    if (action === "updateProfile") {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.USERS);
      const data = sh.getDataRange().getValues();
      const headers = data[0];
      const idxUser = headers.indexOf("username");
      const idxFull = headers.indexOf("fullname");
      const idxWa = headers.indexOf("wa");
      const idxAddr = headers.indexOf("address");
      for (let r = 1; r < data.length; r++) {
        if (String(data[r][idxUser] || "").toLowerCase() === String(body.username || "").toLowerCase()) {
          if (idxFull >= 0 && body.fullname !== undefined) sh.getRange(r + 1, idxFull + 1).setValue(body.fullname);
          if (idxWa >= 0 && body.wa !== undefined) sh.getRange(r + 1, idxWa + 1).setValue("'" + normalizeWaServer(body.wa));
          if (idxAddr >= 0 && body.address !== undefined) sh.getRange(r + 1, idxAddr + 1).setValue(body.address);
          break;
        }
      }
      return jsonResponse({ status: "success" });
    }

    if (action === "addProduct") {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PRODUCTS);
      const id = body.id || ("PRD-" + Date.now());
      sh.appendRow([
        id,
        String(body.owner || "merchant"),
        String(body.category || "Makanan"),
        String(body.name || ""),
        String(body.merchant || ""),
        Number(body.price || 0),
        Number(body.stock || 0),
        "'" + normalizeWaServer(body.wa),
        String(body.image || ""),
        String(body.video || ""),
        String(body.desc || ""),
        "'" + String(body.lat || ""),
        "'" + String(body.lng || ""),
        "'" + String(body.openTime || "08:00"),
        "'" + String(body.closeTime || "21:00"),
        String(body.storeStatus || "Buka")
      ]);
      return jsonResponse({ status: "success", id });
    }

    if (action === "updateProduct") {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PRODUCTS);
      const data = sh.getDataRange().getValues();
      const headers = data[0];
      const idxId = headers.indexOf("id");
      const targetId = String(body.id || "");
      for (let r = 1; r < data.length; r++) {
        if (String(data[r][idxId] || "") === targetId) {
          ["price", "stock", "openTime", "closeTime", "storeStatus", "image", "video", "desc", "lat", "lng"].forEach(field => {
            if (body[field] !== undefined) {
              const cIdx = headers.indexOf(field);
              if (cIdx >= 0) {
                const val = (field === "openTime" || field === "closeTime" || field === "lat" || field === "lng")
                  ? "'" + String(body[field])
                  : body[field];
                sh.getRange(r + 1, cIdx + 1).setValue(val);
              }
            }
          });
          break;
        }
      }
      return jsonResponse({ status: "success" });
    }

    if (action === "deleteProduct") {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PRODUCTS);
      const data = sh.getDataRange().getValues();
      const idxId = data[0].indexOf("id");
      for (let r = data.length - 1; r >= 1; r--) {
        if (String(data[r][idxId] || "") === String(body.id || "")) {
          sh.deleteRow(r + 1);
          break;
        }
      }
      return jsonResponse({ status: "success" });
    }

    if (action === "createOrder") {
      const shOrders = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ORDERS);
      const id = body.id || ("ORD-" + Math.floor(100000 + Math.random() * 900000));
      const itemsArr = Array.isArray(body.items) ? body.items : [];

      if (itemsArr.length > 0) {
        const shProd = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.PRODUCTS);
        const pData = shProd.getDataRange().getValues();
        const pHeaders = pData[0];
        const idxPId = pHeaders.indexOf("id");
        const idxPStock = pHeaders.indexOf("stock");
        const idxPName = pHeaders.indexOf("name");

        for (const item of itemsArr) {
          const qtyToDeduct = Number(item.qty || 0);
          if (!item.id || qtyToDeduct <= 0) continue;
          for (let r = 1; r < pData.length; r++) {
            if (String(pData[r][idxPId] || "") === String(item.id)) {
              const currentStock = Math.max(0, Number(pData[r][idxPStock] || 0));
              if (currentStock < qtyToDeduct) {
                return jsonResponse({
                  status: "error",
                  message: `Stok "${pData[r][idxPName]}" tidak mencukupi (sisa ${currentStock}).`
                });
              }
            }
          }
        }

        itemsArr.forEach(item => {
          const qtyToDeduct = Number(item.qty || 0);
          if (!item.id || qtyToDeduct <= 0 || idxPId < 0 || idxPStock < 0) return;
          for (let r = 1; r < pData.length; r++) {
            if (String(pData[r][idxPId] || "") === String(item.id)) {
              const currentStock = Math.max(0, Number(pData[r][idxPStock] || 0));
              shProd.getRange(r + 1, idxPStock + 1).setValue(Math.max(0, currentStock - qtyToDeduct));
              break;
            }
          }
        });
      }

      shOrders.appendRow([
        id,
        String(body.buyerUsername || ""),
        String(body.buyerName || ""),
        "'" + normalizeWaServer(body.buyerWa),
        JSON.stringify(itemsArr),
        String(body.itemsSummary || ""),
        Number(body.subtotal || 0),
        Number(body.ongkir || 0),
        body.distanceKm !== null && body.distanceKm !== undefined ? Number(body.distanceKm) : "",
        body.buyerLat !== undefined ? "'" + String(body.buyerLat) : "",
        body.buyerLng !== undefined ? "'" + String(body.buyerLng) : "",
        Number(body.total || 0),
        String(body.payment || ""),
        String(body.paymentStatus || "Belum Lunas"),
        String(body.address || ""),
        String(body.status || "Dikemas"),
        String(body.assignedDriver || ""),
        "'" + String(body.date || new Date().toLocaleString("id-ID"))
      ]);
      return jsonResponse({ status: "success", id });
    }

    if (action === "verifyKurir") {
      const acc = verifyKurirPassServer(body.password);
      if (!acc) {
        return jsonResponse({ status: "error", message: "Sandi driver tidak valid." });
      }
      return jsonResponse({ status: "success", driverName: acc.driver });
    }

    if (action === "updateOrderStatus") {
      const shOrders = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.ORDERS);
      const data = shOrders.getDataRange().getValues();
      const headers = data[0];
      const idxId = headers.indexOf("id");
      const idxStatus = headers.indexOf("status");
      const idxDriver = headers.indexOf("assignedDriver");
      const idxPayStat = headers.indexOf("paymentStatus");
      const idxPayment = headers.indexOf("payment");

      const targetId = String(body.id || "");
      const nextStatus = String(body.status || "");
      const role = String(body.role || "courier");

      let driverLabel = String(body.driverName || "Driver");
      if (role === "courier") {
        const acc = verifyKurirPassServer(body.kurirPass);
        if (!acc) {
          return jsonResponse({ status: "error", message: "Sandi driver tidak valid." });
        }
        driverLabel = acc.driver;
      }

      for (let r = 1; r < data.length; r++) {
        if (String(data[r][idxId] || "") === targetId) {
          const currentDriver = idxDriver >= 0 ? String(data[r][idxDriver] || "").trim() : "";
          const payStatVal = idxPayStat >= 0 ? String(data[r][idxPayStat] || "").trim().toLowerCase() : "";
          const payMethodVal = idxPayment >= 0 ? String(data[r][idxPayment] || "").toUpperCase() : "";
          const isPaidOrCod = payStatVal === "lunas" || payStatVal === "cod" || payMethodVal.indexOf("COD") !== -1;

          if (role === "courier" && nextStatus !== "Diklaim" && currentDriver && currentDriver !== driverLabel) {
            return jsonResponse({ status: "error", message: "Pesanan sudah diklaim oleh kurir lain." });
          }
          if (role === "courier" && (nextStatus === "Diambil" || nextStatus === "Dikirim" || nextStatus === "Selesai") && !isPaidOrCod) {
            return jsonResponse({ status: "error", message: "Pembayaran belum Lunas / COD." });
          }

          if (idxStatus >= 0 && nextStatus) shOrders.getRange(r + 1, idxStatus + 1).setValue(nextStatus);
          if (role === "courier" && idxDriver >= 0) shOrders.getRange(r + 1, idxDriver + 1).setValue(driverLabel);

          const shLogs = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.KURIR_LOGS);
          const noteText = String(body.driverNote || "").trim();
          const finalDriverLog = noteText ? `${driverLabel} (${noteText})` : driverLabel;
          shLogs.appendRow([
            "LOG-" + Date.now(),
            targetId,
            finalDriverLog,
            data[r][headers.indexOf("buyerName")] || "",
            "'" + normalizeWaServer(data[r][headers.indexOf("buyerWa")] || ""),
            data[r][headers.indexOf("address")] || "",
            data[r][headers.indexOf("itemsSummary")] || "",
            data[r][headers.indexOf("total")] || 0,
            data[r][headers.indexOf("payment")] || "",
            nextStatus,
            "'" + new Date().toLocaleString("id-ID")
          ]);
          break;
        }
      }
      return jsonResponse({ status: "success", driverName: driverLabel });
    }

    if (action === "addNote") {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.NOTES);
      const id = body.id || ("NOTE-" + Date.now());
      const now = new Date();
      const expiresAt = body.expiresAt || new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
      sh.appendRow([
        id,
        String(body.username || "publik"),
        String(body.senderName || "Sahabat SHAPII"),
        String(body.occassion || "Apresiasi & Terima Kasih"),
        String(body.emoji || "🙏✨"),
        String(body.cardTheme || "aurora"),
        String(body.animStyle || "float"),
        String(body.musicTheme || "gentle-chime"),
        String(body.text || ""),
        body.createdAt || now.toISOString(),
        expiresAt
      ]);
      return jsonResponse({ status: "success", id, expiresAt });
    }

    if (action === "sendMessage") {
      const sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_NAMES.MESSAGES);
      const id = body.id || ("MSG-" + Date.now());
      sh.appendRow([
        id,
        String(body.username || ""),
        String(body.senderName || ""),
        "'" + normalizeWaServer(body.wa),
        String(body.senderRole || "User"),
        String(body.text || ""),
        "'" + String(body.time || new Date().toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" }))
      ]);
      return jsonResponse({ status: "success", id });
    }

    if (action === "uploadMedia") {
      const base64Str = String(body.base64 || "");
      const mimeType = String(body.mimeType || "image/jpeg");
      const fileName = String(body.fileName || ("shapii_media_" + Date.now()));
      const commaIdx = base64Str.indexOf(",");
      const cleanBase64 = commaIdx >= 0 ? base64Str.slice(commaIdx + 1) : base64Str;
      const bytes = Utilities.base64Decode(cleanBase64);
      const blob = Utilities.newBlob(bytes, mimeType, fileName);

      const folderName = "SHAPII_Uploads";
      const folders = DriveApp.getFoldersByName(folderName);
      const folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
      const file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);

      const fileId = file.getId();
      const isVideo = mimeType.toLowerCase().indexOf("video/") === 0;
      const directUrl = isVideo
        ? `https://drive.google.com/uc?export=download&id=${fileId}`
        : `https://drive.google.com/thumbnail?id=${fileId}&sz=w1000`;

      return jsonResponse({
        status: "success",
        fileId,
        url: directUrl,
        isVideo
      });
    }

    return jsonResponse({ status: "error", message: "Action POST tidak dikenal." });
  } catch (err) {
    return jsonResponse({ status: "error", message: err.message || String(err) });
  } finally {
    lock.releaseLock();
  }
}
