/**
 * main.js - 通用工具函式
 * 包含: Toast 通知、共用 AJAX 設定
 */

$(function () {
    // ============================================================
    // AJAX 全域錯誤處理
    // ============================================================
    $(document).ajaxError(function (event, xhr) {
        var msg = '系統錯誤，請稍後再試';
        if (xhr.responseJSON && xhr.responseJSON.message) {
            msg = xhr.responseJSON.message;
        }
        showToast(msg, 'error');
    });
});

/**
 * 顯示 Toast 通知
 * @param {string} message - 訊息
 * @param {string} type - 'success' | 'error'
 * @param {number} duration - 顯示毫秒數（預設 3000）
 */
function showToast(message, type, duration) {
    duration = duration || 3000;

    // 移除舊的 Toast
    $('#toast').remove();

    var toast = $('<div id="toast"></div>')
        .addClass(type || 'success')
        .text(message);

    $('body').append(toast);

    setTimeout(function () {
        $('#toast').fadeOut(300, function () { $(this).remove(); });
    }, duration);
}

/**
 * 格式化日期
 * @param {string} dateStr - ISO 日期字串
 */
function formatDate(dateStr) {
    if (!dateStr) return '-';
    var d = new Date(dateStr);
    var y = d.getFullYear();
    var m = String(d.getMonth() + 1).padStart(2, '0');
    var day = String(d.getDate()).padStart(2, '0');
    return y + '-' + m + '-' + day;
}

/**
 * 格式化薪資（加千分位）
 * @param {number} salary
 */
function formatSalary(salary) {
    if (!salary && salary !== 0) return '-';
    return 'NT$ ' + Number(salary).toLocaleString();
}
