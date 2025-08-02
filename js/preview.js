// preview.js - 請求書プレビューページのJavaScript

document.addEventListener('DOMContentLoaded', function() {
    // --- DOM要素の参照をまとめて取得 ---
    const invoiceDateSpan = document.getElementById('invoice-date');
    const clientNameSpan = document.getElementById('client-name');
    const billerNameStrong = document.getElementById('biller-name');
    const billerAddressP = document.getElementById('biller-address');
    const billerTelSpan = document.getElementById('biller-tel');
    const billerInvoiceNumberSpan = document.getElementById('biller-invoice-number');
    const invoiceSubjectTd = document.getElementById('invoice-subject');
    const itemsBody = document.getElementById('items-body');
    const subtotalTd = document.getElementById('subtotal');
    const taxTd = document.getElementById('tax');
    const totalTransportTd = document.getElementById('total-transport');
    const grandTotalTd = document.getElementById('grand-total');
    const bankNameSpan = document.getElementById('bank-name');
    const accountTypeSpan = document.getElementById('account-type');
    const accountNumberSpan = document.getElementById('account-number');
    const accountNameSpan = document.getElementById('account-name');
    const notesP = document.getElementById('notes');
    const backButton = document.getElementById('back-btn');
    const printButton = document.getElementById('print-btn');

    // localStorageから請求書データを取得
    const invoiceData = JSON.parse(localStorage.getItem('invoiceData'));

    // データが存在しない場合は、請求書作成ページにリダイレクト
    if (!invoiceData) {
        window.location.href = 'app.html';
        return;
    }

    // --- ヘルパー関数 ---

    /**
     * 日付文字列を指定されたフォーマットに変換する。
     * @param {string} dateString - YYYY-MM-DD形式の日付文字列
     * @returns {string} YYYY年M月D日形式の文字列
     */
    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const year = date.getFullYear();
        const month = date.getMonth() + 1;
        const day = date.getDate();
        return `${year}年${month}月${day}日`;
    };

    /**
     * 数値を日本円の通貨形式にフォーマットする。
     * 必要に応じて小数点以下を丸める。
     * @param {number} number - フォーマットする数値
     * @param {boolean} [round=true] - 数値を丸めるかどうか。デフォルトはtrue。
     * @returns {string} フォーマットされた文字列
     */
    const formatCurrency = (number, round = true) => {
        const num = round ? Math.round(number) : number;
        return new Intl.NumberFormat('ja-JP').format(num);
    };

    // --- データの表示 ---

    // 請求書ヘッダー情報
    invoiceDateSpan.textContent = formatDate(invoiceData.invoiceDate);

    // 請求先情報
    clientNameSpan.textContent = invoiceData.clientName;

    // 請求元情報
    billerNameStrong.textContent = invoiceData.billerName;
    billerAddressP.textContent = invoiceData.billerAddress;
    billerTelSpan.textContent = invoiceData.billerTel;
    billerInvoiceNumberSpan.textContent = invoiceData.billerInvoiceNumber;

    // 件名
    invoiceSubjectTd.textContent = invoiceData.invoiceSubject;

    // 請求明細の表示と計算
    let subtotal = 0; // 税抜き小計
    let totalTransport = 0; // 交通費合計

    invoiceData.items.forEach(item => {
        const quantity = parseFloat(item.quantity) || 0;
        const price = parseFloat(item.price) || 0;
        const transport = parseFloat(item.transport) || 0;
        const amount = quantity * price; // 各明細の金額
        subtotal += amount;
        totalTransport += transport;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td class="text-center">${quantity}</td>
            <td class="text-center">${item.unit}</td>
            <td class="text-right">${formatCurrency(price)}</td>
            <td class="text-right">${formatCurrency(amount)}</td>
            <td class="text-right">${formatCurrency(transport)}</td>
        `;
        itemsBody.appendChild(row);
    });

    const tax = Math.floor(subtotal * 0.1); // 消費税 (10%)
    // 最終合計金額は、丸められた小計と交通費、そして消費税の合計
    const grandTotal = Math.round(subtotal) + tax + Math.round(totalTransport);

    // 請求サマリーの表示
    subtotalTd.textContent = formatCurrency(subtotal);
    taxTd.textContent = formatCurrency(tax, false); // 消費税は既に丸められているため、再度丸めない
    totalTransportTd.textContent = formatCurrency(totalTransport);
    grandTotalTd.textContent = `¥${formatCurrency(grandTotal)}`;

    // 振込先情報
    bankNameSpan.textContent = invoiceData.bankName;
    accountTypeSpan.textContent = invoiceData.accountType;
    accountNumberSpan.textContent = invoiceData.accountNumber;
    accountNameSpan.textContent = invoiceData.accountName;

    // 備考
    notesP.textContent = invoiceData.notes;

    // --- イベントリスナーの設定 ---
    backButton.addEventListener('click', () => {
        window.history.back(); // 履歴を戻る
    });

    printButton.addEventListener('click', () => {
        window.print(); // 印刷ダイアログを表示
    });
});