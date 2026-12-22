import nodemailer from 'nodemailer';

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_FROM } = process.env;
const port = Number(SMTP_PORT);

const transport = SMTP_HOST && SMTP_FROM && SMTP_USER && SMTP_PASS &&
  Number.isInteger(port) && port > 0 && port <= 65535
  ? nodemailer.createTransport({
      host: SMTP_HOST,
      port,
      secure: port === 465,
      requireTLS: port !== 465,
      auth: { user: SMTP_USER, pass: SMTP_PASS },
      connectionTimeout: 10000,
      socketTimeout: 20000,
    })
  : null;

export const mailReady = Boolean(transport);

export async function sendCode(email: string, otp: string) {
  if (!transport) throw new Error('Email unavailable');
  await transport.sendMail({
    from: SMTP_FROM,
    to: email,
    subject: 'Your NewsCanvas sign-in code',
    html: `<p>Your NewsCanvas code is</p>
      <p><strong>${otp}</strong></p>
      <p>It expires in five minutes.</p>
      <p>Do not share this code.</p>`,
    text: `Your NewsCanvas code is ${otp}. It expires in five minutes. Do not share this code.`,
  });
}
