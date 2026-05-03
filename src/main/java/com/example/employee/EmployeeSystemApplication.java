package com.example.employee;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

/**
 * 員工管理系統 - Spring Boot 啟動類別
 * 
 * 技術棧：Spring Boot 2.7 + Spring MVC + MyBatis + H2(開發)/Oracle(正式)
 */
@SpringBootApplication
public class EmployeeSystemApplication {

    public static void main(String[] args) {
        SpringApplication.run(EmployeeSystemApplication.class, args);
    }
}
