package com.example.employee.model;

/**
 * 統一 API 回應格式
 * 
 * 範例：
 *   ApiResponse.success(data)
 *   ApiResponse.error("查無資料")
 */
public class ApiResponse<T> {

    private boolean success;
    private String message;
    private T data;
    private int total;

    // ===================== 靜態工廠方法 =====================

    public static <T> ApiResponse<T> success(T data) {
        ApiResponse<T> res = new ApiResponse<>();
        res.success = true;
        res.message = "操作成功";
        res.data = data;
        return res;
    }

    public static <T> ApiResponse<T> success(T data, int total) {
        ApiResponse<T> res = success(data);
        res.total = total;
        return res;
    }

    public static <T> ApiResponse<T> error(String message) {
        ApiResponse<T> res = new ApiResponse<>();
        res.success = false;
        res.message = message;
        return res;
    }

    // ===================== Getters & Setters =====================

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }

    public String getMessage() { return message; }
    public void setMessage(String message) { this.message = message; }

    public T getData() { return data; }
    public void setData(T data) { this.data = data; }

    public int getTotal() { return total; }
    public void setTotal(int total) { this.total = total; }
}
