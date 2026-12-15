import * as mod from "zod/v4";
import { n as nullToEmptyString } from "./helpers_ByppY79C.mjs";
import { l as fetchStateSymbol } from "./server_f3zCLX0j.mjs";
import { C as ActionCalledFromServerError, x as AstroError } from "./remote_D08uuBBw.mjs";
import { M as createGetActionPath, i as getAction, j as createActionsProxy, t as defineAction } from "./server_CYW-opW9.mjs";
createGetActionPath({
	baseUrl: "/",
	shouldAppendTrailingSlash: true
});
createActionsProxy({ handleAction: async (param, path, context) => {
	const state = context ? Reflect.get(context, fetchStateSymbol) : void 0;
	if (!state) throw new AstroError(ActionCalledFromServerError);
	const action = await getAction(state.manifest, path);
	if (!action) throw new Error(`Action not found: ${path}`);
	return action.bind(context)(param);
} });
// src/actions/index.ts
var server = { contact: { sendWhatsApp: defineAction({
	accept: "form",
	input: mod.object({
		name: mod.preprocess(nullToEmptyString, mod.string().min(1, { message: "El nombre es requerido" })),
		email: mod.preprocess(nullToEmptyString, mod.string().min(1, { message: "El email es requerido" }).email()),
		subject: mod.preprocess(nullToEmptyString, mod.string().min(1, { message: "El asunto es requerido" })),
		message: mod.preprocess(nullToEmptyString, mod.string().trim().min(1, { message: "El mensaje es requerido" }))
	}),
	handler: async (input) => {
		const url = new URL("https://api.whatsapp.com/send");
		url.searchParams.set("phone", "5215582802149");
		url.searchParams.set("text", [
			`Nombre:\r\n${input.name}`,
			`Email:\r\n${input.email}`,
			`Asunto:\r\n${input.subject}`,
			`Mensaje:\r\n${input.message}`
		].join("\r\n\r\n"));
		return {
			error: false,
			message: "Abriendo WhatsApp...",
			url: url.toString()
		};
	}
}) } };
export { server };
