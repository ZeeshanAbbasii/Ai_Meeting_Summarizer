import axios from "axios";

const BASE = "http://localhost:8000/api";

export const uploadMeeting = async (file) => {
  const form = new FormData();
  form.append("file", file);
  const res = await axios.post(`${BASE}/upload`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
  return res.data;
};

export const getStatus = async (jobId) => {
  const res = await axios.get(`${BASE}/status/${jobId}`);
  return res.data;
};

export const getResult = async (jobId) => {
  const res = await axios.get(`${BASE}/result/${jobId}`);
  return res.data;
};

export const pollUntilDone = (jobId, onStatusChange, intervalMs = 2000) => {
  return new Promise((resolve, reject) => {
    const interval = setInterval(async () => {
      try {
        const { status, error } = await getStatus(jobId);
        onStatusChange(status);
        if (status === "done") {
          clearInterval(interval);
          const result = await getResult(jobId);
          resolve(result);
        } else if (status === "failed") {
          clearInterval(interval);
          reject(new Error(error || "Pipeline failed"));
        }
      } catch (err) {
        clearInterval(interval);
        reject(err);
      }
    }, intervalMs);
  });
};
