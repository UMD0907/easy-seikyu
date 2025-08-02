// app.js - 請求書作成ページのJavaScript

document.addEventListener('DOMContentLoaded', function() {
    // --- DOM要素の参照をまとめて取得 ---
    const invoiceDateInput = document.getElementById('invoice-date');
    const itemsContainer = document.getElementById('invoice-items');
    const targetTotalInput = document.getElementById('target-total');
    const summarySubtotalSpan = document.getElementById('summary-subtotal');
    const summaryTaxSpan = document.getElementById('summary-tax');
    const summaryTransportSpan = document.getElementById('summary-transport');
    const summaryTotalSpan = document.getElementById('summary-total');
    const differenceWrapper = document.getElementById('summary-difference-wrapper');
    const differenceSpan = document.getElementById('summary-difference');
    const addIteButton = document.getElementById('add-item-btn');
    const invoiceForm = document.getElementById('invoice-form');

    // --- グローバル変数 ---
    let currentDifference = 0; // 目標金額と現在の合計金額との差額

    // --- 初期設定 ---
    // 請求日のデフォルト値を今日の日付に設定
    const today = new Date();
    const yyyy = today.getFullYear();
    const mm = String(today.getMonth() + 1).padStart(2, '0');
    const dd = String(today.getDate()).padStart(2, '0');
    invoiceDateInput.value = `${yyyy}-${mm}-${dd}`;

    // --- 関数定義 ---

    /**
     * リアルタイムサマリー（小計、消費税、交通費、合計、差額）を更新する。
     * 明細の入力値が変更されるたびに呼び出される。
     */
    function updateRealtimeSummary() {
        let subtotal = 0; // 税抜き小計
        let totalTransport = 0; // 交通費合計

        // 各明細行から数量、単価、交通費を取得し、合計を計算
        document.querySelectorAll('#invoice-items tr').forEach(row => {
            const quantity = parseFloat(row.querySelector('.item-quantity').value) || 0;
            const price = parseFloat(row.querySelector('.item-price').value) || 0;
            const transport = parseFloat(row.querySelector('.item-transport').value) || 0;
            subtotal += quantity * price;
            totalTransport += transport;
        });

        const tax = Math.floor(subtotal * 0.1); // 消費税 (10%)
        const total = subtotal + tax + totalTransport; // 現在の合計金額

        // サマリー表示を更新
        summarySubtotalSpan.textContent = subtotal.toLocaleString();
        summaryTaxSpan.textContent = tax.toLocaleString();
        summaryTransportSpan.textContent = totalTransport.toLocaleString();
        summaryTotalSpan.textContent = total.toLocaleString();

        // 目標金額が入力されている場合の差額表示とボタンの状態更新
        const targetTotal = parseFloat(targetTotalInput.value); // 目標請求額
        const applyButtons = document.querySelectorAll('.apply-adjustment-btn');

        if (!isNaN(targetTotal) && targetTotal > 0) {
            currentDifference = targetTotal - total; // 差額を計算
            differenceSpan.textContent = currentDifference.toLocaleString();
            differenceWrapper.style.display = 'block'; // 差額表示エリアを表示
            applyButtons.forEach(btn => btn.disabled = false); // 適用ボタンを有効化
        } else {
            currentDifference = 0;
            differenceWrapper.style.display = 'none'; // 差額表示エリアを非表示
            applyButtons.forEach(btn => btn.disabled = true); // 適用ボタンを無効化
        }
    }

    /**
     * 選択された明細行に差額を適用し、単価を調整する。
     * 「適用」ボタンがクリックされたときに呼び出される。
     * @param {Event} event - クリックイベントオブジェクト
     */
    function applyAdjustment(event) {
        const row = event.target.closest('tr'); // クリックされたボタンの親行
        const quantityInput = row.querySelector('.item-quantity');
        const priceInput = row.querySelector('.item-price');
        
        const quantity = parseFloat(quantityInput.value) || 0;
        if (quantity === 0) {
            alert('数量が0の項目には適用できません。');
            return;
        }

        const currentPrice = parseFloat(priceInput.value) || 0;
        // 差額を税抜き単価に変換して加算
        // currentDifference は税込の差額なので、税抜きに戻すために 1.1 で割る
        const priceAdjustment = currentDifference / (quantity * 1.1); 
        const newPrice = currentPrice + priceAdjustment;

        if (newPrice < 0) {
            alert('調整後の単価がマイナスになります。目標金額を見直してください。');
            return;
        }

        priceInput.value = newPrice.toFixed(2); // 調整後の単価を小数点以下2桁で設定
        targetTotalInput.value = ''; // 目標金額入力欄をリセット
        updateRealtimeSummary(); // 再計算して表示を更新
    }

    /**
     * 新しい明細行を追加する。
     */
    function addItemRow() {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td><input type="text" class="item-name" placeholder="例: コア抜き"></td>
            <td><input type="number" class="item-quantity" value="1" min="0"></td>
            <td><input type="text" class="item-unit" value="式"></td>
            <td><input type="number" class="item-price" value="0" min="0"></td>
            <td><input type="number" class="item-transport" value="0" min="0"></td>
            <td style="text-align: center;"><button type="button" class="btn btn-primary apply-adjustment-btn" disabled>適用</button></td>
            <td class="action-cell"><button type="button" class="btn btn-danger remove-item-btn">×</button></td>
        `;
        itemsContainer.appendChild(row);
        
        // イベントリスナーを設定
        row.querySelector('.remove-item-btn').addEventListener('click', function() {
            row.remove();
            updateRealtimeSummary();
        });

        row.querySelectorAll('input').forEach(input => {
            input.addEventListener('input', updateRealtimeSummary);
        });

        row.querySelector('.apply-adjustment-btn').addEventListener('click', applyAdjustment);
    }

    // --- イベントリスナーの設定 ---
    // 初期明細行の追加とサマリーの計算
    addItemRow();
    addItemRow();
    updateRealtimeSummary(); 

    // 目標金額入力欄の変更を監視
    targetTotalInput.addEventListener('input', updateRealtimeSummary);
    // 明細追加ボタンのクリックを監視
    addIteButton.addEventListener('click', addItemRow);

    // フォーム送信時の処理
    invoiceForm.addEventListener('submit', function(e) {
        e.preventDefault(); // デフォルトのフォーム送信を即座に阻止
        try {
            const items = [];
            // 各明細行のデータを収集
            document.querySelectorAll('#invoice-items tr').forEach(row => {
                items.push({
                    name: row.querySelector('.item-name').value,
                    quantity: parseFloat(row.querySelector('.item-quantity').value) || 0,
                    unit: row.querySelector('.item-unit').value,
                    price: parseFloat(row.querySelector('.item-price').value) || 0,
                    transport: parseFloat(row.querySelector('.item-transport').value) || 0,
                });
            });

            // 請求書データをオブジェクトにまとめる
            const invoiceData = {
                clientName: document.getElementById('client-name').value,
                billerName: document.getElementById('biller-name').value,
                billerTel: document.getElementById('biller-tel').value,
                billerAddress: document.getElementById('biller-address').value,
                billerInvoiceNumber: document.getElementById('biller-invoice-number').value,
                invoiceDate: document.getElementById('invoice-date').value,
                invoiceSubject: document.getElementById('invoice-subject').value,
                items: items,
                bankName: document.getElementById('bank-name').value,
                accountType: document.getElementById('account-type').value,
                accountNumber: document.getElementById('account-number').value,
                accountName: document.getElementById('account-name').value,
                notes: document.getElementById('notes').value,
            };

            // データをlocalStorageに保存し、プレビューページへ遷移
            localStorage.setItem('invoiceData', JSON.stringify(invoiceData));
            window.location.href = 'preview.html';

        } catch (error) {
            console.error('請求書データの作成中にエラーが発生しました:', error);
            alert('エラーが発生しました。コンソールを確認してください。');
        }
    });
});