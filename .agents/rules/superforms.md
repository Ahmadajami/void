---
name: sveltekit-superforms
trigger: glob
globs:
  - 'src/**/*.svelte'
  - 'src/**/*.ts'
  - 'src/**/*.js'
description: Superforms, Zod 4 and shadcn-svelte fields for bilingual Void forms.
---

# Forms in Void

Apply these rules when adding or editing forms. Follow the [component rules](components.md), [Svelte checks](svelte.md) and [SSR rules](prerendering.md).

## Form ownership and validation

- Give each form a dedicated component. Keep page-specific forms beside their route. Create one Superforms instance per form. Give simultaneous instances of the same schema distinct IDs. For dialogs, let the caller own the instance and pass it as a typed prop.
- Define each schema once in `src/lib/schemas/**/*.schema.ts` and export its type. Use a schema factory for localized messages. Resolve Paraglide messages in the active locale and follow the [localization rules](localization.md).
- Use `zod4Client(schema)` from `sveltekit-superforms/adapters` for client validation. Validate each step of multi-step forms before advancing. For server submissions, validate again with `superValidate` and `zod4(schema)` before using the data.
- Choose explicit, type-safe initial values for unions, selections and repeated rows. Model empty inputs explicitly or use Superforms proxies. Avoid casts that disguise invalid defaults. Attach cross-field errors to the relevant controls.
- Use the instance's `use:enhance` and submission stores. Handle results through `onUpdated` and `onError`. Avoid mirroring form state or triggering feedback with `$effect`. Clear stale success messages and drafts when input changes.

## Typing a separate form component

Export the schema type beside its definition. For a schema object in `src/lib/schemas/login.schema.ts`, use `export type LoginSchema = typeof loginSchema;`. For a localized schema factory, use `export type BookingSchema = ReturnType<typeof bookingSchema>;`.

Pass the validated form from the page as `<LoginForm data={data.form} />`. In the child, import the schema type through `#lib`, type the `data` prop as `SuperValidated<Infer<LoginSchema>>` and initialize Superforms from that prop directly.

```svelte
<script lang="ts">
	import type { LoginSchema } from '#lib/schemas/login.schema.js';
	import { untrack } from 'svelte';
	import { superForm, type Infer, type SuperValidated } from 'sveltekit-superforms';

	let { data }: { data: SuperValidated<Infer<LoginSchema>> } = $props();

	const { form, errors, enhance } = superForm(untrack(() => data));
</script>

<form method="POST" use:enhance>
	<!-- Form fields -->
</form>
```

When schema input and output differ, supply the message and input types, as in `SuperValidated<Infer<BookingSchema>, string, InferIn<BookingSchema>>` for booking. If the parent already owns the instance, accept `SuperForm<Infer<S>>` and reuse it. Use `untrack(() => data.form)` only when initializing from the full page data.

## Formsnap with Superforms

- Use the installed shadcn Form wrappers for Superforms fields. Import `* as Form` from `#lib/components/ui/form/index.js`. Keep installed components unchanged. Use `Field.Group` and `Field.Field` from `#lib/components/ui/field/index.js` for layout where helpful.
- Pass the Superforms instance and typed field name to `Form.Field`. Give `Form.Control` a unique ID. Inside its `children({ props })` snippet, render `Form.Label` and spread `{...props}` onto the focusable control. Preserve constraints, bindings and the generated name and ARIA attributes.
- Render optional help with `Form.Description` and localized validation messages with `Form.FieldErrors` inside the same field. Check label and error associations before and after hydration. Use `Form.Fieldset` and `Form.Legend` for related controls and `Form.Button` for submission. Follow the [accessibility rules](accessibility.md).
- Bind inputs, textareas and native selects with `bind:value`. Bind boolean checkboxes with `bind:checked`. For custom selects, bind the value and name on the root, place the ID and ARIA attributes on the trigger, and show a translated label or placeholder. Keep non-submit buttons `type="button"`.
- Keep reusable inputs independent of Superforms. Put shared field wrappers in `src/lib/components/app/` and type leaf paths with `FormPathLeaves<T>`. Use proxies for value conversion. Bind repeated controls through their array index, key rows by stable IDs and display both row and array errors.

## Homepage booking

- Render the form on the server and validate POST requests in the homepage action. Support native and enhanced submissions. Generate a draft only after validation succeeds. Keep room links and booking instructions usable before hydration. Never imply that preparing a draft sends or confirms a booking.
- Preserve the selected VIP room. Require a positive whole player count for lounge seating and positive whole hours for fixed sessions. Ignore inactive fields. Check the start date and time together in `Asia/Damascus`.

## SvelteKit server actions

Export [form actions](https://svelte.dev/docs/kit/form-actions) from `+page.server.ts`. Pair a default action with `<form method="POST">` or use named actions with `<form method="POST" action="?/save">` for a handler named `save`. Never mix both styles on one page. A form in a shared layout can post to a localized page URL. Keep standalone HTTP handlers such as logout in `+server.ts`.

This minimal example initializes and validates a form. Preserve the [booking action](<../../src/routes/(app)/+page.server.ts>) defaults, preprocessing and draft generation when editing that route.

```ts
import { fail, superValidate } from 'sveltekit-superforms';
import { zod4 } from 'sveltekit-superforms/adapters';
import { bookingSchema } from '#lib/schemas/booking.schema.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	const form = await superValidate(zod4(bookingSchema()));
	return { form };
};

export const actions = {
	default: async ({ request }) => {
		const form = await superValidate(request, zod4(bookingSchema()));
		if (!form.valid) return fail(400, { form });
		return { form };
	}
} satisfies Actions;
```

- Check permissions on every protected POST. Validate before writing and remove secrets from all returned form data. On success return safe data or call `redirect(303, localizedDestination)`.
- In `+page.svelte`, `let { data, form }: PageProps = $props();` exposes load data and the latest action result respectively. For the example, `data.form` initializes Superforms and `form?.form` contains the submitted result after a native POST. Use the instance's enhancement for JavaScript submissions.
- After a native POST without a redirect, Kit reruns loads before rendering. The server hook runs before the action only. If the action changes a session cookie, update the corresponding `locals` too when subsequent loads need the new session.

## Validation failures and server errors

- Import `fail` from `sveltekit-superforms` for Superforms actions. After `superValidate`, use `if (!form.valid) return fail(400, { form });`. Keep schema errors intact. The helper marks returned forms invalid and removes file objects before serialization.
- Import `setError` from the same package when a server-side check fails after schema validation. For example, if an email is already registered, use `return setError(form, 'email', localizedMessage);`. It returns a 400 failure by default. For multiple errors, call `setError` for each and return the last result. Use a path such as `post.tags[0].name` for a nested field.
- Client validation can clear errors added with `setError`. Repeat server-side checks on every submission. Keep rules that can run on both sides in the shared schema.
- For enhanced submissions, handle server errors in the Superforms `onError` callback and show safe, localized feedback. Keep validation failures in the form. Native submissions use SvelteKit's nearest error page for server errors. Preserve framework redirects and error handling.

**Verify** valid and invalid submissions, keyboard focus, error announcements, English and Arabic layouts, and behavior before hydration. For booking, test room changes, open sessions and the Damascus date boundary. Run the checks in [AGENTS.md](../../AGENTS.md).
