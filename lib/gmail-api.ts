import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_STRAPI_URL;
const TOKEN = process.env.STRAPI_API_TOKEN;

export const checkEmails = async () => {
  const res = await axios.post(
    `${API_URL}/api/gmail/check-emails`,
    {},
    { headers: { Authorization: `Bearer ${TOKEN}` } }
  );
  return res.data;
};

export const getGmailStatus = async () => {
  const res = await axios.get(`${API_URL}/api/gmail/status`, {
    headers: { Authorization: `Bearer ${TOKEN}` },
  });
  return res.data;
};

export const setupGmail = async () => {
  const res = await axios.post(
    `${API_URL}/api/gmail/setup`,
    { action: 'setup_webhook' },
    { headers: { Authorization: `Bearer ${TOKEN}` } }
  );
  return res.data;
};
