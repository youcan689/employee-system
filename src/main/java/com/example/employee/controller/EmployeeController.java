package com.example.employee.controller;

import com.example.employee.mapper.DepartmentMapper;
import com.example.employee.model.ApiResponse;
import com.example.employee.model.Employee;
import com.example.employee.service.EmployeeService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Controller;
import org.springframework.ui.Model;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

/**
 * 員工管理 Controller
 *
 * 兩種端點：
 *  1. @GetMapping("/")         -> 回傳 HTML 頁面 (Thymeleaf)
 *  2. @RestController API      -> 回傳 JSON (RESTful，由 jQuery AJAX 呼叫)
 *
 * URL 規劃：
 *  GET  /                     首頁
 *  GET  /employees            員工列表頁
 *  GET  /api/employees        取得員工列表 JSON
 *  GET  /api/employees/{id}   取得單一員工 JSON
 *  POST /api/employees        新增員工
 *  PUT  /api/employees/{id}   更新員工
 *  DELETE /api/employees/{id} 刪除員工
 *  GET  /api/stats            取得統計資料
 */
@Controller
public class EmployeeController {

    @Autowired
    private EmployeeService employeeService;

    @Autowired
    private DepartmentMapper departmentMapper;

    // ============================================================
    // HTML 頁面端點
    // ============================================================

    /**
     * 首頁 - 統計儀表板
     */
    @GetMapping("/")
    public String index(Model model) {
        model.addAttribute("totalEmp", employeeService.countAll());
        model.addAttribute("deptStats", employeeService.getStats());
        model.addAttribute("departments", departmentMapper.findAll());
        return "index";
    }

    /**
     * 員工管理頁面
     */
    @GetMapping("/employees")
    public String employeePage(Model model) {
        model.addAttribute("departments", departmentMapper.findAll());
        return "employee-list";
    }

    // ============================================================
    // REST API 端點（回傳 JSON 給 jQuery AJAX）
    // ============================================================

    /**
     * 取得員工列表（支援關鍵字搜尋）
     */
    @GetMapping("/api/employees")
    @ResponseBody
    public ApiResponse<List<Employee>> getEmployees(
            @RequestParam(required = false) String keyword,
            @RequestParam(required = false) String deptId,
            @RequestParam(required = false) String status) {
        try {
            List<Employee> list = employeeService.search(keyword, deptId, status);
            return ApiResponse.success(list, list.size());
        } catch (Exception e) {
            return ApiResponse.error("查詢失敗: " + e.getMessage());
        }
    }

    /**
     * 取得單一員工
     */
    @GetMapping("/api/employees/{empId}")
    @ResponseBody
    public ApiResponse<Employee> getEmployee(@PathVariable String empId) {
        Employee emp = employeeService.findById(empId);
        if (emp == null) {
            return ApiResponse.error("查無此員工: " + empId);
        }
        return ApiResponse.success(emp);
    }

    /**
     * 新增員工
     */
    @PostMapping("/api/employees")
    @ResponseBody
    public ApiResponse<String> addEmployee(@RequestBody Employee employee) {
        try {
            // 簡單驗證
            if (employee.getEmpId() == null || employee.getEmpId().isEmpty()) {
                return ApiResponse.error("員工編號不可為空");
            }
            if (employee.getEmpName() == null || employee.getEmpName().isEmpty()) {
                return ApiResponse.error("員工姓名不可為空");
            }
            boolean success = employeeService.addEmployee(employee);
            return success ? ApiResponse.success("新增成功") : ApiResponse.error("新增失敗");
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    /**
     * 更新員工
     */
    @PutMapping("/api/employees/{empId}")
    @ResponseBody
    public ApiResponse<String> updateEmployee(@PathVariable String empId,
                                               @RequestBody Employee employee) {
        try {
            employee.setEmpId(empId);
            boolean success = employeeService.updateEmployee(employee);
            return success ? ApiResponse.success("更新成功") : ApiResponse.error("更新失敗");
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    /**
     * 刪除員工（邏輯刪除）
     */
    @DeleteMapping("/api/employees/{empId}")
    @ResponseBody
    public ApiResponse<String> deleteEmployee(@PathVariable String empId) {
        try {
            boolean success = employeeService.deleteEmployee(empId);
            return success ? ApiResponse.success("刪除成功") : ApiResponse.error("刪除失敗");
        } catch (Exception e) {
            return ApiResponse.error(e.getMessage());
        }
    }

    /**
     * 取得統計資料（各部門人數）
     */
    @GetMapping("/api/stats")
    @ResponseBody
    public ApiResponse<List<Map<String, Object>>> getStats() {
        return ApiResponse.success(employeeService.getStats());
    }
}
