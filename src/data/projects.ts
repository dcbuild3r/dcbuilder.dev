export const WORLD_PORTAL = {
  title: "World Portal",
  image: "/projects/world-portal.jpg",
  description:
    "A sovereign engine to power the operations of the World Foundation: an ontology with custom connectors, agents, workflows, UI pages, access control and auditability. Planning to open source the engine once it’s battle-tested in the real world.",
};

export const PORTAL = {
  title: "Portal",
  domain: "portal.convergencelabs.xyz",
  lead: "The context layer for your life. People, plans, notes, habits, health and money in one connected database, on your own computer.",
  description: "Everything connects: a note about someone shows up on their page, and you can build your own views from what you already track. Bring your AI assistants in with only the access you give them, and they check with you before changing anything.",
};

export const EPICENTER = {
  title: "Epicenter",
  domain: "epicenter.convergencelabs.xyz",
  lead: "All your chats in one self-hosted inbox.",
  description: "Unified contacts, access control for the embedded Epicenter Agent (powered by nanocode) and any other external agents you use. The messaging layer of Portal.",
};

export const CENTAUR = {
  title: "Centaur",
  repo: "paradigmxyz/centaur",
  url: "https://github.com/paradigmxyz/centaur",
  image: "/projects/centaur.svg",
  description: "Multiplayer, self-hosted, secure agents",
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

export const WORLD_REPOS: Repo[] = [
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
		repo: "worldcoin/semaphore-rs",
		title: "semaphore-rs",
		tags: ["Rust", "Groth16", "ZK"],
		url: "https://github.com/worldcoin/semaphore-rs",
		description:
			"Rust toolkit for Semaphore with identity commitments, Poseidon Merkle trees, and Groth16 proof generation and verification.",
	},
	{
		repo: "dcbuild3r/ptau-deserializer",
		title: "ptau-deserializer",
		tags: ["Go", "gnark", "Groth16"],
		url: "https://github.com/dcbuild3r/ptau-deserializer",
		description: "Converts .ptau Powers of Tau files into gnark trusted setup objects, so Groth16 BN254 ceremonies done for snarkjs can be reused in gnark.",
	},
];
