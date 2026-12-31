import { z } from 'zod';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import { m } from '#lib/paraglide/messages.js';

function phone() {
	const error = m.auth_phone();
	return z
		.string({ error })
		.trim()
		.transform((value) =>
			value
				.replace(/[٠-٩۰-۹]/g, (d) => String(d.charCodeAt(0) % 16))
				.replace(/[ ()-]/g, '')
				.replace(/^00963/, '+963')
		)
		.transform((value, ctx) => {
			const number = /^(?:[+]963|0)?[1-9][0-9]{7,8}$/.test(value)
				? parsePhoneNumberFromString(value, 'SY')
				: undefined;
			if (number?.country === 'SY' && number.isValid()) return String(number.number);
			ctx.addIssue({ code: 'custom', message: error });
			return z.NEVER;
		});
}
function password() {
	const error = m.auth_password();
	return z
		.string({ error })
		.min(1, error)
		.refine((value) => value.isWellFormed(), error);
}
function newPasswords() {
	return {
		password: password().refine((value) => {
			const size = Array.from(value).length;
			return size >= 15 && size <= 128;
		}, m.auth_policy()),
		confirmPassword: password()
	};
}
function match() {
	return { message: m.auth_match(), path: ['confirmPassword'] };
}
function matches(data: { password: string; confirmPassword: string }) {
	return data.password === data.confirmPassword;
}
export function signupSchema() {
	return z
		.strictObject(
			{
				name: z.string({ error: m.auth_name() }).trim().min(1, m.auth_name()),
				phone: phone(),
				...newPasswords()
			},
			{ error: m.auth_invalid() }
		)
		.refine(matches, match());
}
export function resetPasswordSchema() {
	return z.strictObject(newPasswords(), { error: m.auth_invalid() }).refine(matches, match());
}
export function loginSchema() {
	return z.strictObject({ phone: phone(), password: password() }, { error: m.auth_invalid() });
}
export function adminLoginSchema() {
	const error = m.auth_username();
	return z.strictObject(
		{
			username: z
				.string({ error })
				.trim()
				.regex(/^[A-Za-z][A-Za-z0-9._-]{2,63}$/, error)
				.toLowerCase(),
			password: password()
		},
		{ error: m.auth_invalid() }
	);
}
export const profileSchema = z.strictObject({ id: z.uuid(), name: z.string().trim().min(1) });
export type Profile = z.output<typeof profileSchema>;
export type SignupSchema = ReturnType<typeof signupSchema>;
export type SignupInput = z.input<SignupSchema>;
export type SignupData = z.output<SignupSchema>;
export type LoginSchema = ReturnType<typeof loginSchema>;
export type LoginInput = z.input<LoginSchema>;
export type LoginData = z.output<LoginSchema>;
export type AdminLoginSchema = ReturnType<typeof adminLoginSchema>;
export type AdminLoginInput = z.input<AdminLoginSchema>;
export type AdminLoginData = z.output<AdminLoginSchema>;
export type ResetPasswordSchema = ReturnType<typeof resetPasswordSchema>;
export type ResetPasswordInput = z.input<ResetPasswordSchema>;
export type ResetPasswordData = z.output<ResetPasswordSchema>;
