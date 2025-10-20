import axios from 'axios';
const API_URL = process.env.NEXT_PUBLIC_STRAPI_URL;
const TOKEN = process.env.STRAPI_API_TOKEN;

export const getConversations = async () => {
  const res = await axios.get(`${API_URL}/api/messages`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  return res.data;
};

export const sendMessage = async (conversationId: string, content: string, attachments?: any) => {
  const res = await axios.post(`${API_URL}/api/messages`, {
    data: { conversationId, content, attachments },
  }, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  return res.data;
};
