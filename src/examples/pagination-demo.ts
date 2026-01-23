import type { Genome } from "../../dist/index.js";
import { BVBRCClient, rql } from "../../dist/index.js";
import {
	formatNumber,
	printHeader,
	printKV,
	printSubheader,
	printTable,
} from "../utils.js";

async function main() {
	printHeader("Pagination Demo");

	const client = new BVBRCClient();

	// Understanding QueryResult
	printSubheader("QueryResult Structure");

	const result = await client.queryGenomes(
		rql("genome").eq("taxon_id", 1773).limit(10),
		{ select: ["genome_id", "genome_name"] },
	);

	console.log("\nQueryResult properties:");
	printKV("items", `Array of ${result.items.length} items`);
	printKV("start", result.start);
	printKV("end", result.end);
	printKV("total", formatNumber(result.total));
	printKV("length", result.length);
	printKV("hasMore", result.hasMore);

	// Manual pagination
	printSubheader("Manual Pagination");

	const pageSize = 5;
	let pageNum = 0;
	let offset = 0;

	console.log(`\nFetching M. tuberculosis genomes in pages of ${pageSize}:\n`);

	while (pageNum < 3) {
		// Only show first 3 pages
		const page = await client.queryGenomes(
			rql("genome")
				.eq("taxon_id", 1773)
				.select(["genome_id", "genome_name"])
				.limit(pageSize, offset),
		);

		console.log(
			`Page ${pageNum + 1}: items ${page.start}-${page.end} of ${formatNumber(page.total)}`,
		);

		for (const genome of page.items) {
			console.log(`  - ${genome.genome_id}: ${genome.genome_name}`);
		}

		if (!page.hasMore) {
			console.log("\n(No more pages)");
			break;
		}

		offset = page.end + 1;
		pageNum++;
		console.log();
	}

	// Async generator for all results
	printSubheader("Async Generator Pattern");

	async function* getAllGenomes(
		taxonId: number,
		pageSize = 100,
	): AsyncGenerator<Genome> {
		let offset = 0;

		while (true) {
			const page = await client.queryGenomes(
				rql("genome").eq("taxon_id", taxonId).limit(pageSize, offset),
			);

			for (const genome of page.items) {
				yield genome;
			}

			if (!page.hasMore) {
				break;
			}

			offset = page.end + 1;
		}
	}

	console.log("\nUsing async generator (first 10 items):");

	let count = 0;
	for await (const genome of getAllGenomes(1773, 5)) {
		console.log(`  ${count + 1}. ${genome.genome_name}`);
		count++;
		if (count >= 10) break;
	}

	// Collect all results
	printSubheader("Collect All Results");

	async function collectAll<T>(
		queryFn: (
			offset: number,
		) => Promise<{ items: T[]; hasMore: boolean; end: number }>,
		maxItems = 100,
	): Promise<T[]> {
		const allItems: T[] = [];
		let offset = 0;

		while (allItems.length < maxItems) {
			const page = await queryFn(offset);
			allItems.push(...page.items);

			if (!page.hasMore || allItems.length >= maxItems) {
				break;
			}

			offset = page.end + 1;
		}

		return allItems.slice(0, maxItems);
	}

	console.log("\nCollecting up to 25 genomes:");

	const allGenomes = await collectAll(async (offset) => {
		return await client.queryGenomes(
			rql("genome")
				.eq("taxon_id", 1773)
				.select(["genome_id", "genome_name"])
				.limit(10, offset),
		);
	}, 25);

	console.log(`\nCollected ${allGenomes.length} genomes:`);
	for (const g of allGenomes.slice(0, 5)) {
		console.log(`  - ${g.genome_name}`);
	}
	console.log(`  ... and ${allGenomes.length - 5} more`);

	// Progress tracking
	printSubheader("Progress Tracking");

	async function fetchWithProgress(taxonId: number, maxPages = 5) {
		const pageSize = 10;
		let offset = 0;
		let pagesProcessed = 0;
		let totalProcessed = 0;

		console.log("\nFetching with progress:");

		while (pagesProcessed < maxPages) {
			const page = await client.queryGenomes(
				rql("genome")
					.eq("taxon_id", taxonId)
					.select(["genome_id"])
					.limit(pageSize, offset),
			);

			totalProcessed += page.items.length;
			pagesProcessed++;

			const percent = Math.min(100, (totalProcessed / page.total) * 100);
			const bar =
				"█".repeat(Math.floor(percent / 5)) +
				"░".repeat(20 - Math.floor(percent / 5));

			process.stdout.write(
				`\r  [${bar}] ${percent.toFixed(1)}% (${totalProcessed}/${page.total})`,
			);

			if (!page.hasMore) {
				break;
			}

			offset = page.end + 1;
		}

		console.log("\n");
		return totalProcessed;
	}

	await fetchWithProgress(1773);

	// Parallel page fetching (for independent pages)
	printSubheader("Batch Processing");

	async function processBatches(genomeIds: string[]) {
		const batchSize = 3;
		const results: Array<{ id: string; name: string | undefined }> = [];

		console.log(
			`\nProcessing ${genomeIds.length} genomes in batches of ${batchSize}:`,
		);

		for (let i = 0; i < genomeIds.length; i += batchSize) {
			const batch = genomeIds.slice(i, i + batchSize);

			const batchResults = await Promise.all(
				batch.map(async (id) => {
					try {
						const genome = await client.getGenome(id);
						return { id, name: genome.genome_name };
					} catch {
						return { id, name: undefined };
					}
				}),
			);

			results.push(...batchResults);
			console.log(
				`  Processed batch ${Math.floor(i / batchSize) + 1}: ${batch.join(", ")}`,
			);
		}

		return results;
	}

	const genomeIds = [
		"83332.12",
		"83332.111",
		"83332.283",
		"83332.1",
		"83332.2",
	];
	const batchResults = await processBatches(genomeIds);

	console.log("\nBatch results:");
	printTable(batchResults, ["id", "name"]);

	// Download mode for large queries
	printSubheader("Download Mode");

	console.log("\nFor queries exceeding 25,000 rows, enable download mode:");
	console.log('\n  const result = await client.query("genome", query, {');
	console.log("    limit: 100000,");
	console.log("    download: true  // Enables Download header");
	console.log("  });");

	console.log('\nThis sets the HTTP header "Download: true" which bypasses');
	console.log("the API's default row limit.");

	printHeader("Pagination Demo Complete");
}

main().catch((error) => {
	console.error("Error:", error);
	process.exit(1);
});
