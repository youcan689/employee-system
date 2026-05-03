# 🍳 用廚房比喻搞懂 Spring Boot + Vue 3 全端架構
> **撰寫日期：** 2026年4月25日｜**目標：** 面試前快速理解全端思維 + 電話自介範本

---

## 🧠 一句話理解整個架構

> **Vue 3 = 餐廳的外場服務生（負責接待客人、呈現菜單、收點單）**
> **Spring Boot = 廚房的主廚系統（負責接收訂單、烹調、出菜）**
> **資料庫 = 冰箱 / 食材倉庫（存放所有原料）**

---

## 🍽️ 第一層：整個餐廳是怎麼運作的？

```
客人（使用者瀏覽器）
    ↓ 點菜（發出請求）
外場服務生 → Vue 3（前端）
    ↓ 把點單送進廚房（發出 HTTP API 請求）
廚房主廚系統 → Spring Boot（後端）
    ↓ 去冰箱拿食材（查資料庫）
冰箱 → MySQL / H2 Database
    ↑ 把食材拿回來煮（取得資料後處理邏輯）
    ↑ 把菜送出去（回傳 JSON）
外場服務生把菜端給客人（Vue 渲染畫面）
```

---

## 🏗️ 第二層：Spring Boot 廚房內部分工

> 廚房裡不是只有一個大廚，有分工的！

### 👨‍🍳 Controller — 廚房的「點餐台 / 傳菜口」

```java
@RestController
@RequestMapping("/api/employee")
public class EmployeeController {

    @GetMapping("/list")
    public List<Employee> getList() {
        return employeeService.getAll();
    }
}
```

**比喻：**
- 客人的點單（HTTP Request）從這裡進來
- 它不負責「煮菜」，只負責「接單 → 轉給廚師 → 把菜端出去」
- 就像餐廳的**傳菜員**，只傳不煮

---

### 👨‍🍳 Service — 真正的「主廚」（商業邏輯）

```java
@Service
public class EmployeeService {

    public List<Employee> getAll() {
        // 商業邏輯在這裡：
        // 例如：只回傳在職員工、加上計算薪資、過濾黑名單...
        return employeeMapper.selectAll();
    }
}
```

**比喻：**
- 接到點單後，**主廚**決定怎麼煮、要放什麼料、要不要加辣
- 所有的「商業判斷」都在這裡
- 主廚不自己去冰箱拿東西，他叫**備料員**去

---

### 🗄️ Mapper（MyBatis）— 「備料員 / 採購員」

```xml
<!-- EmployeeMapper.xml -->
<select id="selectAll" resultType="Employee">
    SELECT * FROM employee WHERE status = 'active'
</select>
```

**比喻：**
- 備料員專門負責**去冰箱（資料庫）拿食材**
- 他不管怎麼煮，只管「你叫我拿什麼我就拿什麼」
- MyBatis 的 XML 就是備料員的「工作清單」

---

### 🧊 Database — 「冰箱 / 倉庫」

- 所有的員工資料、歷史紀錄都存在這裡
- 主廚（Service）不直接開冰箱，透過備料員（Mapper）拿

---

### 📦 Entity / Model — 「食材規格書」

```java
public class Employee {
    private Long id;
    private String name;
    private String department;
    private Double salary;
}
```

**比喻：**
- 就像冰箱裡的食材都有標籤：「重量、產地、保存期限」
- Entity 就是定義每筆資料「長什麼樣子」的規格書

---

## 🎭 第三層：Vue 3 外場服務生內部分工

> 服務生也有自己的分工，不是只有一個人！

### 🗂️ App.vue — 「餐廳大廳主管」

```vue
<template>
  <div id="app">
    <router-view />  <!-- 這裡決定現在要顯示哪個區域 -->
  </div>
</template>
```

**比喻：**
- 大廳主管負責決定客人走進來後，**要帶他去哪一區**（哪個頁面）
- 他不直接服務客人，但掌管全局

---

### 📋 Component（元件）— 「各桌的服務員」

