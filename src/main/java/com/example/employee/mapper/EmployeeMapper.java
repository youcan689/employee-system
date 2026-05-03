package com.example.employee.mapper;

import com.example.employee.model.Employee;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Param;

import java.util.List;

/**
 * 員工 Mapper 介面 (MyBatis)
 * 
 * SQL 定義位於: resources/mapper/EmployeeMapper.xml
 */
@Mapper
public interface EmployeeMapper {

    /**
     * 查詢所有員工（含部門名稱 JOIN）
     */
    List<Employee> findAll();

    /**
     * 依條件模糊查詢（支援姓名/部門/職稱）
     */
    List<Employee> search(@Param("keyword") String keyword,
                          @Param("deptId") String deptId,
                          @Param("status") String status);

    /**
     * 依員工編號查詢
     */
    Employee findById(@Param("empId") String empId);

    /**
     * 新增員工
     */
    int insert(Employee employee);

    /**
     * 更新員工資料
     */
    int update(Employee employee);

    /**
     * 刪除員工（邏輯刪除，更新 STATUS = 'INACTIVE'）
     */
    int deleteById(@Param("empId") String empId);

    /**
     * 統計各部門人數（用於首頁統計圖表）
     */
    List<java.util.Map<String, Object>> countByDept();

    /**
     * 查詢總人數
     */
    int countAll();
}
