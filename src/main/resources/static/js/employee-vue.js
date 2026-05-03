/**
 * employee-vue.js — 員工管理系統 Vue 3 版本
 *
 * ╔═══════════════════════════════════════════════════════╗
 * ║  給程式小白的說明：                                   ║
 * ║  這個檔案用 Vue 3 替換原本的 jQuery 寫法              ║
 * ║  後端 Spring Boot API 完全不動，只是前端換個寫法而已  ║
 * ╚═══════════════════════════════════════════════════════╝
 *
 * 資料夾位置：src/main/resources/static/js/employee-vue.js
 */

// ============================================================
// Vue 3 CDN 方式：從全域取出需要的工具函式
// 就像從工具箱拿出你要用的工具一樣
// ============================================================
const { createApp, ref, onMounted } = Vue;
//       ↑建立應用  ↑建資料盒子  ↑頁面載入完成時執行

// ============================================================
// 建立 Vue 3 應用程式
// createApp({ ... }) 裡面就是你的整個應用邏輯
// ============================================================
const app = createApp({

    // ──────────────────────────────────────────────────────
    // setup() 是 Vue 3 的核心：所有「資料」和「函式」都在這裡定義
    // 就像你的 HTML 和 JS 的「大腦」
    // ──────────────────────────────────────────────────────
    setup() {

        // ============================================================
        // 【資料區】用 ref() 定義所有需要的變數
        //   ref(初始值) → 建立一個 Vue「響應式」變數
        //   在 JS 裡存取時要加 .value，在 HTML 裡不用加
        // ============================================================

        // 員工列表（陣列，初始為空）
        const employees = ref([]);

        // 部門清單（從 Thymeleaf 傳進來的，見 HTML 底部的 <script th:inline>）
        const departments = ref(DEPARTMENTS || []);

        // 搜尋條件
        const searchKeyword = ref('');
        const searchDept    = ref('');

        // 總筆數
        const totalCount = ref(0);

        // 載入中狀態（true = 顯示「載入中」）
        const loading = ref(false);

        // Modal 控制
        const showModal  = ref(false);
        const modalTitle = ref('新增員工');
        const editMode   = ref('add');   // 'add' 或 'edit'
        const saving     = ref(false);   // 儲存中狀態

        // 表單資料（每個欄位對應一個輸入框）
        // 用物件包起來，方便一次重置
        const form = ref({
            empId:    '',
            empName:  '',
            deptId:   '',
            position: '',
            email:    '',
            phone:    '',
            salary:   null,
            hireDate: ''
        });

        // 表單錯誤訊息（空字串 = 沒有錯誤）
        const formError = ref('');

        // Toast 通知
        const toast = ref({
            show:    false,
            message: '',
            type:    'success'   // 'success' 或 'error'
        });

        // ============================================================
        // 【工具函式區】格式化用的小工具
        // ============================================================

        /**
         * 格式化薪資（加千分位）
         * 例：50000 → "NT$ 50,000"
         */
        function formatSalary(salary) {
            if (salary === null || salary === undefined) return '-';
            return 'NT$ ' + Number(salary).toLocaleString();
        }

        /**
         * 格式化日期
         * 例："2020-05-01T00:00:00" → "2020-05-01"
         */
        function formatDate(dateStr) {
            if (!dateStr) return '-';
            const d = new Date(dateStr);
            const y = d.getFullYear();
            const m = String(d.getMonth() + 1).padStart(2, '0'); // 月份要 +1
            const day = String(d.getDate()).padStart(2, '0');
            return `${y}-${m}-${day}`;  // 樣板字符串，反引號包起來
        }

        // ============================================================
        // 【Toast 通知函式】顯示右下角的提示訊息
        // ============================================================
        function showToast(message, type = 'success') {
            toast.value.message = message;
            toast.value.type    = type;
            toast.value.show    = true;

            // 3 秒後自動消失
            setTimeout(() => {
                toast.value.show = false;
            }, 3000);
        }

        // ============================================================
        // 【主要功能 1】載入員工列表
        //   向後端發 GET 請求：GET /api/employees?keyword=...&deptId=...
        // ============================================================
        async function loadEmployees() {
            // async/await 是現代 JS 處理非同步（等待結果）的方式
            // 比 jQuery 的 callback 函式更容易讀懂

            loading.value = true;   // 顯示「載入中」
            employees.value = [];   // 清空舊資料

            try {
                // 組合查詢參數
                // encodeURIComponent 防止中文字造成 URL 問題
                const params = new URLSearchParams({
                    keyword: searchKeyword.value,
                    deptId:  searchDept.value
                });

                // fetch 是瀏覽器內建的 API 請求工具（不需要 jQuery 或 axios）
                // await 表示「等這一行完成再往下走」
                const response = await fetch(`/api/employees?${params}`);
                const res      = await response.json();  // 把回應轉成 JS 物件

                if (res.success) {
                    employees.value  = res.data;   // 資料更新，HTML 自動刷新！
                    totalCount.value = res.total;
                } else {
                    showToast(res.message, 'error');
                }
            } catch (err) {
                // try/catch 捕捉錯誤，例如網路斷線
                showToast('系統錯誤，請稍後再試', 'error');
                console.error('loadEmployees error:', err);
            } finally {
                // finally 不管成功或失敗都會執行
                loading.value = false;  // 隱藏「載入中」
            }
        }

        // ============================================================
        // 【主要功能 2】重置搜尋
        // ============================================================
        function resetSearch() {
            searchKeyword.value = '';  // 清空搜尋框
            searchDept.value    = '';  // 重置部門選擇
            loadEmployees();           // 重新載入全部
        }

        // ============================================================
        // 【主要功能 3】開啟 Modal（新增 或 編輯）
        // ============================================================
        async function openModal(mode, empId = null) {
            editMode.value  = mode;
            formError.value = '';

            // 重置表單（清空所有欄位）
            form.value = {
                empId:    '',
                empName:  '',
                deptId:   '',
                position: '',
                email:    '',
                phone:    '',
                salary:   null,
                hireDate: ''
            };

            if (mode === 'add') {
                modalTitle.value = '新增員工';
            } else {
                // 編輯模式：從後端取得這個員工的資料
                modalTitle.value = '編輯員工';

                try {
                    const response = await fetch(`/api/employees/${empId}`);
                    const res      = await response.json();

                    if (res.success) {
                        const emp = res.data;
                        // 把員工資料填入表單（v-model 會自動更新輸入框）
                        form.value = {
                            empId:    emp.empId,
                            empName:  emp.empName,
                            deptId:   emp.deptId,
                            position: emp.position || '',
                            email:    emp.email    || '',
                            phone:    emp.phone    || '',
                            salary:   emp.salary,
                            hireDate: emp.hireDate ? formatDate(emp.hireDate) : ''
                        };
                    }
                } catch (err) {
                    showToast('載入員工資料失敗', 'error');
                    console.error('loadEmployee error:', err);
                }
            }

            showModal.value = true;  // 顯示 Modal
        }

        // ============================================================
        // 【主要功能 4】關閉 Modal
        // ============================================================
        function closeModal() {
            showModal.value = false;
        }

        // ============================================================
        // 【主要功能 5】儲存員工（新增 或 修改）
        // ============================================================
        async function saveEmployee() {
            formError.value = '';

            // ── 前端驗證 ──
            if (!form.value.empId.trim()) {
                formError.value = '員工編號不可為空';
                return;
            }
            if (!form.value.empName.trim()) {
                formError.value = '員工姓名不可為空';
                return;
            }
            if (!form.value.deptId) {
                formError.value = '請選擇部門';
                return;
            }

            saving.value = true;  // 禁用「儲存」按鈕，防止重複點擊

            // 決定 URL 和 HTTP 方法
            //   新增 → POST /api/employees
            //   編輯 → PUT  /api/employees/E001
            const url    = editMode.value === 'add'
                ? '/api/employees'
                : `/api/employees/${form.value.empId}`;
            const method = editMode.value === 'add' ? 'POST' : 'PUT';

            try {
                const response = await fetch(url, {
                    method: method,
                    headers: {
                        'Content-Type': 'application/json'  // 告訴後端我們送的是 JSON
                    },
                    body: JSON.stringify(form.value)  // 把 form 物件轉成 JSON 字串
                });
                const res = await response.json();

                if (res.success) {
                    closeModal();
                    showToast(res.message, 'success');
                    loadEmployees();  // 重新載入列表
                } else {
                    formError.value = res.message;
                }
            } catch (err) {
                formError.value = '儲存失敗，請稍後再試';
                console.error('saveEmployee error:', err);
            } finally {
                saving.value = false;  // 恢復「儲存」按鈕
            }
        }

        // ============================================================
        // 【主要功能 6】刪除員工
        // ============================================================
        async function deleteEmployee(empId, empName) {
            if (!confirm(`確定要刪除員工「${empName}」嗎？\n此操作為邏輯刪除，資料不會被永久移除。`)) {
                return;  // 使用者按「取消」就停止
            }

            try {
                const response = await fetch(`/api/employees/${empId}`, {
                    method: 'DELETE'
                });
                const res = await response.json();

                if (res.success) {
                    showToast(res.message, 'success');
                    loadEmployees();  // 刪除後重新載入
                } else {
                    showToast(res.message, 'error');
                }
            } catch (err) {
                showToast('刪除失敗，請稍後再試', 'error');
                console.error('deleteEmployee error:', err);
            }
        }

        // ============================================================
        // onMounted：頁面「掛載完成」後自動執行
        // 等同於 jQuery 的 $(function() { ... })
        // ============================================================
        onMounted(() => {
            loadEmployees();  // 進頁面就自動載入員工列表
        });

        // ============================================================
        // 【重要】return：把資料和函式「暴露」給 HTML 模板使用
        //   只有 return 裡列出來的，HTML 才能用 {{ }} 或 v-model 存取
        // ============================================================
        return {
            // 資料
            employees,
            departments,
            searchKeyword,
            searchDept,
            totalCount,
            loading,
            showModal,
            modalTitle,
            editMode,
            saving,
            form,
            formError,
            toast,

            // 函式
            loadEmployees,
            resetSearch,
            openModal,
            closeModal,
            saveEmployee,
            deleteEmployee,
            formatSalary,
            formatDate
        };
    }

});

// ============================================================
// 把 Vue 應用程式「掛載」到 HTML 的 #app 元素上
// 從這一刻起，#app 裡的所有 HTML 都由 Vue 管理
// ============================================================
app.mount('#app');
