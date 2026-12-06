"use client";

import { createContext, useContext, useRef, useState, type ReactNode } from "react";
import { CloseIcon } from "@/components/ui/icons";

type PreviewImage = { src: string; alt: string };
const PreviewContext = createContext<((image: PreviewImage, trigger: HTMLButtonElement) => void) | null>(null);

export function ArticleImageViewer({ children }: { children: ReactNode }) {
	const [image, setImage] = useState<PreviewImage | null>(null);
	const dialogRef = useRef<HTMLDialogElement>(null);
	const triggerRef = useRef<HTMLButtonElement>(null);

	function openPreview(nextImage: PreviewImage, trigger: HTMLButtonElement) {
		triggerRef.current = trigger;
		setImage(nextImage);
		dialogRef.current?.showModal();
	}

	return (
		<PreviewContext.Provider value={openPreview}>
			{children}
			<dialog
				ref={dialogRef}
				aria-label="Image preview"
				className="blog-image-dialog fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none place-items-center overflow-hidden bg-transparent p-0 backdrop:bg-black/85 open:grid"
				onClick={(event) => {
					if (event.target === event.currentTarget) event.currentTarget.close();
				}}
				onClose={() => {
					setImage(null);
					triggerRef.current?.focus({ preventScroll: true });
				}}
			>
				<button
					type="button"
					aria-label="Close image preview"
					className="absolute top-4 right-4 inline-flex size-11 cursor-pointer items-center justify-center rounded-full bg-neutral-800 text-white hover:bg-neutral-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:top-6 sm:right-6"
					onClick={() => dialogRef.current?.close()}
				>
					<CloseIcon className="size-6" aria-hidden="true" />
				</button>
				{image && (
					// eslint-disable-next-line @next/next/no-img-element
					<img
						src={image.src}
						alt={image.alt}
						className="max-h-[calc(100dvh-8rem)] max-w-[calc(100vw-2rem)] rounded-lg object-contain sm:max-w-[calc(100vw-4rem)]"
					/>
				)}
			</dialog>
		</PreviewContext.Provider>
	);
}

export function ArticleImagePreview({ src, alt, children }: PreviewImage & { children: ReactNode }) {
	const openPreview = useContext(PreviewContext);
	if (!openPreview) return children;

	return (
		<button
			type="button"
			aria-label={alt ? `Enlarge image: ${alt}` : "Enlarge image"}
			aria-haspopup="dialog"
			className="inline-block w-full cursor-zoom-in rounded-lg text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
			onClick={(event) => openPreview({ src, alt }, event.currentTarget)}
		>
			{children}
		</button>
	);
}
