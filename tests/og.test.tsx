import { describe, expect, spyOn, test } from "bun:test";
import sharp from "sharp";
import { renderOg, type OgSpec } from "@/lib/og";

const long = "A very long title about verifiable computation, zero knowledge proofs and distributed systems at planetary scale ".repeat(2);

const specs: Record<string, OgSpec> = {
	site: { kind: "site" },
	about: { kind: "about", title: "Dominik Clemente", description: "Research, engineering, and angel investing." },
	section: { kind: "section", title: "Writing", description: "Notes." },
	post: { kind: "post", title: long, description: long, date: "Jul 22, 2026", readingMinutes: 20 },
	job: {
		kind: "job",
		title: long,
		company: "Commonware",
		meta: ["United States", "Remote", "$250K"],
		affiliation: "Network",
	},
	candidate: {
		kind: "candidate",
		name: "Eric Woolsey",
		title: "Protocol Engineer",
		status: "Actively Looking",
		imageUrl: "http://127.0.0.1:1/missing.png",
		meta: ["Canada"],
		skills: ["Rust", "TypeScript"],
		badges: ["Top"],
	},
};

describe("renderOg", () => {
	for (const [name, spec] of Object.entries(specs)) {
		test(`${name} renders a PNG`, async () => {
			const res = await renderOg(spec);
			expect(res.status).toBe(200);
			expect(res.headers.get("content-type")).toBe("image/png");
			const bytes = new Uint8Array(await res.arrayBuffer());
			expect(Array.from(bytes.slice(0, 4))).toEqual([0x89, 0x50, 0x4e, 0x47]);
			if (process.env.OG_DUMP) await Bun.write(`${process.env.OG_DUMP}/${name}.png`, bytes);
		});
	}
});

test("job and company cards render remote SVG logos instead of a placeholder", async () => {
	const svg = '<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64"><rect width="64" height="64" fill="#00ff00"/></svg>';
	const fetchLogo = spyOn(globalThis, "fetch");
	try {
		const logoUrl = "https://example.com/logo.svg";
		const cards: OgSpec[] = [
			{ kind: "job", title: "Engineer", company: "Example", affiliation: "Network", logoUrl, meta: [] },
			{ kind: "company", name: "Example", roles: "2 open roles", logoUrl },
		];
		for (const card of cards) {
			fetchLogo.mockResolvedValueOnce(new Response(svg, { headers: { "Content-Type": "image/svg+xml; charset=utf-8" } }));
			const response = await renderOg(card);
			const pixels = await sharp(Buffer.from(await response.arrayBuffer())).removeAlpha().raw().toBuffer();
			expect(pixels.includes(Buffer.from([0, 255, 0, 0, 255, 0]))).toBe(true);
		}
	} finally {
		fetchLogo.mockRestore();
	}
});
