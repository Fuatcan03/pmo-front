// pmo-front/src/pages/test-gmail.tsx
'use client';

import { useState } from 'react';

export default function TestGmail() {
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const fetchEmails = async () => {
    setLoading(true);
    setResult('');
    try {
      const res = await fetch('http://localhost:1337/api/gmail-setting/fetch-mails');
      const data = await res.json();
      if (res.ok) {
        setResult(JSON.stringify(data, null, 2));
      } else {
        setResult('Error: ' + JSON.stringify(data));
      }
    } catch (err) {
      setResult('Error: ' + err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Gmail Fetch Test</h1>
      <button
        onClick={fetchEmails}
        disabled={loading}
        style={{ padding: '0.5rem 1rem', marginBottom: '1rem' }}
      >
        {loading ? 'Fetching...' : 'Fetch Emails'}
      </button>
      <pre>{result}</pre>
    </div>
  );
}
