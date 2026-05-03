package com.example.employee.model;

import com.fasterxml.jackson.annotation.JsonFormat;
import java.util.Date;

/**
 * 部門實體類別 (對應 DEPARTMENT 資料表)
 */
public class Department {

    private String deptId;     // 部門代碼
    private String deptName;   // 部門名稱
    private String manager;    // 主管姓名

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss", timezone = "Asia/Taipei")
    private Date createdAt;

    // ===================== Getters & Setters =====================

    public String getDeptId() { return deptId; }
    public void setDeptId(String deptId) { this.deptId = deptId; }

    public String getDeptName() { return deptName; }
    public void setDeptName(String deptName) { this.deptName = deptName; }

    public String getManager() { return manager; }
    public void setManager(String manager) { this.manager = manager; }

    public Date getCreatedAt() { return createdAt; }
    public void setCreatedAt(Date createdAt) { this.createdAt = createdAt; }
}
