export interface EmailData {
  to: string | string[];
  subject: string;
  html: string;
  text?: string;
}

export async function sendEmail(emailData: EmailData): Promise<boolean> {
  try {
    const token = typeof window !== 'undefined' ? localStorage.getItem('jwt') : null;
    
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };
    
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    // Strapi'nin email endpoint'ine gönder
    const response = await fetch('http://localhost:1337/api/email', {
      method: 'POST',
      headers: headers,
      body: JSON.stringify({
        to: Array.isArray(emailData.to) ? emailData.to.join(',') : emailData.to,
        subject: emailData.subject,
        html: emailData.html,
        text: emailData.text || emailData.html.replace(/<[^>]*>/g, ''),
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Email sending failed:', errorText);
      return false;
    }

    console.log('Email sent successfully');
    return true;
  } catch (error) {
    console.error('Error sending email:', error);
    return false;
  }
}

// Ticket reply için özel email fonksiyonu
export async function sendTicketReplyEmail(
  to: string[],
  ticketNumber: string,
  ticketTitle: string,
  replyContent: string,
  replyAuthor: string,
  attachments?: File[]
): Promise<boolean> {
  const htmlContent = `
    <!DOCTYPE html>
    <html>
    <head>
      <meta charset="utf-8">
      <style>
        body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; }
        .container { max-width: 600px; margin: 0 auto; padding: 20px; }
        .header { background: #3B82F6; color: white; padding: 20px; border-radius: 8px 8px 0 0; }
        .content { background: #f9f9f9; padding: 20px; border-radius: 0 0 8px 8px; }
        .ticket-info { background: white; padding: 15px; border-left: 4px solid #3B82F6; margin: 15px 0; }
        .reply-content { background: white; padding: 15px; border: 1px solid #e1e5e9; border-radius: 4px; margin: 15px 0; }
        .footer { margin-top: 20px; padding-top: 20px; border-top: 1px solid #e1e5e9; color: #666; font-size: 12px; }
      </style>
    </head>
    <body>
      <div class="container">
        <div class="header">
          <h1>Ticket Yanıtı</h1>
          <p>Ticket Numaranız: <strong>${ticketNumber}</strong></p>
        </div>
        <div class="content">
          <div class="ticket-info">
            <h3>${ticketTitle}</h3>
            <p><strong>Yanıtlayan:</strong> ${replyAuthor}</p>
            <p><strong>Tarih:</strong> ${new Date().toLocaleString('tr-TR')}</p>
          </div>
          <div class="reply-content">
            ${replyContent.replace(/\n/g, '<br>')}
          </div>
          <div class="footer">
            <p>Bu email otomatik olarak gönderilmiştir. Lütfen doğrudan bu email üzerinden yanıt vermeyin.</p>
            <p>Ticket'ınızı görüntülemek için sisteme giriş yapabilirsiniz.</p>
          </div>
        </div>
      </div>
    </body>
    </html>
  `;

  return await sendEmail({
    to: to,
    subject: `Yanıt: ${ticketTitle} (${ticketNumber})`,
    html: htmlContent,
    text: `Ticket Yanıtı\n\nTicket: ${ticketNumber} - ${ticketTitle}\nYanıtlayan: ${replyAuthor}\nTarih: ${new Date().toLocaleString('tr-TR')}\n\nİçerik:\n${replyContent}\n\nBu email otomatik olarak gönderilmiştir. Lütfen doğrudan bu email üzerinden yanıt vermeyin.`
  });
}