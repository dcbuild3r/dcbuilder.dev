import Image from "next/image";
import { Inter_Tight } from "next/font/google";
import { GitHubIcon } from "@/components/ui/icons";
import { Eyebrow } from "@/components/ui/Eyebrow";
import { pageMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";

const interTight = Inter_Tight({ subsets: ["latin"], weight: ["500"], display: "swap" });

export const metadata = pageMetadata({
	title: "Projects",
	description: "Open-source identity and cryptography infrastructure for World, and sovereign agentic software.",
	path: "/projects",
});

const WORLD_PATH =
	"M30.7367 9.77239C29.9301 7.86586 28.7772 6.15721 27.3084 4.68831C25.8397 3.21941 24.1275 2.06636 22.225 1.2596C20.2502 0.422405 18.1574 0 15.9962 0C13.8388 0 11.7422 0.422405 9.76742 1.2596C7.86112 2.06636 6.15268 3.21941 4.68395 4.68831C3.21522 6.15721 2.06231 7.86966 1.25565 9.77239C0.422354 11.7436 0 13.8404 0 15.9981C0 18.1558 0.422354 20.2526 1.25945 22.2276C2.06611 24.1341 3.21903 25.8428 4.68775 27.3117C6.15648 28.7806 7.86873 29.9336 9.77122 30.7404C11.746 31.5738 13.8388 32 16 32C18.1574 32 20.254 31.5776 22.2288 30.7404C24.1351 29.9336 25.8435 28.7806 27.3122 27.3117C28.781 25.8428 29.9339 24.1303 30.7405 22.2276C31.5738 20.2526 32 18.1596 32 15.9981C31.9962 13.8404 31.57 11.7436 30.7367 9.77239ZM10.6844 14.4949C11.3503 11.9377 13.679 10.0464 16.4452 10.0464H27.552C28.2673 11.4278 28.7239 12.9309 28.9027 14.4949H10.6844ZM28.9027 17.5012C28.7239 19.0653 28.2635 20.5684 27.552 21.9498H16.4452C13.6828 21.9498 11.3541 20.0585 10.6844 17.5012H28.9027ZM6.81094 6.81175C9.26516 4.35724 12.526 3.0063 15.9962 3.0063C19.4663 3.0063 22.7272 4.35724 25.1815 6.81175C25.2576 6.88786 25.3298 6.96397 25.4021 7.04008H16.4452C14.0518 7.04008 11.8031 7.97241 10.1099 9.66583C8.77812 10.9977 7.91819 12.6759 7.60999 14.4988H3.09346C3.42449 11.5952 4.71439 8.90855 6.81094 6.81175ZM15.9962 28.9937C12.526 28.9937 9.26516 27.6428 6.81094 25.1883C4.71439 23.0915 3.42449 20.4048 3.09346 17.5051H7.60999C7.91439 19.3279 8.77812 21.0061 10.1099 22.338C11.8031 24.0314 14.0518 24.9637 16.4452 24.9637H25.4059C25.3337 25.0398 25.2576 25.1159 25.1853 25.1921C22.731 27.639 19.4663 28.9937 15.9962 28.9937Z";

function WorldMark({ className }: { className?: string }) {
	return (
		<svg aria-hidden="true" viewBox="0 0 32 32" fill="currentColor" className={cn("shrink-0", className)}>
			<path d={WORLD_PATH} />
		</svg>
	);
}

function ConvergenceMark() {
	return (
		<svg viewBox="6 4 60 60" aria-hidden="true" className="size-8 shrink-0 rounded-lg bg-[#0a0a0a]">
			<defs>
				<linearGradient id="cl-mark-p" x1="36" x2="36" y1="12" y2="56" gradientUnits="userSpaceOnUse">
					<stop offset="0" stopColor="#ff352c" />
					<stop offset="0.48" stopColor="#ffea38" />
					<stop offset="1" stopColor="#05d63f" />
				</linearGradient>
			</defs>
			<path d="M20 16C23 35 29 52 36 52C43 52 49 35 52 16" fill="none" stroke="url(#cl-mark-p)" strokeWidth="8.5" />
		</svg>
	);
}

function PortalMark() {
	return (
		<svg viewBox="0 0 256 256" fill="currentColor" aria-hidden="true" className="size-8 shrink-0 text-ink">
			<path d="M24 24h208v30H24Z M24 60h36v14H24Z M196 60h36v14h-36Z M28 80h30v124H28Z M198 80h30v124h-30Z M24 210h36v18H24Z M196 210h36v18h-36Z M64 228V124a64 64 0 0 1 128 0v104h-26V124a38 38 0 0 0-76 0v104Z" />
		</svg>
	);
}

function EpicenterMark() {
	return (
		<svg viewBox="0 0 32 32" aria-hidden="true" className="size-8 shrink-0 text-ink">
			<g fill="none" stroke="currentColor" strokeWidth="2.6">
				<circle cx="16" cy="16" r="10.5" />
				<circle cx="16" cy="16" r="5.75" />
			</g>
			<circle cx="16" cy="16" r="2.5" fill="#ff5b3a" />
		</svg>
	);
}

function GlobeIcon() {
	return (
		<svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
			<circle cx="12" cy="12" r="9" />
			<path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
		</svg>
	);
}

function MailIcon() {
	return (
		<svg aria-hidden="true" width="17" height="13" viewBox="2 4 20 15.3" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mt-[3px] -mr-px shrink-0">
			<rect x="3" y="5" width="18" height="14" rx="2" />
			<path d="M3 7l9 6 9-6" />
		</svg>
	);
}

const WORLD_PORTAL_FEATURES = ["Self-hosted", "Model agnostic", "Access control", "Governance and auditability"];
// Each path follows the silhouette in its corresponding 336 × 336 PNG.
const ORBS = [
	{
		name: "orb-1",
		outline: `M 120.917 52.408 C 120.688 52.632, 116.450 53.526, 111.500 54.393 C 81.183 59.703, 54.039 78.634, 34.209
			108.300 C 32.444 110.940, 31 113.270, 31 113.477 C 31 113.684, 29.406 117.305, 27.458 121.522 C -4.537
			190.790, 41.671 273.251, 118.467 283.932 C 188.975 293.739, 254.133 228.553, 245.993 156.351 C 244.588
			143.891, 241.388 131.981, 236.392 120.617 C 232.099 110.855, 232.119 110.836, 245 112.555 C 250.775 113.326,
			255.962 113.966, 256.527 113.978 C 257.092 113.990, 259.941 115.793, 262.858 117.985 C 272.171 124.983,
			280.587 126.407, 292.500 123 C 300.972 120.577, 304.766 120.478, 307.131 122.618 C 309.411 124.682, 316.667
			125.496, 320.296 124.094 C 327.053 121.485, 329.922 98.218, 324.750 87.962 C 322.275 83.053, 315.131 81.228,
			309.780 84.137 C 306.656 85.835, 302.634 85.354, 287.500 81.467 C 270.087 76.996, 262.706 76.380, 250.399
			78.375 C 241.898 79.753, 214.238 83, 211 83 C 210.403 83, 207.796 81.043, 205.207 78.650 C 192.824 67.208,
			170.781 56.890, 151.556 53.538 C 143.680 52.164, 121.982 51.364, 120.917 52.408`,
	},
	{
		name: "orb-2",
		outline: `M 150.500 50.583 C 130.568 53.920, 109.692 63.523, 94.892 76.162 C 91.808 78.796, 88.996 80.662, 88.642
			80.309 C 88.289 79.956, 88 80.328, 88 81.137 C 88 81.946, 86.376 84.158, 84.392 86.054 C 80.748 89.534,
			79.667 90.960, 72.595 101.616 C 26.928 170.422, 65.352 264.905, 145.392 280.622 C 151.351 281.792, 155.192
			283.132, 157.037 284.684 C 160.358 287.479, 161.353 287.537, 165.382 285.164 C 167.097 284.154, 170.525
			283.229, 173 283.107 C 187.154 282.412, 202.381 278.447, 216.827 271.694 C 221.322 269.592, 222.712 269.358,
			225.733 270.192 C 234.303 272.558, 243.526 267.407, 248.491 257.481 C 249.587 255.291, 250.965 252.825,
			251.554 252 C 252.143 251.175, 253.469 248.475, 254.500 246 C 255.531 243.525, 258.720 238.093, 261.585
			233.928 C 284.725 200.300, 289.777 154.269, 273.932 121.421 C 272.320 118.078, 271 114.902, 271 114.365 C
			271 113.828, 269.190 110.714, 266.977 107.444 C 264.765 104.175, 261.444 99.250, 259.597 96.500 C 250.224
			82.544, 224.648 62.024, 211.744 58.106 C 209.960 57.564, 205.379 55.946, 201.565 54.510 C 188.248 49.496,
			166.831 47.849, 150.500 50.583`,
	},
	{
		name: "orb-3",
		outline: `M 157 47.600 C 135.576 51.576, 132.218 52.527, 121 57.790 C 66.214 83.495, 39.510 148.114, 60.194 204.928 C
			63.929 215.189, 70.738 227.138, 77.190 234.755 C 79.577 237.573, 79.806 238.377, 78.896 240.755 C 76.781
			246.278, 80.336 261.336, 84.811 265.811 C 90.657 271.657, 100.616 275.811, 104.194 273.896 C 106.580
			272.619, 107.847 275.851, 107.241 281.664 C 106.405 289.670, 103.869 289.385, 168.789 288.565 C 232.986
			287.754, 229.711 288.206, 228.627 280.296 C 227.974 275.534, 228.731 274.666, 233.827 274.326 C 245.808
			273.526, 255 261.096, 255 245.696 C 255 238.722, 255.030 238.645, 261.682 228.653 C 301.897 168.245, 280.485
			89.931, 215 57.914 C 199.372 50.273, 170.378 45.117, 157 47.600`,
	},
	{
		name: "orb-4",
		outline: `M 153.630 52.990 C 70.635 63.473, 24.703 160.910, 69.630 231.186 C 99.236 277.495, 159.628 298.654, 206.926
			279.287 C 301.113 240.723, 309.843 122.020, 222.629 65.772 C 220.003 64.078, 208.190 59, 206.876 59 C
			206.089 59, 204.498 58.337, 203.340 57.526 C 198.263 53.969, 167.848 51.194, 153.630 52.990`,
	},
	{
		name: "orb-5",
		outline: `M 151.500 49.532 C 102.392 58.701, 64.074 96.565, 54.031 145.847 C 39.048 219.372, 103.794 291.681, 176.805
			282.964 C 184.640 282.028, 186.444 282.078, 187.836 283.271 C 194.439 288.926, 240.697 290.324, 252.242
			285.217 C 258.779 282.326, 258.913 275.100, 252.500 271.317 C 247.505 268.371, 247.416 268.333, 242.198
			266.997 C 235.181 265.200, 234.779 261.430, 241.122 256.913 L 243.922 254.920 247.753 257.455 C 265.663
			269.308, 301.665 256.336, 290.032 242.222 C 288.364 240.199, 287 237.802, 287 236.895 C 287 235.987, 286.325
			234.685, 285.500 234 C 284.675 233.315, 284 232.346, 284 231.845 C 284 231.345, 283.253 229.263, 282.340
			227.218 C 281.428 225.173, 280.613 223.275, 280.530 223 C 280.447 222.725, 279.618 220.813, 278.689 218.750
			C 273.498 207.226, 273.660 208.451, 276.367 201.157 C 304.576 125.164, 230.191 34.838, 151.500 49.532`,
	},
];

const CHANNELS = [
	{ name: "WhatsApp", icon: "/projects/whatsapp.svg", color: "text-[#1faf38]" },
	{ name: "Signal", icon: "/projects/signal.svg", color: "text-[#3a76f0]" },
	{ name: "Telegram", icon: "/projects/telegram.svg", color: "text-[#229ed9]" },
	{ name: "Slack", icon: "/projects/slack.svg", color: "text-[#4a154b] dark:text-[#e8b4e9]" },
	{ name: "X", icon: "/projects/x.svg", color: "text-ink", iconOnly: true, invertDark: true },
	{ name: "LinkedIn", icon: "/projects/linkedin.svg", color: "text-[#0a66c2] dark:text-[#5aa2ec]" },
] as const;

const TAG_PALETTE = [
	"bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300",
	"bg-green-100 text-green-700 dark:bg-green-950 dark:text-green-300",
	"bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300",
	"bg-pink-100 text-pink-700 dark:bg-pink-950 dark:text-pink-300",
	"bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300",
	"bg-sky-100 text-sky-700 dark:bg-sky-950 dark:text-sky-300",
];

// Stable color per tag name, so a tag looks the same on every card.
const tagClass = (name: string) => {
	let h = 0;
	for (const ch of name) h = (h * 31 + ch.charCodeAt(0)) % 997;
	return TAG_PALETTE[h % TAG_PALETTE.length];
};

type Repo = {
	repo: string;
	title: string;
	url: string;
	description: string;
	tags: string[];
	site?: string;
	logo?: string;
};

const WORLD_REPOS: Repo[] = [
	{
		repo: "worldcoin/world-id-protocol",
		title: "World ID Protocol",
		site: "https://docs.world.org",
		tags: ["Rust", "Circom", "Solidity"],
		url: "https://github.com/worldcoin/world-id-protocol",
		description:
			"Core protocol for anonymous proof of human at global scale: circuits, World Chain contracts, Rust crates, and the gateway, indexer and OPRF node behind World ID 4.0.",
	},
	{
		repo: "worldfnd/provekit",
		title: "ProveKit",
		site: "https://provekit.org",
		logo: "/projects/provekit.svg",
		tags: ["Rust", "Noir", "ZK"],
		url: "https://github.com/worldfnd/provekit",
		description:
			"Client-side zero-knowledge proving. Noir to R1CS, proved with a Spartan-based protocol over WHIR, with FFI bindings for mobile.",
	},
	{
		repo: "worldcoin/mobile-bench-rs",
		title: "mobench",
		site: "https://mobench.org",
		tags: ["Rust", "Mobile", "WASM"],
		url: "https://github.com/worldcoin/mobile-bench-rs",
		description:
			"Benchmark Rust on real phones and in browsers. Android, iOS and WASM, locally or on BrowserStack, with flamegraphs and CI regression checks.",
	},
	{
		repo: "worldcoin/semaphore-mtb",
		title: "Semaphore MTB",
		tags: ["Go", "gnark", "Lean"],
		url: "https://github.com/worldcoin/semaphore-mtb",
		description:
			"Batches Semaphore Merkle tree updates into one transaction, with a gnark SNARK proving the batch is correct and circuits transpiled to Lean.",
	},
	{
		repo: "worldcoin/proto-neural-zkp",
		title: "zkML",
		tags: ["Rust", "plonky2", "Research"],
		url: "https://github.com/worldcoin/awesome-zkml",
		description:
			"Proving neural network inference in zero knowledge to make proof of personhood more trustless and auditable. A plonky2 prototype and the awesome-zkml resource list.",
	},
	{
		repo: "dcbuild3r/ptau-deserializer",
		title: "ptau-deserializer",
		tags: ["Go", "gnark", "Groth16"],
		url: "https://github.com/dcbuild3r/ptau-deserializer",
		description: "Converts .ptau Powers of Tau files into gnark trusted setup objects, so Groth16 BN254 ceremonies done for snarkjs can be reused in gnark.",
	},
];

const external = { target: "_blank", rel: "noopener noreferrer" } as const;
const sectionKicker =
	"mb-3 flex items-center gap-3 font-mono text-[15px] font-medium uppercase tracking-[0.14em] text-[#2c2c2c] dark:text-body";
const sectionTitle = "text-[32px] font-semibold leading-[1.1] tracking-[-0.04em] text-ink";
const sectionLede = "max-w-[440px] text-[15px] leading-relaxed text-body";
const soonBadge = "rounded-full bg-accent-soft px-2.5 py-[3px] text-[12.5px] font-medium text-accent-ink";
const cardLink = "inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-ink hover:text-accent";

function SectionHeader({ kicker, title, lede }: { kicker: React.ReactNode; title: string; lede: string }) {
	return (
		<div className="mb-5 flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
			<div>
				<p className={sectionKicker}>{kicker}</p>
				<h2 className={sectionTitle}>{title}</h2>
			</div>
			<p className={sectionLede}>{lede}</p>
		</div>
	);
}

function ProductCard({
	domain,
	name,
	mark,
	dot,
	lead,
	body,
}: {
	domain: string;
	name: string;
	mark: React.ReactNode;
	dot: string;
	lead: React.ReactNode;
	body: string;
}) {
	return (
		<article className="row-span-5 grid grid-rows-subgrid gap-y-3.5 rounded-[20px] border border-line bg-surface p-7">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<span className="font-mono text-[13px] text-muted">{domain}</span>
				<span className={soonBadge}>Launching soon</span>
			</div>
			<h3 className="flex items-center gap-3 text-[26px] font-semibold tracking-[-0.03em] text-ink">
				{mark}
				<span>
					{name}
					<span aria-hidden="true" className={cn("ml-0.5 inline-block size-[7px] bg-[#ff5b3a] align-baseline", dot)} />
				</span>
			</h3>
			<p className="text-[15.5px] leading-relaxed text-ink">{lead}</p>
			<p className="text-[14.5px] leading-relaxed text-body">{body}</p>
			<div className="self-end pt-1.5">
				<a
					href={`https://${domain}`}
					{...external}
					className="inline-flex min-h-11 items-center gap-2 rounded-xl bg-inverse px-4 text-sm font-semibold text-inverse-ink hover:opacity-90"
				>
					Visit {name} ↗
				</a>
			</div>
		</article>
	);
}

export default function Projects() {
	return (
		<div className="mx-auto max-w-[1200px] px-6 pt-[72px] pb-24">
			<header className="mb-10 max-w-[760px]">
				<h1 className="text-[clamp(2rem,4vw,3.25rem)] font-semibold leading-[1.02] tracking-[-0.05em] text-ink">
					Projects
				</h1>
				<p className="mt-4 max-w-[600px] text-lg leading-relaxed text-body">
					Open-source identity and cryptography infrastructure for World, and sovereign agentic software.
				</p>
			</header>

			{/* World Portal feature */}
			<section
				aria-labelledby="wp-title"
				className="relative overflow-hidden rounded-[28px] bg-[#f3f2f0] text-[#2c2c2c] dark:bg-[#1c1b1a] dark:text-[#ecebe8]"
			>
				<div className="flex flex-wrap items-center gap-x-12 gap-y-10 py-12 pl-6 sm:pl-12">
					<div className="flex min-w-0 flex-[999_1_400px] flex-col gap-[18px] pr-6 sm:pr-12">
						<div className="flex flex-wrap items-center gap-3">
							<span className="inline-flex items-center gap-2.5 text-[19px] font-medium tracking-[-0.015em]">
								<WorldMark className="size-[26px]" />
								World Foundation
							</span>
							<span className="inline-flex h-7 items-center rounded-full bg-[#2c2c2c] px-3 text-[12.5px] font-medium text-[#f9f9f7] dark:bg-[#ecebe8] dark:text-[#1c1b1a]">
								Soon
							</span>
						</div>
						<h2
							id="wp-title"
							className={cn(
								interTight.className,
								"text-[clamp(2.5rem,5vw,4rem)] font-medium leading-[0.98] tracking-[-0.035em]",
							)}
						>
							World Portal
						</h2>
						<p className="max-w-[520px] text-[19px] leading-[1.45]">An ontology engine for the World Foundation.</p>
						<p className="max-w-[520px] text-[15px] leading-[1.55] text-[#575654] dark:text-[#b5b3ae]">
							A sovereign engine to power the operations of the World Foundation: an ontology with custom connectors,
							agents, workflows, UI pages, access control and auditability. Planning to open source the engine once
							it’s battle-tested in the real world.
						</p>
						<ul className="flex flex-wrap gap-2">
							{WORLD_PORTAL_FEATURES.map((feature) => (
								<li
									key={feature}
									className="inline-flex h-[34px] items-center whitespace-nowrap rounded-full bg-white px-3.5 text-sm font-medium dark:bg-white/10"
								>
									{feature}
								</li>
							))}
						</ul>
						<div aria-hidden="true" className="mt-2 flex flex-wrap gap-3">
						<svg className="absolute size-0">
							<defs>
								{ORBS.map(({ name, outline }) => (
									<clipPath key={name} id={`world-portal-${name}`} clipPathUnits="objectBoundingBox">
										<path d={outline} transform="scale(0.002976190476)" />
									</clipPath>
								))}
							</defs>
						</svg>
						{ORBS.map(({ name }) => (
							<Image
								key={name}
								src={`/projects/${name}.png`}
								alt=""
								width={64}
								height={64}
								className="size-16 shrink-0 object-cover"
								style={{ clipPath: `url(#world-portal-${name})` }}
							/>
						))}
						</div>
					</div>
					<div className="flex min-w-0 flex-[1_1_420px] items-center self-stretch">
						<div className="w-full overflow-hidden rounded-l-[18px] bg-white shadow-[0_40px_90px_-30px_rgba(30,28,24,.35),0_8px_24px_-12px_rgba(30,28,24,.18)]">
							<Image
								src="/projects/world-portal.jpg"
								alt="World Portal home screen"
								width={2640}
								height={2064}
								sizes="(max-width: 1024px) 100vw, 560px"
								className="block h-auto w-full"
								priority
							/>
						</div>
					</div>
				</div>
			</section>

			{/* Convergence Labs */}
			<section className="mt-20">
				<SectionHeader
					kicker={
						<>
							<ConvergenceMark />
							Convergence Labs
						</>
					}
					title="Developing agentic tooling"
					lede="Sovereign agentic software where you control your data with robust access control and privacy."
				/>
				<div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,320px),1fr))] gap-4">
					<ProductCard
						domain="portal.convergencelabs.xyz"
						name="Portal"
						mark={<PortalMark />}
						dot=""
						lead="The context layer for your life. People, plans, notes, habits, health and money in one connected database, on your own computer."
						body="Everything connects: a note about someone shows up on their page, and you can build your own views from what you already track. Bring your AI assistants in with only the access you give them, and they check with you before changing anything."
					/>
					<ProductCard
						domain="epicenter.convergencelabs.xyz"
						name="Epicenter"
						mark={<EpicenterMark />}
						dot="ml-[2px] rounded-full"
						lead={
							<>
								All your chats in one self-hosted inbox.{" "}
								{CHANNELS.map((c, i) => (
									<span key={c.name}>
										<span className={cn("inline-flex items-center gap-[5px] whitespace-nowrap font-semibold", c.color)}>
											<Image
												src={c.icon}
												alt={"iconOnly" in c ? c.name : ""}
												width={16}
												height={16}
												unoptimized
												className={cn("size-4 shrink-0 rounded-[3px]", "invertDark" in c && "dark:invert")}
											/>
											{!("iconOnly" in c) && c.name}
										</span>
										{i < CHANNELS.length - 1 ? ", " : " and "}
									</span>
								))}
								<span className="inline-flex items-center gap-[5px] whitespace-nowrap font-semibold text-body">
									<MailIcon />
									email
								</span>
								, with full history, on your own server.
							</>
						}
						body="Unified contacts, access control for the embedded Epicenter Agent (powered by nanocode) and any other external agents you use. The messaging layer of Portal."
					/>
				</div>
			</section>

			{/* World open source */}
			<section className="mt-20">
				<SectionHeader
					kicker={
						<>
							<WorldMark className="size-8 text-ink" />
							World
						</>
					}
					title="Identity and cryptography"
					lede="Cryptography (ZK and MPC), distributed systems, Ethereum and systems engineering. Worked on the Tools for Humanity protocol team and at the World Foundation."
				/>
				<div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,320px),1fr))] gap-4">
					{WORLD_REPOS.map((r) => (
						<article key={r.repo} className="flex flex-col rounded-[20px] border border-line bg-surface px-6 pt-[22px] pb-3.5">
							<span className="flex items-center gap-2 font-mono text-[12.5px] text-muted [overflow-wrap:anywhere]">
								<WorldMark className="size-3.5 text-ink" />
								<span className="min-w-0">{r.repo}</span>
							</span>
							<h3 className="mt-2 flex items-center gap-2.5 text-xl font-semibold leading-[1.25] tracking-[-0.02em] text-ink">
								{r.logo && <Image src={r.logo} alt="" width={24} height={24} unoptimized className="size-6 shrink-0" />}
								{r.title}
							</h3>
							<p className="mt-1.5 text-[14.5px] leading-[1.55] text-body">{r.description}</p>
							<ul className="mt-3 flex flex-wrap gap-1.5">
								{r.tags.map((tag) => (
									<li key={tag} className={cn("rounded-full px-2.5 py-[3px] text-[12.5px] font-medium", tagClass(tag))}>
										{tag}
									</li>
								))}
							</ul>
							<div className="mt-auto flex flex-wrap items-center gap-x-5 pt-2.5">
								<a href={r.url} {...external} className={cardLink}>
									<GitHubIcon className="size-4" />
									View on GitHub
								</a>
								{r.site && (
									<a href={r.site} {...external} className={cardLink}>
										<GlobeIcon />
										{r.site.replace("https://", "")}
									</a>
								)}
							</div>
						</article>
					))}
				</div>
			</section>

			{/* Also contributing to */}
			<section className="mt-20">
				<Eyebrow className="mb-4">Also contributing to</Eyebrow>
				<div className="flex flex-wrap gap-4">
					<a
						href="https://github.com/paradigmxyz/centaur"
						{...external}
						className="flex min-w-0 flex-[0_1_auto] items-center justify-between gap-4 rounded-[20px] border border-line bg-surface px-6 py-5 hover:border-line-strong"
					>
						<span className="flex min-w-0 items-center gap-3.5">
							<Image src="/projects/centaur.svg" alt="" width={44} height={44} unoptimized className="size-11 shrink-0 dark:invert" />
							<span className="flex min-w-0 flex-col gap-1">
								<span className="font-mono text-[12.5px] text-muted">paradigmxyz/centaur</span>
								<span className="text-base font-semibold tracking-[-0.01em] text-ink sm:whitespace-nowrap">
									Multiplayer, self-hosted, secure agents
								</span>
							</span>
						</span>
						<span aria-hidden="true" className="text-lg text-ink">
							↗
						</span>
					</a>
				</div>
			</section>
		</div>
	);
}
