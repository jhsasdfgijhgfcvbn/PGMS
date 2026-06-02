/**
 * Extract a clean error message from any error shape
 * — Axios response errors
 * — Spring Boot validation errors
 * — Network errors
 * — Plain strings
 */
export const getErrorMessage = (err) => {
  // Axios error with response
  if (err?.response) {
    const data = err.response.data;
    // Spring Boot validation: { errors: ["field: msg", ...] }
    if (data?.errors?.length) return data.errors[0];
    // Spring Boot custom: { message: "..." }
    if (typeof data?.message === "string" && data.message) return data.message;
    // Spring Boot 400 string body
    if (typeof data === "string" && data.trim()) return data.trim();
    // HTTP status fallback
    const status = err.response.status;
    if (status === 401) return "Session expired. Please log in again.";
    if (status === 403) return "You don't have permission to do that.";
    if (status === 404) return "Resource not found.";
    if (status === 409) return "A conflict occurred. Check for duplicates.";
    if (status === 500) return "Server error. Please try again.";
    return `Request failed (${status})`;
  }
  // Network error
  if (err?.code === "ERR_NETWORK" || err?.message === "Network Error") {
    return "Network error. Check your connection.";
  }
  // Abort
  if (err?.name === "CanceledError" || err?.name === "AbortError") return "";
  // Plain string
  if (typeof err === "string") return err;
  // Fallback
  return err?.message ?? "Something went wrong.";
};
