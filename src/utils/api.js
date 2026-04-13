import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8183",
});

// ✅ Attach Basic Auth automatically
api.interceptors.request.use((req) => {
  const auth = localStorage.getItem("auth"); // <-- changed from token

  if (auth) {
    req.headers.Authorization = `Basic ${auth}`; // <-- changed to Basic
  }

  // ✅ Ensure JSON content type for all requests
  if (!req.headers['Content-Type']) {
    req.headers['Content-Type'] = 'application/json';
  }

  return req;
});

export default api;