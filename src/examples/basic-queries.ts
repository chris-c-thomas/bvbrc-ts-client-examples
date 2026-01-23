import { BVBRCClient, NotFound, rql } from "../../dist/index.js";
import {
	formatNumber,
	printHeader,
	printKV,
	printSubheader,
	printTable,
} from "../utils.js";

async function main() {
	printHeader("Basic Queries Demo");

	const client = new BVBRCClient();

	// Get a single genome by ID
	printSubheader("Get a Single Genome by ID");

	const genome = await client.getGenome("83332.12");
	console.log("\nRetrieved genome:");
	printKV("ID", genome.genome_id);
	printKV("Name", genome.genome_name);
	printKV("Status", genome.genome_status);
	printKV("Length", `${formatNumber(genome.genome_length)} bp`);
	printKV("GC%", genome.gc_content?.toFixed(2));
	printKV("Contigs", genome.contigs);

	// Handle not found errors
	printSubheader("Handle Not Found Errors");

	try {
		await client.getGenome("nonexistent-genome-id");
	} catch (error) {
		if (error instanceof NotFound) {
			console.log("\nCorrectly caught NotFound error:");
			console.log(`  ${error.message}`);
		}
	}

	// Query with RQL string
	printSubheader("Query with RQL String");

	const result1 = await client.queryGenomes("eq(genome_status,Complete)", {
		limit: 5,
		select: ["genome_id", "genome_name", "genome_status", "genome_length"],
	});

	console.log(`\nComplete genomes (${formatNumber(result1.total)} total):\n`);
	printTable(result1.items, ["genome_id", "genome_name", "genome_length"]);

	// Query with multiple conditions
	printSubheader("Query with Multiple Conditions");

	const result2 = await client.queryGenomes(
		"eq(host_name,Human)&eq(genome_status,Complete)&gt(genome_length,5000000)",
		{
			limit: 5,
			select: ["genome_id", "genome_name", "host_name", "genome_length"],
		},
	);

	console.log(
		`\nComplete human pathogen genomes > 5Mbp (${formatNumber(result2.total)} total):\n`,
	);
	printTable(result2.items, ["genome_id", "genome_name", "genome_length"]);

	// Use keyword search
	printSubheader("Keyword Search");

	const result3 = await client.queryGenomes("keyword(tuberculosis)", {
		limit: 5,
		select: ["genome_id", "genome_name", "taxon_id"],
	});

	console.log(
		`\nGenomes matching "tuberculosis" (${formatNumber(result3.total)} total):\n`,
	);
	printTable(result3.items, ["genome_id", "genome_name", "taxon_id"]);

	// Select specific fields
	printSubheader("Select Specific Fields");

	const result4 = await client.queryGenomes(
		rql("genome").eq("taxon_id", 1773).limit(3),
		{
			select: [
				"genome_id",
				"genome_name",
				"isolation_country",
				"collection_date",
			],
		},
	);

	console.log("\nM. tuberculosis genomes with collection info:\n");
	printTable(result4.items, [
		"genome_id",
		"genome_name",
		"isolation_country",
		"collection_date",
	]);

	// Query other data types
	printSubheader("Query Other Data Types");

	// Antibiotics
	const antibiotics = await client.queryAntibiotics(
		rql("antibiotics").keyword("penicillin").limit(3),
		{ select: ["antibiotic_name", "molecular_formula"] },
	);

	console.log('\nAntibiotics containing "penicillin":\n');
	printTable(antibiotics.items, ["antibiotic_name", "molecular_formula"]);

	// Gene Ontology
	const goTerms = await client.queryGeneOntologyRefs(
		rql("gene_ontology_ref").keyword("DNA binding").limit(3),
		{ select: ["go_id", "go_name", "ontology"] },
	);

	console.log('\nGO terms for "DNA binding":\n');
	printTable(goTerms.items, ["go_id", "go_name", "ontology"]);

	printHeader("Basic Queries Demo Complete");
}

main().catch((error) => {
	console.error("Error:", error);
	process.exit(1);
});
