<script lang="ts">
	import { onMount } from 'svelte';
	import { m } from '#lib/paraglide/messages.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Sheet from '#lib/components/ui/sheet/index.js';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import XIcon from '@lucide/svelte/icons/x';
	import { homeLink, navLinks } from './nav-links.js';
	let mounted = $state(false);
	onMount(() => {
		mounted = true;
	});
	let open = $state(false);
</script>

<div class="lg:hidden">
	{#if !mounted}
		<details>
			<summary class="grid size-11 place-items-center" aria-label={m.nav_open()}>
				<MenuIcon aria-hidden="true" />
			</summary>
			<ul class="absolute inset-x-0 top-full grid border-b bg-background p-4 text-foreground">
				{#each navLinks() as link (link.href)}
					<li>
						<Button
							variant="ghost"
							class="h-11 w-full"
							href={link.href}
							aria-current={link.current ? 'page' : undefined}
						>
							{link.label()}
						</Button>
					</li>
				{/each}
			</ul>
		</details>
	{:else}
		<Sheet.Root bind:open>
			<Sheet.Trigger>
				{#snippet child({ props })}
					<Button
						{...props}
						aria-label={m.nav_open()}
						class="size-11 lg:hidden"
						size="icon"
						variant="ghost"
					>
						<MenuIcon aria-hidden="true" class="size-4.5" />
					</Button>
				{/snippet}
			</Sheet.Trigger>

			<Sheet.Content
				class="max-h-dvh gap-0 border-x-0 p-4 pb-[calc(1rem+env(safe-area-inset-bottom,0px))] shadow-none motion-reduce:transition-none motion-reduce:data-open:animate-none motion-reduce:data-closed:animate-none"
				showCloseButton={false}
				side="top"
			>
				<Sheet.Title class="sr-only">{m.nav_main()}</Sheet.Title>
				<Sheet.Description class="sr-only">{m.nav_description()}</Sheet.Description>
				<Sheet.Close>
					{#snippet child({ props })}
						<Button
							{...props}
							aria-label={m.nav_close()}
							class="absolute inset-e-4 top-2 size-11"
							size="icon"
							variant="ghost"
						>
							<XIcon aria-hidden="true" class="size-4.5" />
						</Button>
					{/snippet}
				</Sheet.Close>

				<nav aria-label={m.nav_main()} class="mt-12 overflow-y-auto overscroll-contain">
					<ul class="grid gap-y-2">
						{#each navLinks() as link (link.href)}
							<li>
								<Button
									class="min-h-11 justify-start"
									variant="ghost"
									href={link.href}
									aria-current={link.current ? 'page' : undefined}
									onclick={() => (open = false)}
								>
									{link.label()}
								</Button>
							</li>
						{/each}
					</ul>
					<Button
						variant="secondary"
						class="mt-4 h-11 w-full"
						href={homeLink('#visit')}
						onclick={() => (open = false)}
					>
						{m.home_visit()}
					</Button>
				</nav>
			</Sheet.Content>
		</Sheet.Root>
	{/if}
</div>
