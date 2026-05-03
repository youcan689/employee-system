/**
 * employee.js - 員工管理頁面 jQuery 邏輯
 *
 * 主要功能：
 *  1. 頁面載入時取得員工列表 (AJAX GET)
 *  2. 搜尋功能
 *  3. 新增員工 (AJAX POST)
 *  4. 編輯員工 (AJAX PUT)
 *  5. 刪除員工 (AJAX DELETE)
 *  6. Modal 開關控制
 */

$(function () {

    // ============================================================
    // 頁面初始化
    // ============================================================
    loadEmployees();

    // ============================================================
    // 搜尋功能
    // ============================================================
    $('#btnSearch').on('click', function () {
        loadEmployees();
    });

    // Enter 鍵觸發搜尋
    $('#searchKeyword').on('keypress', function (e) {
        if (e.which === 13) loadEmployees();
    });

    // 重置按鈕
    $('#btnReset').on('click', function () {
        $('#searchKeyword').val('');
        $('#searchDept').val('');
        loadEmployees();
    });

    // ============================================================
    // 新增員工 Modal
    // ============================================================
    $('#btnAdd').on('click', function () {
        openModal('add');
    });

    // 關閉 Modal
    $('#closeModal, #btnCancel, .modal-backdrop').on('click', function (e) {
        if ($(e.target).is('.modal-backdrop') || $(e.target).is('#closeModal') || $(e.target).is('#btnCancel')) {
            closeModal();
        }
    });

    // ============================================================
    // 儲存（新增或修改）
    // ============================================================
    $('#btnSave').on('click', function () {
        saveEmployee();
    });

    // ============================================================
    // 函式：載入員工列表
    // ============================================================
    function loadEmployees() {
        var keyword = $('#searchKeyword').val().trim();
        var deptId  = $('#searchDept').val();

        $('#loadingOverlay').show();
        $('#employeeBody').empty();

        $.ajax({
            url: '/api/employees',
            type: 'GET',
            data: { keyword: keyword, deptId: deptId },
            success: function (res) {
                $('#loadingOverlay').hide();
                if (res.success) {
                    renderTable(res.data);
                    $('#totalCount').text('共 ' + res.total + ' 筆');
                } else {
                    showToast(res.message, 'error');
                }
            }
        });
    }

    // ============================================================
    // 函式：渲染表格
    // ============================================================
    function renderTable(employees) {
        var tbody = $('#employeeBody');
        tbody.empty();

        if (!employees || employees.length === 0) {
            tbody.append('<tr><td colspan="9" style="text-align:center;color:#64748b;padding:2rem;">查無資料</td></tr>');
            return;
        }

        $.each(employees, function (idx, emp) {
            var statusBadge = emp.status === 'ACTIVE'
                ? '<span class="badge-status active">在職</span>'
                : '<span class="badge-status inactive">離職</span>';

            var row = '<tr>' +
                '<td><span class="badge">' + emp.empId + '</span></td>' +
                '<td><strong>' + emp.empName + '</strong></td>' +
                '<td>' + (emp.deptName || emp.deptId) + '</td>' +
                '<td>' + (emp.position || '-') + '</td>' +
                '<td>' + (emp.email || '-') + '</td>' +
                '<td>' + formatSalary(emp.salary) + '</td>' +
                '<td>' + formatDate(emp.hireDate) + '</td>' +
                '<td>' + statusBadge + '</td>' +
                '<td>' +
                    '<div class="btn-group">' +
                        '<button class="btn btn-sm btn-secondary btn-edit" ' +
                                'data-id="' + emp.empId + '">✏️ 編輯</button>' +
                        '<button class="btn btn-sm btn-danger btn-delete" ' +
                                'data-id="' + emp.empId + '" ' +
                                'data-name="' + emp.empName + '">🗑️ 刪除</button>' +
                    '</div>' +
                '</td>' +
                '</tr>';

            tbody.append(row);
        });

        // 綁定編輯按鈕（動態元素需在此綁定）
        $('.btn-edit').on('click', function () {
            var empId = $(this).data('id');
            openModal('edit', empId);
        });

        // 綁定刪除按鈕
        $('.btn-delete').on('click', function () {
            var empId  = $(this).data('id');
            var name   = $(this).data('name');
            if (confirm('確定要刪除員工「' + name + '」嗎？\n此操作為邏輯刪除，資料不會被永久移除。')) {
                deleteEmployee(empId);
            }
        });
    }

    // ============================================================
    // 函式：開啟 Modal
    // ============================================================
    function openModal(mode, empId) {
        // 清空表單
        $('#empForm')[0].reset();
        $('#formError').hide();

        if (mode === 'add') {
            $('#modalTitle').text('新增員工');
            $('#editMode').val('add');
            $('#empId').prop('disabled', false);
        } else {
            $('#modalTitle').text('編輯員工');
            $('#editMode').val('edit');
            $('#empId').prop('disabled', true); // 編輯時不可改 ID

            // 載入員工資料
            $.ajax({
                url: '/api/employees/' + empId,
                type: 'GET',
                success: function (res) {
                    if (res.success) {
                        var emp = res.data;
                        $('#empId').val(emp.empId);
                        $('#empName').val(emp.empName);
                        $('#deptId').val(emp.deptId);
                        $('#position').val(emp.position);
                        $('#email').val(emp.email);
                        $('#phone').val(emp.phone);
                        $('#salary').val(emp.salary);
                        if (emp.hireDate) {
                            // 格式化為 yyyy-MM-dd
                            $('#hireDate').val(formatDate(emp.hireDate));
                        }
                    }
                }
            });
        }

        $('#empModal').fadeIn(200);
    }

    // ============================================================
    // 函式：關閉 Modal
    // ============================================================
    function closeModal() {
        $('#empModal').fadeOut(200);
    }

    // ============================================================
    // 函式：儲存員工
    // ============================================================
    function saveEmployee() {
        var mode = $('#editMode').val();

        // 前端驗證
        var empId   = $('#empId').val().trim();
        var empName = $('#empName').val().trim();
        var deptId  = $('#deptId').val();

        if (!empId) {
            showFormError('員工編號不可為空');
            return;
        }
        if (!empName) {
            showFormError('員工姓名不可為空');
            return;
        }
        if (!deptId) {
            showFormError('請選擇部門');
            return;
        }

        // 組合請求資料
        var data = {
            empId:    empId,
            empName:  empName,
            deptId:   deptId,
            position: $('#position').val().trim(),
            email:    $('#email').val().trim(),
            phone:    $('#phone').val().trim(),
            salary:   $('#salary').val() ? parseFloat($('#salary').val()) : null,
            hireDate: $('#hireDate').val() || null
        };

        var url    = mode === 'add' ? '/api/employees' : '/api/employees/' + empId;
        var method = mode === 'add' ? 'POST' : 'PUT';

        $('#btnSave').prop('disabled', true).text('儲存中...');

        $.ajax({
            url: url,
            type: method,
            contentType: 'application/json',
            data: JSON.stringify(data),
            success: function (res) {
                $('#btnSave').prop('disabled', false).text('儲存');
                if (res.success) {
                    closeModal();
                    showToast(res.message, 'success');
                    loadEmployees();
                } else {
                    showFormError(res.message);
                }
            },
            error: function () {
                $('#btnSave').prop('disabled', false).text('儲存');
            }
        });
    }

    // ============================================================
    // 函式：刪除員工
    // ============================================================
    function deleteEmployee(empId) {
        $.ajax({
            url: '/api/employees/' + empId,
            type: 'DELETE',
            success: function (res) {
                if (res.success) {
                    showToast(res.message, 'success');
                    loadEmployees();
                } else {
                    showToast(res.message, 'error');
                }
            }
        });
    }

    // ============================================================
    // 函式：顯示表單錯誤
    // ============================================================
    function showFormError(msg) {
        $('#formError').text(msg).fadeIn();
    }

});
