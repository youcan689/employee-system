package com.example.employee.service;

import com.example.employee.model.Employee;
import java.util.List;
import java.util.Map;

/**
 * 員工服務介面（Service Layer）
 */
public interface EmployeeService {

    List<Employee> findAll();

    List<Employee> search(String keyword, String deptId, String status);

    Employee findById(String empId);

    boolean addEmployee(Employee employee);

    boolean updateEmployee(Employee employee);

    boolean deleteEmployee(String empId);

    List<Map<String, Object>> getStats();

    int countAll();
}
