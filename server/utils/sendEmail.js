import nodemailer from 'nodemailer';

export const sendEmail = async (options) => {
  const hasSMTPConfig = 
    process.env.SMTP_HOST && 
    process.env.SMTP_PORT && 
    process.env.SMTP_USER && 
    process.env.SMTP_PASS;

  if (!hasSMTPConfig) {
    console.log('\n========== [MOCK EMAIL OUTBOX] ==========');
    console.log(`Recipients: ${options.email}`);
    console.log(`Subject   : ${options.subject}`);
    console.log('--- Message Snippet ---');
    console.log(options.html.replace(/<[^>]*>/g, ' ').substring(0, 300) + '...');
    console.log('==========================================\n');
    return { mock: true, messageId: 'mock-message-id' };
  }

  const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT, 10),
    secure: process.env.SMTP_SECURE === 'true', // true for 465, false for other ports
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });

  const mailOptions = {
    from: `"${process.env.SMTP_FROM_NAME || 'CareerHub'}" <${process.env.SMTP_FROM_EMAIL || 'noreply@careerhub.com'}>`,
    to: options.email,
    subject: options.subject,
    html: options.html,
  };

  try {
    const info = await transporter.sendMail(mailOptions);
    console.log(`Email sent successfully: ${info.messageId}`);
    return info;
  } catch (error) {
    console.error(`Nodemailer Error: ${error.message}`);
    // Return mock success indicator rather than throwing to avoid blocking user flows
    return { error: error.message, mock: true };
  }
};
export default sendEmail;
