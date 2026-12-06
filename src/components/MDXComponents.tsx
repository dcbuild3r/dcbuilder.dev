import Image from "next/image";
import Link from "next/link";
import { isValidElement, type ReactNode } from "react";
import { ArticleImagePreview } from "./ArticleImageViewer";
import { MermaidDiagram } from "./MermaidDiagram";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type MDXComponents = Record<string, (props: any) => ReactNode>;

export function getMermaidSource(children: ReactNode): string | null {
	if (!isValidElement<{ className?: string; children?: ReactNode }>(children)) {
		return null;
	}

	const languageClasses = children.props.className?.split(/\s+/) ?? [];
	if (!languageClasses.includes("language-mermaid")) {
		return null;
	}

	return typeof children.props.children === "string"
		? children.props.children.trim()
		: null;
}

type MdxImageProps = React.ComponentPropsWithoutRef<"img"> & { src?: string };

function renderMdxImage({ src, alt = "", ...rest }: MdxImageProps) {
	if (!src) {
		if (process.env.NODE_ENV === "development") {
			console.warn("[MDXComponents] Image tag missing src attribute. Alt text:", alt);
		}
		return null;
	}
	if (src.startsWith("http")) {
		return (
			// eslint-disable-next-line @next/next/no-img-element
			<img src={src} alt={alt} className="rounded-lg my-6 w-full" {...rest} />
		);
	}
	return <Image src={src} alt={alt} width={800} height={450} className="rounded-lg my-6 w-full h-auto" />;
}

export const mdxComponents: MDXComponents = {
	img: (props: MdxImageProps) => {
		const image = renderMdxImage(props);
		return props.src && image ? (
			<ArticleImagePreview src={props.src} alt={props.alt || ""}>{image}</ArticleImagePreview>
		) : null;
	},

	// Style links
	a: ({ href, children, ...props }) => {
		const isExternal = href?.startsWith("http");
		// A Markdown image used as a link keeps its navigation behavior.
		const content = isValidElement<MdxImageProps>(children) && children.type === mdxComponents.img
			? renderMdxImage(children.props)
			: children;
		if (isExternal) {
			return (
				<a
					href={href}
					target="_blank"
					rel="noopener noreferrer"
					className="text-accent hover:underline"
					{...props}
				>
					{content}
				</a>
			);
		}
		return (
			<Link
				href={href || ""}
				className="text-accent hover:underline"
				{...props}
			>
				{content}
			</Link>
		);
	},

	// Style headings
	h1: ({ children, ...props }) => (
		<h1 className="text-3xl font-bold mt-8 mb-4" {...props}>
			{children}
		</h1>
	),
	h2: ({ children, ...props }) => (
		<h2 className="text-2xl font-bold mt-8 mb-3" {...props}>
			{children}
		</h2>
	),
	h3: ({ children, ...props }) => (
		<h3 className="text-xl font-bold mt-6 mb-2" {...props}>
			{children}
		</h3>
	),

	// Style paragraphs
	p: ({ children, ...props }) => (
		<p className="my-4 leading-relaxed" {...props}>
			{children}
		</p>
	),

	// Style lists
	ul: ({ children, ...props }) => (
		<ul className="my-4 ml-6 list-disc space-y-2" {...props}>
			{children}
		</ul>
	),
	ol: ({ children, ...props }) => (
		<ol className="my-4 ml-6 list-decimal space-y-2" {...props}>
			{children}
		</ol>
	),
	li: ({ children, ...props }) => (
		<li className="leading-relaxed" {...props}>
			{children}
		</li>
	),

	// Style code blocks
	pre: ({ children, ...props }) => {
		const mermaidSource = getMermaidSource(children);
		if (mermaidSource) {
			return <MermaidDiagram source={mermaidSource} />;
		}

		return (
			<pre
				className="my-6 p-4 bg-surface-2 rounded-lg overflow-x-auto"
				{...props}
			>
				{children}
			</pre>
		);
	},
	code: ({ children, ...props }) => {
		// Check if inline code (no className from syntax highlighter)
		const isInline = !props.className;
		if (isInline) {
			return (
				<code
					className="px-1.5 py-0.5 bg-surface-2 rounded text-sm"
					{...props}
				>
					{children}
				</code>
			);
		}
		return <code {...props}>{children}</code>;
	},

	// Style blockquotes
	blockquote: ({ children, ...props }) => (
		<blockquote {...props}>
			{children}
		</blockquote>
	),

	// GFM tables
	table: ({ children, ...props }) => (
		<div className="markdown-table-wrapper">
			<table {...props}>{children}</table>
		</div>
	),
	thead: ({ children, ...props }) => <thead {...props}>{children}</thead>,
	tbody: ({ children, ...props }) => <tbody {...props}>{children}</tbody>,
	tr: ({ children, ...props }) => <tr {...props}>{children}</tr>,
	th: ({ children, ...props }) => <th {...props}>{children}</th>,
	td: ({ children, ...props }) => <td {...props}>{children}</td>,
	del: ({ children, ...props }) => <del {...props}>{children}</del>,

	// Style horizontal rules
	hr: (props) => (
		<hr
			className="my-8 border-line"
			{...props}
		/>
	),

	// Style iframes (YouTube embeds, etc.)
	iframe: (props) => (
		<span className="block my-6">
			<iframe
				{...props}
				className="w-full rounded-lg aspect-video"
			/>
		</span>
	),

	// Style strong and emphasis
	strong: ({ children, ...props }) => (
		<strong className="font-bold" {...props}>
			{children}
		</strong>
	),
	em: ({ children, ...props }) => (
		<em className="italic" {...props}>
			{children}
		</em>
	),
};