```vue
<!-- EmployeeList.vue -->
<template>
  <table>
    <tr v-for="emp in employees" :key="emp.id">
      <td>{{ emp.name }}</td>
      <td>{{ emp.department }}</td>
    </tr>
  </table>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import axios from 'axios'

const employees = ref([])

onMounted(async () => {
  const res = await axios.get('/api/employee/list')
  employees.value = res.data
})
</script>
```

**比喻：**
- 每一個 Vue Component 就像每一桌的**專屬服務員**
- `ref([])` = 服務員手上拿的「空點單本」
- `onMounted` = 客人一坐下來，服務員就**馬上去廚房問今日菜色**
- `v-for` = 把廚房送出來的菜，**一道道端上桌**

---

### 🔄 v-model — 「即時溝通的對講機」

```vue
<input v-model="searchName" placeholder="搜尋員工" />
```

**比喻：**
- v-model 就像服務員和客人之間的**對講機**
- 客人說「我要找叫小明的員工」，服務員手上的點單本**立刻同步更新**
- 不需要客人按「確認」，說完就即時反應 → 這叫**雙向綁定**

---

### 📡 Axios — 「外場服務生打去廚房的電話」

```javascript
// 外場打電話給廚房說：給我員工清單
const res = await axios.get('/api/employee/list')
// 廚房回傳 JSON，服務生把它端上桌
employees.value = res.data
```

**比喻：**
- 外場（Vue）和廚房（Spring Boot）之間靠**電話（HTTP API）溝通**
- Axios 就是那支電話
- `GET` = 打電話問：「現在有什麼菜？」
- `POST` = 打電話說：「幫我加一道新菜！」
- `PUT` = 打電話說：「幫我把三號桌那道菜改一下」
- `DELETE` = 打電話說：「把那道菜取消掉」

---

## 🔁 完整流程：員工查詢的完整旅程

```
1. 客人（使用者）打開瀏覽器，輸入網址

2. 外場大廳主管（App.vue）帶他到正確的桌區（router）

3. 桌區服務員（EmployeeList.vue）一就位就打電話給廚房
   axios.get('/api/employee/list')

4. 廚房傳菜口（EmployeeController）接到電話
   → 叫主廚去查

5. 主廚（EmployeeService）決定查詢邏輯
   → 叫備料員去冰箱拿

6. 備料員（EmployeeMapper）開冰箱（SQL查詢）
   SELECT * FROM employee

7. 冰箱（Database）把食材給備料員

8. 主廚整理後，傳菜口把菜（JSON）送出廚房

9. 服務員接到菜（res.data），v-for 把每道菜端上桌（渲染畫面）

10. 客人看到了！ ✅
```

---

## 🌐 Vue 3 Composition API vs Options API 比喻

| 概念 | Options API（舊） | Composition API（新） | 廚房比喻 |
|------|------|------|------|
| 資料 | `data()` | `ref()` / `reactive()` | 服務員的點單本 |
| 方法 | `methods` | 直接寫 function | 服務員的動作 |
| 生命週期 | `mounted()` | `onMounted()` | 客人剛坐下時做什麼 |
| 計算屬性 | `computed` | `computed()` | 自動幫你加總帳單 |

**為什麼要用 Composition API？**
> 舊版（Options API）像「全能服務員」，什麼都放在一起，小餐廳還好，大了就亂。  
> 新版（Composition API）像「分工合作」，可以把「找員工的邏輯」、「計算薪資的邏輯」分開裝進不同盒子（composable），更容易維護和複用。

---

## 📞 電話面試自我介紹範本

> 以下提供兩個版本：**30秒精簡版** 和 **90秒完整版**

---

### ⚡ 30秒精簡版（對方一接起電話就可以說）

> **適用場景：** 對方說「先簡單介紹一下自己」

