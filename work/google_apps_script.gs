/**
 * 北九州 10 天 9 夜｜旅伴許願池 Google Apps Script Web App
 *
 * 【部署步驟（只需做一次）】
 * 1. 開啟你的 Google 試算表（2027-1月 北九州）
 * 2. 上方選單點「擴充功能」→「Apps Script」
 * 3. 將編輯器內原本的程式碼全部清空，貼上本檔案全部內容並按 Ctrl+S 儲存
 * 4. 右上角點「部署」→「新增部署作業」
 * 5. 類型點齒輪選「網路應用程式」：
 *    - 執行身分：我（你的 Google 帳號）
 *    - 誰可以存取：所有人（Anyone）
 * 6. 按「部署」→ 授權存取試算表 → 複製產生的「網路應用程式網址」（結尾為 /exec）
 * 7. 把該網址貼回對話給我，我就會幫你綁定進網站並推送上線！
 */

const WISHLIST_SHEET_NAME = "旅伴許願清單";
const SHOPPING_SHEET_NAME = "伴手禮與採買";
const HEADERS = [
  "ID",
  "建立時間",
  "日期",
  "分類",
  "地點／美食名稱",
  "備註",
  "提案人",
  "緯度",
  "經度",
  "Google地圖連結"
];
const SHOPPING_HEADERS = [
  "ID",
  "建立時間",
  "分類／地點",
  "品項名稱",
  "預估日圓(JPY)",
  "預估台幣(TWD)",
  "備註"
];

function getOrCreateSheetByName_(name, headers) {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    const headerRange = sheet.getRange(1, 1, 1, headers.length);
    headerRange.setBackground("#17365D");
    headerRange.setFontColor("#FFFFFF");
    headerRange.setFontWeight("bold");
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function getOrCreateSheet_() {
  return getOrCreateSheetByName_(WISHLIST_SHEET_NAME, HEADERS);
}

function getOrCreateShoppingSheet_() {
  return getOrCreateSheetByName_(SHOPPING_SHEET_NAME, SHOPPING_HEADERS);
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function doGet(e) {
  try {
    const sheet = getOrCreateSheet_();
    const lastRow = sheet.getLastRow();
    const items = [];
    if (lastRow >= 2) {
      const values = sheet.getRange(2, 1, lastRow - 1, HEADERS.length).getValues();
      for (let i = 0; i < values.length; i++) {
        const r = values[i];
        if (!r[4]) continue; // skip empty name rows
        items.push({
          id: String(r[0] || ("row-" + (i + 2))),
          createdAt: String(r[1] || ""),
          day: String(r[2] || "不限"),
          category: String(r[3] || "美食"),
          name: String(r[4] || ""),
          note: String(r[5] || ""),
          author: String(r[6] || ""),
          lat: r[7] !== "" && !isNaN(Number(r[7])) ? Number(r[7]) : null,
          lng: r[8] !== "" && !isNaN(Number(r[8])) ? Number(r[8]) : null,
          mapUrl: String(r[9] || "")
        });
      }
    }
    const shopSheet = getOrCreateShoppingSheet_();
    const shopLastRow = shopSheet.getLastRow();
    const shopping = [];
    if (shopLastRow >= 2) {
      const svals = shopSheet.getRange(2, 1, shopLastRow - 1, SHOPPING_HEADERS.length).getValues();
      for (let i = 0; i < svals.length; i++) {
        const r = svals[i];
        if (!r[3]) continue;
        shopping.push({
          id: String(r[0] || ("cshop-" + (i + 2))),
          createdAt: String(r[1] || ""),
          groupKey: String(r[2] || "伴手禮"),
          name: String(r[3] || ""),
          jpy: r[4] !== "" && !isNaN(Number(r[4])) ? Number(r[4]) : null,
          note: String(r[6] || "")
        });
      }
    }
    return jsonOut_({ ok: true, items: items, shopping: shopping });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  }
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const raw = (e && e.postData && e.postData.contents) ? e.postData.contents : "{}";
    const data = JSON.parse(raw);
    const sheet = getOrCreateSheet_();

    if (data.action === "addShopping") {
      const sName = String(data.name || "").trim();
      if (!sName) return jsonOut_({ ok: false, error: "請填寫品項名稱" });
      const shopSheet = getOrCreateShoppingSheet_();
      const sid = String(data.id || ("cshop_" + new Date().getTime() + "_" + Math.floor(Math.random() * 1000)));
      const createdAt = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy-MM-dd HH:mm");
      const groupKey = String(data.groupKey || data.category || "伴手禮").trim();
      const jpyVal = (data.jpy !== null && data.jpy !== undefined && data.jpy !== "" && !isNaN(Number(data.jpy))) ? Number(data.jpy) : "";
      const twdVal = jpyVal !== "" ? Math.round(jpyVal * 0.21) : "";
      const sNote = String(data.note || "").trim();
      shopSheet.appendRow([sid, createdAt, groupKey, sName, jpyVal, twdVal, sNote]);
      return jsonOut_({
        ok: true,
        item: {
          id: sid,
          createdAt: createdAt,
          groupKey: groupKey,
          name: sName,
          jpy: jpyVal === "" ? null : jpyVal,
          note: sNote
        }
      });
    }

    if (data.action === "deleteShopping" && data.id) {
      const shopSheet = getOrCreateShoppingSheet_();
      const sLast = shopSheet.getLastRow();
      if (sLast >= 2) {
        const sIds = shopSheet.getRange(2, 1, sLast - 1, 1).getValues();
        for (let i = sIds.length - 1; i >= 0; i--) {
          if (String(sIds[i][0]) === String(data.id)) {
            shopSheet.deleteRow(i + 2);
            return jsonOut_({ ok: true, deleted: data.id });
          }
        }
      }
      return jsonOut_({ ok: false, error: "Shopping item not found" });
    }

    if (data.action === "delete" && data.id) {
      const lastRow = sheet.getLastRow();
      if (lastRow >= 2) {
        const ids = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
        for (let i = ids.length - 1; i >= 0; i--) {
          if (String(ids[i][0]) === String(data.id)) {
            sheet.deleteRow(i + 2);
            return jsonOut_({ ok: true, deleted: data.id });
          }
        }
      }
      return jsonOut_({ ok: false, error: "Item not found" });
    }

    const name = String(data.name || "").trim();
    if (!name) {
      return jsonOut_({ ok: false, error: "請填寫地點或美食名稱" });
    }

    const id = "w_" + new Date().getTime() + "_" + Math.floor(Math.random() * 1000);
    const createdAt = Utilities.formatDate(new Date(), "Asia/Taipei", "yyyy-MM-dd HH:mm");
    const day = String(data.day || "不限").trim();
    const category = String(data.category || "美食").trim();
    const note = String(data.note || "").trim();
    const author = String(data.author || "旅伴").trim();
    const lat = (data.lat !== null && data.lat !== undefined && data.lat !== "" && !isNaN(Number(data.lat))) ? Number(data.lat) : "";
    const lng = (data.lng !== null && data.lng !== undefined && data.lng !== "" && !isNaN(Number(data.lng))) ? Number(data.lng) : "";
    const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(name + " 九州");

    sheet.appendRow([id, createdAt, day, category, name, note, author, lat, lng, mapUrl]);

    return jsonOut_({
      ok: true,
      item: {
        id: id,
        createdAt: createdAt,
        day: day,
        category: category,
        name: name,
        note: note,
        author: author,
        lat: lat === "" ? null : lat,
        lng: lng === "" ? null : lng,
        mapUrl: mapUrl
      }
    });
  } catch (err) {
    return jsonOut_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}
