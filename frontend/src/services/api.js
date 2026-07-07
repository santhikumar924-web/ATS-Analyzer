import axios from "axios";

const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || "http://localhost:5000/api",
  timeout: 60000,
});

export const resumeAPI = {
  upload: (formData) =>
    api.post("/resume/upload", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    }),
  getOne: (id) => api.get(`/resume/${id}`),
};

export const atsAPI = {
  analyze: (data) => api.post("/ats/analyze", data),
  getResult: (id) => api.get(`/ats/result/${id}`),
};

export default api;