```
您好，我叫 [姓名]，謝謝您今天撥冗面試。

我有 [X] 年的 Java 後端開發經驗，
主要技術棧是 Spring Boot、MyBatis、RESTful API，
前端也有 Vue 3 的開發能力，做過完整的前後端整合專案。

我目前完成了一個員工管理系統作品，包含 CRUD 和 API 設計，
對分層架構（Controller-Service-Mapper）有清楚的理解。

我非常期待能加入貴公司，也很希望進一步了解這個職位的需求，謝謝。
```

---

### 📝 90秒完整版（對方給你多點時間時用）

> **適用場景：** 對方說「你先做個完整的自我介紹」

```
您好，我叫 [姓名]，很高興今天有機會和您通話。

【技術背景】
我主要的技術是 Java 全端開發，後端使用 Spring Boot 搭配 MyBatis，
熟悉 RESTful API 設計與 MVC 分層架構；
前端則使用 Vue 3，熟悉 Composition API 和 Axios 串接後端。
資料庫方面，有使用 MySQL 和 H2 的經驗。

【作品展示】
我自主開發了一套「員工管理系統」，完整實作了：
  - Controller / Service / Mapper 三層架構
  - 員工的新增、查詢、修改、刪除（CRUD）
  - 前端 Vue 3 串接後端 RESTful API
  - 整合在 Spring Boot 並成功部署運行

這讓我對整個全端開發流程有了很紮實的理解。

【為什麼應徵這個職位】
我對 [公司名稱] 的 [說明產品或技術特色] 非常感興趣，
我相信我的技術背景能快速上手，也期待在這個環境中持續成長。

謝謝您的時間，期待有機會進一步了解貴公司的需求。
```

---

### 💡 電話面試注意事項

| 情境 | 應對方式 |
|------|----------|
| 對方問「你說的 Spring Boot 跟 Spring 有什麼差別？」| Spring Boot = Spring + 自動配置，不需要寫大量 XML，開箱即用 |
| 對方問「MyBatis 和 JPA 差在哪？」| MyBatis = 你寫 SQL，彈性高；JPA = 自動幫你生成 SQL，開發快但彈性低 |
| 對方問「Vue 和 React 你傾向哪個？」| 可說：「我現在主力是 Vue 3，但我理解 React 的生態，都以解決問題為主」|
| 對方問「薪資期望？」| 「我期望在 [X~X 萬] 之間，但我更重視能學習成長的環境，願意溝通」|
| 對方問「多快能到職？」| 「我目前狀態可以配合貴公司的時程，最快 [X 週] 內可以報到」|

---

### 🎯 面試前 5 分鐘清單

- [ ] 確認對方公司名稱、職位名稱
- [ ] 準備好一張白紙 + 筆（記對方說的重點）
- [ ] 打開你的員工管理系統專案備用（方便回答技術問題）
- [ ] 找一個安靜、網路穩定的地方
- [ ] 深呼吸，想著：「**我是去了解這家公司，不是去考試**」

---

## 📚 快速複習關鍵字對照表

| 技術詞彙 | 廚房比喻 | 一句話說明 |
|----------|----------|------------|
| Controller | 傳菜口 | 接收請求、分派任務、回傳結果 |
| Service | 主廚 | 所有商業邏輯在這裡判斷 |
| Mapper / Repository | 備料員 | 專門負責和資料庫溝通 |
| Entity | 食材規格書 | 定義資料長什麼樣子 |
| Vue Component | 各桌服務員 | 負責一塊 UI 的獨立單元 |
| ref() | 點單本 | 可被 Vue 追蹤的響應式變數 |
| v-model | 對講機 | 畫面和資料的雙向綁定 |
| Axios | 打廚房的電話 | 前端發 HTTP 請求的工具 |
| onMounted | 客人坐下後做的第一件事 | 元件渲染完成後執行的函數 |
| JSON | 菜單回傳格式 | 前後端溝通的資料格式 |
| RESTful API | 電話禮儀規範 | HTTP 請求的設計規範（GET/POST/PUT/DELETE）|

---

*📌 本文件由鷹眼系統整理，結合實際專案經驗製作，適合面試前快速複習。*
