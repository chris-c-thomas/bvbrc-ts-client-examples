import { BVBRCClient, rql } from "../../dist/index.js";
import {
	formatNumber,
	printHeader,
	printKV,
	printSubheader,
	printTable,
} from "../utils.js";

async function main() {
	printHeader("Antimicrobial Resistance (AMR) Analysis Demo");

	const client = new BVBRCClient();

	// Query antibiotics reference data
	printSubheader("Antibiotic Reference Data");

	const antibiotics = await client.queryAntibiotics(
		rql("antibiotics")
			.keyword("isoniazid")
			.select([
				"antibiotic_name",
				"molecular_formula",
				"molecular_weight",
				"mechanism_of_action",
			])
			.limit(5),
	);

	console.log('\nAntibiotics matching "isoniazid":\n');
	for (const ab of antibiotics.items) {
		printKV("Name", ab.antibiotic_name);
		printKV("Formula", ab.molecular_formula);
		printKV("Weight", ab.molecular_weight);
		printKV("Mechanism", ab.mechanism_of_action?.join("; "));
		console.log();
	}

	// Find resistant genomes
	printSubheader("Isoniazid-Resistant Genomes");

	const resistantQuery = rql("genome_amr")
		.eq("antibiotic", "isoniazid")
		.eq("resistant_phenotype", "Resistant")
		.select([
			"genome_id",
			"genome_name",
			"antibiotic",
			"resistant_phenotype",
			"laboratory_typing_method",
			"evidence",
		])
		.limit(10);

	const resistant = await client.queryGenomeAMRs(resistantQuery);

	console.log(
		`\nIsoniazid-resistant genomes (${formatNumber(resistant.total)} total):\n`,
	);
	printTable(resistant.items, [
		"genome_id",
		"antibiotic",
		"resistant_phenotype",
		"evidence",
	]);

	// Find susceptible genomes
	printSubheader("Isoniazid-Susceptible Genomes");

	const susceptible = await client.queryGenomeAMRs(
		rql("genome_amr")
			.eq("antibiotic", "isoniazid")
			.eq("resistant_phenotype", "Susceptible")
			.select(["genome_id", "genome_name", "antibiotic", "resistant_phenotype"])
			.limit(5),
	);

	console.log(
		`\nIsoniazid-susceptible genomes (${formatNumber(susceptible.total)} total):\n`,
	);
	printTable(susceptible.items, [
		"genome_id",
		"antibiotic",
		"resistant_phenotype",
	]);

	// AMR profile for a specific genome
	printSubheader("AMR Profile for a Genome");

	const genomeId = "83332.12";
	const amrProfile = await client.queryGenomeAMRs(
		rql("genome_amr")
			.eq("genome_id", genomeId)
			.select([
				"antibiotic",
				"resistant_phenotype",
				"measurement",
				"measurement_value",
				"measurement_unit",
			])
			.limit(20),
	);

	console.log(`\nAMR profile for ${genomeId} (${amrProfile.total} records):\n`);
	if (amrProfile.items.length > 0) {
		printTable(amrProfile.items, [
			"antibiotic",
			"resistant_phenotype",
			"measurement_value",
		]);
	} else {
		console.log("  No AMR data available for this genome.");
	}

	// Multi-drug resistant genomes (resistant to multiple antibiotics)
	printSubheader("Multi-Drug Resistance Analysis");

	// Find genomes resistant to rifampicin
	const rifResistant = await client.queryGenomeAMRs(
		rql("genome_amr")
			.eq("antibiotic", "rifampicin")
			.eq("resistant_phenotype", "Resistant")
			.select(["genome_id"])
			.limit(1000),
	);

	console.log(
		`\nRifampicin-resistant genomes: ${formatNumber(rifResistant.total)}`,
	);
	console.log(`Isoniazid-resistant genomes: ${formatNumber(resistant.total)}`);

	// Find overlap (MDR-TB would be resistant to both)
	const rifGenomeIds = new Set(rifResistant.items.map((r) => r.genome_id));
	const isoGenomeIds = new Set(resistant.items.map((r) => r.genome_id));

	const mdrCount = [...isoGenomeIds].filter((id) =>
		rifGenomeIds.has(id),
	).length;
	console.log(`\nGenomes resistant to both (from sampled data): ${mdrCount}`);

	// Specialty genes related to AMR
	printSubheader("AMR-Related Specialty Genes");

	const amrGenes = await client.querySpecialtyGenes(
		rql("sp_gene")
			.eq("property", "Antibiotic Resistance")
			.select(["patric_id", "gene", "product", "source", "antibiotics"])
			.limit(10),
	);

	console.log(
		`\nAntibiotic resistance genes (${formatNumber(amrGenes.total)} total):\n`,
	);
	printTable(amrGenes.items, ["gene", "product", "source"]);

	// AMR genes in a specific genome
	printSubheader("AMR Genes in M. tuberculosis H37Rv");

	const genomeAmrGenes = await client.querySpecialtyGenes(
		rql("sp_gene")
			.eq("genome_id", "83332.12")
			.eq("property", "Antibiotic Resistance")
			.select(["patric_id", "gene", "product", "antibiotics", "source"])
			.limit(10),
	);

	console.log(
		`\nAMR genes in 83332.12 (${formatNumber(genomeAmrGenes.total)} total):\n`,
	);
	for (const gene of genomeAmrGenes.items) {
		console.log(`  ${gene.gene ?? gene.patric_id}`);
		console.log(`    Product: ${gene.product ?? "(unknown)"}`);
		console.log(
			`    Antibiotics: ${gene.antibiotics?.join(", ") ?? "(not specified)"}`,
		);
		console.log();
	}

	printHeader("AMR Analysis Demo Complete");
}

main().catch((error) => {
	console.error("Error:", error);
	process.exit(1);
});
