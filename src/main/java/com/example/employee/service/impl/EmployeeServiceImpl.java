package com.example.employee.service.impl;

import com.example.employee.mapper.EmployeeMapper;
import com.example.employee.model.Employee;
import com.example.employee.service.EmployeeService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

/**
 * 員工服務實作（Service Implementation）
 *
 * 重點：
 *  - @Service  : 標記為 Spring Bean，由 Spring 管理
 *  - @Transactional : 確保資料一致性，發生例外時自動 Rollback
 *  - 所有業務邏輯在此處理，Controller 只負責 HTTP 請求/回應
 */
@Service
public class EmployeeServiceImpl implements EmployeeService {

    private static final Logger logger = LoggerFactory.getLogger(EmployeeServiceImpl.class);

    @Autowired
    private EmployeeMapper employeeMapper;

    @Override
    public List<Employee> findAll() {
        logger.info("查詢所有員工");
        return employeeMapper.findAll();
    }

    @Override
    public List<Employee> search(String keyword, String deptId, String status) {
        logger.info("搜尋員工 keyword={}, deptId={}, status={}", keyword, deptId, status);
        return employeeMapper.search(keyword, deptId, status);
    }

    @Override
    public Employee findById(String empId) {
        logger.info("查詢員工 empId={}", empId);
        return employeeMapper.findById(empId);
    }

    @Override
    @Transactional
    public boolean addEmployee(Employee employee) {
        try {
            int rows = employeeMapper.insert(employee);
            logger.info("新增員工成功: {}", employee.getEmpId());
            return rows > 0;
        } catch (Exception e) {
            logger.error("新增員工失敗: {}", e.getMessage(), e);
            throw new RuntimeException("新增員工失敗: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public boolean updateEmployee(Employee employee) {
        try {
            int rows = employeeMapper.update(employee);
            logger.info("更新員工成功: {}", employee.getEmpId());
            return rows > 0;
        } catch (Exception e) {
            logger.error("更新員工失敗: {}", e.getMessage(), e);
            throw new RuntimeException("更新員工失敗: " + e.getMessage());
        }
    }

    @Override
    @Transactional
    public boolean deleteEmployee(String empId) {
        try {
            int rows = employeeMapper.deleteById(empId);
            logger.info("刪除員工成功: {}", empId);
            return rows > 0;
        } catch (Exception e) {
            logger.error("刪除員工失敗: {}", e.getMessage(), e);
            throw new RuntimeException("刪除員工失敗: " + e.getMessage());
        }
    }

    @Override
    public List<Map<String, Object>> getStats() {
        List<Map<String, Object>> raw = employeeMapper.countByDept();
        // H2 returns uppercase keys; normalize to camelCase for template compatibility
        List<Map<String, Object>> result = new java.util.ArrayList<>();
        for (Map<String, Object> row : raw) {
            Map<String, Object> norm = new java.util.LinkedHashMap<>();
            row.forEach((k, v) -> {
                // "DEPTNAME" or "deptName" -> always put both forms
                norm.put(k, v);
                norm.put(k.toLowerCase(), v);
                // also put camelCase versions
                if (k.equalsIgnoreCase("deptName") || k.equals("DEPTNAME")) {
                    norm.put("deptName", v);
                }
                if (k.equalsIgnoreCase("empCount") || k.equals("EMPCOUNT")) {
                    norm.put("empCount", v);
                }
            });
            result.add(norm);
        }
        return result;
    }

    @Override
    public int countAll() {
        return employeeMapper.countAll();
    }
}
