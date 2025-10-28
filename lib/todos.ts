import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_STRAPI_URL;
const TOKEN = process.env.NEXT_PUBLIC_STRAPI_API_TOKEN;

// Tüm Task-itemları çek
export const getTodos = async () => {
  const res = await axios.get(`${API_URL}/api/task-items?populate=*`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  return res.data.data;
};

// Todo durumu güncelle
export const updateTodoStatus = async (id: number, statustodo: string) => {
  const res = await axios.put(`${API_URL}/api/task-items/${id}`, {
    data: { statustodo },
  }, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  return res.data.data;
};

// Yeni Todo oluştur
export const createTodo = async (todo: {
  title: string;
  description?: string;
  statustodo?: string;
  priority?: string;
  dueDate?: string;
  completedAt?: string;
  progress?: number;
  category?: string;
}) => {
  const res = await axios.post(`${API_URL}/api/task-items`, {
    data: todo,
  }, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  return res.data.data;
};
