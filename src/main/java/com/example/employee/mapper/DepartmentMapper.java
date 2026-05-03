package com.example.employee.mapper;

import com.example.employee.model.Department;
import org.apache.ibatis.annotations.Mapper;
import org.apache.ibatis.annotations.Select;

import java.util.List;

/**
 * 部門 Mapper 介面 (MyBatis + Annotation 寫法示範)
 */
@Mapper
public interface DepartmentMapper {

    @Select("SELECT DEPT_ID, DEPT_NAME, MANAGER, CREATED_AT FROM DEPARTMENT ORDER BY DEPT_ID")
    List<Department> findAll();

    @Select("SELECT DEPT_ID, DEPT_NAME, MANAGER, CREATED_AT FROM DEPARTMENT WHERE DEPT_ID = #{deptId}")
    Department findById(String deptId);
}
