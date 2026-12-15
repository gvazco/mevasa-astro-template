import { nullToEmptyString } from "@/helpers";
import { defineAction } from "astro:actions";
import { z } from "astro:schema";
export const contact = {
    sendWhatsApp: defineAction({
        accept: "form",
        input: z.object({
            name: z.preprocess(
                nullToEmptyString,
                z.string().min(1, { message: "El nombre es requerido" }),
            ),
            email: z.preprocess(
                nullToEmptyString,
                z.string().min(1, { message: "El email es requerido" }).email(),
            ),
            subject: z.preprocess(
                nullToEmptyString,
                z.string().min(1, { message: "El asunto es requerido" }),
            ),
            message: z.preprocess(
                nullToEmptyString,
                z.string().trim().min(1, { message: "El mensaje es requerido" }),
            ),
        }),
        handler: async (input) => {
            const url = new URL("https://api.whatsapp.com/send");
            url.searchParams.set("phone", "5215582802149");
            url.searchParams.set(
                "text",
                [
                    `Nombre:\r\n${input.name}`,
                    `Email:\r\n${input.email}`,
                    `Asunto:\r\n${input.subject}`,
                    `Mensaje:\r\n${input.message}`,
                ].join("\r\n\r\n"),
            );

            return {
                error: false,
                message: "Abriendo WhatsApp...",
                url: url.toString(),
            };
        },
    }),
};
