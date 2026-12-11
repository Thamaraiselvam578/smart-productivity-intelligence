
import nodemailer from "nodemailer"
import path from "path"

export const sendMail = async ({ email, body, subject }: { email: string, body: string, subject: string }) => {
    try {
        const transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: process.env.SMTP_EMAIL,
                pass: process.env.SMTP_APP_PASSWORD,
            },
        });

        const mailOptions = {
            from: process.env.SMTP_EMAIL,
            to: email,
            subject: subject,
            html: body,
            attachments: [
                {
                    filename: 'logo.png',
                    path: path.join(process.cwd(), 'public', 'images', 'logo.png'),
                    cid: 'logo-id',
                },
            ],
        };

        await transporter.sendMail(mailOptions);

    } catch (error) {
        console.error('error: ', error);
    }
}