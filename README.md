# 員工管理系統 Employee Management System

## 技術棧

| 層級 | 技術 |
|------|------|
| 後端框架 | Spring Boot 2.7 + Spring MVC |
| ORM | MyBatis 2.3 (XML Mapper + Annotation) |
| 資料庫 | H2 (開發) / Oracle (正式) |
| 前端 | Thymeleaf + jQuery 3.7 + Vanilla CSS |
| 建構工具 | Maven 3 |
| Java 版本 | Java 11 |

## 如何在 Eclipse 開啟此專案

### 方法一：Maven Import（推薦）

1. 開啟 Eclipse → `File` → `Import`
2. 選擇 `Maven` → `Existing Maven Projects`
3. 選擇此目錄 `d:\oocoding\Practice_Java\employee-system`
4. 點 `Finish`，Eclipse 會自動下載依賴

### 方法二：用 Spring Tool Suite (STS)

STS 是 Eclipse 的延伸版，更適合 Spring Boot：
- 下載：https://spring.io/tools
- 安裝後操作同上，且有 Spring 語法提示

## 如何執行

### 方法一：終端機執行
```bash
cd d:\oocoding\Practice_Java\employee-system
mvn spring-boot:run
```

### 方法二：Eclipse 執行
- 找到 `EmployeeSystemApplication.java`
- 右鍵 → `Run As` → `Spring Boot App`

### 存取網址
- 首頁儀表板：http://localhost:8080
- 員工管理：http://localhost:8080/employees
- H2 資料庫控制台：http://localhost:8080/h2-console

## 專案結構

```
employee-system/
├── pom.xml                          # Maven 依賴設定
└── src/main/
    ├── java/com/example/employee/
    │   ├── EmployeeSystemApplication.java  # 啟動類別
    │   ├── controller/
    │   │   └── EmployeeController.java     # MVC Controller + REST API
    │   ├── service/
    │   │   ├── EmployeeService.java        # Service 介面
    │   │   └── impl/
    │   │       └── EmployeeServiceImpl.java # Service 實作
    │   ├── mapper/
    │   │   ├── EmployeeMapper.java         # MyBatis Mapper 介面
    │   │   └── DepartmentMapper.java       # 部門 Mapper
    │   └── model/
    │       ├── Employee.java               # 員工實體
    │       ├── Department.java             # 部門實體
    │       └── ApiResponse.java            # 統一回應格式
    └── resources/
        ├── application.properties          # 設定檔
        ├── schema.sql                      # DDL（建表）
        ├── data.sql                        # 預設資料
        ├── mapper/
        │   └── EmployeeMapper.xml          # MyBatis XML（動態 SQL）
        ├── templates/
        │   ├── index.html                  # 首頁（Thymeleaf）
        │   └── employee-list.html          # 員工管理頁
        └── static/
            ├── css/main.css               # 樣式表
            └── js/
                ├── main.js                # 工具函式
                └── employee.js            # jQuery CRUD 邏輯
```
