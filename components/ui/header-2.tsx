'use client';

import React from 'react';

import { Button, buttonVariants } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { MenuToggleIcon } from '@/components/ui/menu-toggle-icon';
import { useScroll } from '@/components/ui/use-scroll';
import { useLanguage, type Lang } from '@/app/context/LanguageContext';
import { t } from '@/app/translations';

const LANGS: { code: Lang; label: string }[] = [
	{ code: 'en', label: 'EN' },
	{ code: 'uk', label: 'UA' },
	{ code: 'es', label: 'ES' },
];

function LanguageSwitcher({
	lang,
	setLang,
	className,
}: {
	lang: Lang;
	setLang: (l: Lang) => void;
	className?: string;
}) {
	return (
		<div
			className={cn(
				'flex items-center rounded-full border border-border overflow-hidden',
				className,
			)}
		>
			{LANGS.map(({ code, label }) => (
				<button
					key={code}
					onClick={() => setLang(code)}
					className={cn(
						'px-2.5 py-1 text-xs font-medium transition-colors',
						lang === code
							? 'bg-foreground text-background'
							: 'text-muted-foreground hover:text-foreground',
					)}
				>
					{label}
				</button>
			))}
		</div>
	);
}

// `bookingsOpen`: true shows the Book button, false removes it (the owner has
// paused requests), null keeps its space but hides it until we know.
export function Header({ onBookNow, bookingsOpen = true }: { onBookNow?: () => void; bookingsOpen?: boolean | null }) {
	const [open, setOpen] = React.useState(false);
	const scrolled = useScroll(10);
	const { lang, setLang } = useLanguage();
	const tr = t[lang].nav;

	const links = [
		{ label: tr.services, href: '#services' },
		{ label: tr.about,    href: '#about'    },
		{ label: tr.gallery,  href: '#gallery'  },
		{ label: tr.reviews,  href: '#reviews'  },
	];

	React.useEffect(() => {
		if (open) {
			document.body.style.overflow = 'hidden';
		} else {
			document.body.style.overflow = '';
		}
		return () => {
			document.body.style.overflow = '';
		};
	}, [open]);

	return (
		<header
			className={cn(
				'sticky top-0 z-50 mx-auto w-full max-w-5xl border-b border-transparent md:rounded-md md:border md:transition-all md:ease-out',
				{
					'bg-background/95 supports-[backdrop-filter]:bg-background/50 border-border backdrop-blur-lg md:top-4 md:max-w-4xl md:shadow':
						scrolled && !open,
					'bg-background/90': open,
				},
			)}
		>
			<nav
				className={cn(
					'flex h-20 w-full items-center justify-between px-4 md:h-16 md:transition-all md:ease-out',
					{
						'md:px-2': scrolled,
					},
				)}
			>
				<a
					href="#"
					aria-label="Home"
					className="inline-flex flex-col leading-none"
				>
					<span className="font-serif text-lg md:text-base tracking-[0.18em] uppercase text-foreground">
						Skin Beauty
					</span>
					<span className="mt-1 text-[9px] md:text-[8px] tracking-[0.22em] uppercase text-muted-foreground">
						by Yanina Menaker
					</span>
				</a>
				<div className="hidden items-center gap-2 md:flex">
					{links.map((link) => (
						<a
							key={link.label}
							className={buttonVariants({ variant: 'ghost' })}
							href={link.href}
						>
							{link.label}
						</a>
					))}
					<LanguageSwitcher lang={lang} setLang={setLang} className="ml-1" />
					{bookingsOpen !== false && (
						<button
							type="button"
							onClick={onBookNow}
							aria-hidden={bookingsOpen === null || undefined}
							tabIndex={bookingsOpen === null ? -1 : undefined}
							className={buttonVariants({ variant: 'default', className: bookingsOpen === null ? 'invisible' : '' })}
						>
							{tr.bookNow}
						</button>
					)}
				</div>
				<Button
					size="icon"
					variant="outline"
					onClick={() => setOpen(!open)}
					className="md:hidden"
					aria-label="Toggle menu"
				>
					<MenuToggleIcon open={open} className="size-5" duration={300} />
				</Button>
			</nav>

			<div
				className={cn(
					'bg-background/90 fixed top-20 right-0 bottom-0 left-0 z-50 flex flex-col overflow-hidden border-y md:hidden',
					open ? 'block' : 'hidden',
				)}
			>
				<div
					data-slot={open ? 'open' : 'closed'}
					className={cn(
						'data-[slot=open]:animate-in data-[slot=open]:zoom-in-95 data-[slot=closed]:animate-out data-[slot=closed]:zoom-out-95 ease-out',
						'flex h-full w-full flex-col justify-between gap-y-2 p-4',
					)}
				>
					<div className="grid gap-y-2">
						{links.map((link) => (
							<a
								key={link.label}
								className={buttonVariants({
									variant: 'ghost',
									className: 'justify-start',
								})}
								href={link.href}
								onClick={() => setOpen(false)}
							>
								{link.label}
							</a>
						))}
					</div>
					<div className="flex flex-col gap-3">
						<LanguageSwitcher
							lang={lang}
							setLang={setLang}
							className="self-center"
						/>
						{bookingsOpen && (
							<button
								type="button"
								onClick={() => {
									setOpen(false);
									onBookNow?.();
								}}
								className={buttonVariants({
									variant: 'default',
									className: 'w-full justify-center',
								})}
							>
								{tr.bookNow}
							</button>
						)}
					</div>
				</div>
			</div>
		</header>
	);
}
