const sendEmail = async (options) => {
  const apiKey = process.env.RESEND_API_KEY;
  const from =
    process.env.EMAIL_FROM ||
    (process.env.EMAIL_USER
      ? `Travel Office System <${process.env.EMAIL_USER}>`
      : 'Travel Office System <onboarding@resend.dev>');

  if (!apiKey) {
    throw new Error('RESEND_API_KEY is not configured');
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [options.email],
      subject: options.subject,
      text: options.message,
      html: options.html,
    }),
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const message = data?.message || `HTTP ${response.status}`;
    console.error('Email sending failed:', message);
    throw new Error(message);
  }

  console.log('Email sent successfully:', data.id);
  return data;
};

export default sendEmail;