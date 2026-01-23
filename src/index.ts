import { BVBRCClient, rql } from "../dist/index.js";
import {
	formatNumber,
	printHeader,
	printKV,
	printSubheader,
	printTable,
} from "./utils.js";

async function main() {
	printHeader("BV-BRC TypeScript Client Examples");

	console.log("This demonstrates the key features of the bvbrc-ts-client.");
	console.log("The client provides type-safe access to the BV-BRC Data API.\n");

	// Example 0: Create a client instance
	printSubheader("0. Creating a Client Instance");
	const client = new BVBRCClient();
	console.log("\nClient initialized with default API endpoint.");

	// Example 1: Get a single genome
	printSubheader("1. Fetching a Single Genome");

	const genome = await client.getGenome("83332.12");
	console.log("\nFetched Mycobacterium tuberculosis H37Rv:");
	printKV("Genome ID", genome.genome_id);
	printKV("Name", genome.genome_name);
	printKV("Length", `${formatNumber(genome.genome_length)} bp`);
	printKV(
		"GC Content",
		genome.gc_content ? `${genome.gc_content.toFixed(1)}%` : undefined,
	);
	printKV("Contigs", genome.contigs);
	printKV("Status", genome.genome_status);
	printKV("Taxon ID", genome.taxon_id);

	// Example 2: Query genomes with RQL string
	printSubheader("2. Query with RQL String");

	const queryResult = await client.queryGenomes("eq(host_name,Human)", {
		limit: 5,
		select: ["genome_id", "genome_name", "host_name", "genome_length"],
	});

	console.log(
		`\nFound ${formatNumber(queryResult.total)} human pathogen genomes.`,
	);
	console.log(`Showing first ${queryResult.length}:\n`);

	printTable(queryResult.items, ["genome_id", "genome_name", "genome_length"]);

	// Example 3: Query with type-safe RQL builder
	printSubheader("3. Type-Safe RQL Builder");

	const query = rql("genome")
		.eq("host_name", "Human")
		.gt("genome_length", 4000000)
		.select(["genome_id", "genome_name", "genome_length", "gc_content"])
		.sort(["-genome_length"])
		.limit(5);

	console.log("\nBuilt query:", query.toString());

	const builderResult = await client.queryGenomes(query);
	console.log(
		`\nFound ${formatNumber(builderResult.total)} genomes > 4Mbp from human hosts:\n`,
	);

	printTable(builderResult.items, [
		"genome_id",
		"genome_name",
		"genome_length",
	]);

	// Example 4: Pagination info
	printSubheader("4. Pagination Information");

	console.log("\nQueryResult provides pagination metadata:");
	printKV("Items in result", builderResult.length);
	printKV("Start offset", builderResult.start);
	printKV("End offset", builderResult.end);
	printKV("Total matches", builderResult.total);
	printKV("Has more", builderResult.hasMore);

	// Example 5: Taxonomy lookup
	printSubheader("5. Taxonomy Lookup");

	const taxon = await client.getTaxonomy("1763");
	console.log("\nMycobacterium genus:");
	printKV("Taxon ID", taxon.taxon_id);
	printKV("Name", taxon.taxon_name);
	printKV("Rank", taxon.taxon_rank);
	printKV("Genome Count", taxon.genome_count);
	printKV("Parent ID", taxon.parent_id);

	// Example 6: Antimicrobial resistance query
	printSubheader("6. AMR Data Query");

	const amrQuery = rql("genome_amr")
		.eq("antibiotic", "isoniazid")
		.eq("resistant_phenotype", "Resistant")
		.select(["genome_id", "genome_name", "antibiotic", "resistant_phenotype"])
		.limit(5);

	const amrResult = await client.queryGenomeAMRs(amrQuery);
	console.log(
		`\nFound ${formatNumber(amrResult.total)} isoniazid-resistant records:\n`,
	);

	printTable(amrResult.items, [
		"genome_id",
		"antibiotic",
		"resistant_phenotype",
	]);

	// Example 7: Specialty genes
	printSubheader("7. Specialty Genes Query");

	const spQuery = rql("sp_gene")
		.eq("genome_id", "83332.12")
		.select(["patric_id", "gene", "product", "property", "source"])
		.limit(5);

	const spResult = await client.querySpecialtyGenes(spQuery);
	console.log(
		`\nSpecialty genes in M. tuberculosis H37Rv (${formatNumber(spResult.total)} total):\n`,
	);

	printTable(spResult.items, ["gene", "property", "source"]);

	// Summary
	console.log("\nSummary of examples:");
	console.log("  1. Creating a client instance");
	console.log("  2. Fetching a single genome by ID");
	console.log("  3. Querying with RQL strings");
	console.log("  4. Using the type-safe RQL builder");
	console.log("  5. Working with pagination metadata");
	console.log("  6. Taxonomy lookups");
	console.log("  7. Querying AMR data");
	console.log("  8. Querying specialty genes");

	console.log("\nFor more detailed examples, run the individual scripts:");
	console.log("  npm run basic      - Basic queries");
	console.log("  npm run genome     - Genome analysis");
	console.log("  npm run amr        - AMR analysis");
	console.log("  npm run taxonomy   - Taxonomy navigation");
	console.log("  npm run features   - Feature queries");
	console.log("  npm run rql        - RQL builder example");
	console.log("  npm run pagination - Pagination example");
	console.log("  npm run all        - All detailed examples");
}

main().catch((error) => {
	console.error("Error running demo:", error);
	process.exit(1);
});
