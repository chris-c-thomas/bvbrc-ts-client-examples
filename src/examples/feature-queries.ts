import { BVBRCClient, rql } from "../../dist/index.js";
import {
	formatNumber,
	printHeader,
	printSubheader,
	printTable,
	truncate,
} from "../utils.js";

async function main() {
	printHeader("Feature Queries Demo");

	const client = new BVBRCClient();
	const genomeId = "83332.12"; // M. tuberculosis H37Rv

	// Get all features for a genome
	printSubheader("Features Overview");

	const allFeatures = await client.getGenomeFeatures(genomeId, {
		select: ["feature_id", "feature_type"],
		limit: 10000,
	});

	console.log(
		`\nTotal features in ${genomeId}: ${formatNumber(allFeatures.total)}\n`,
	);

	// Count by type
	const typeCounts = new Map<string, number>();
	for (const f of allFeatures.items) {
		const type = f.feature_type ?? "unknown";
		typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);
	}

	console.log("Feature type distribution:");
	for (const [type, count] of [...typeCounts.entries()].sort(
		(a, b) => b[1] - a[1],
	)) {
		console.log(`  ${type.padEnd(20)} ${formatNumber(count).padStart(6)}`);
	}

	// Query CDS features
	printSubheader("CDS (Protein-Coding) Features");

	const cdsFeatures = await client.queryGenomeFeatures(
		rql("genome_feature")
			.eq("genome_id", genomeId)
			.eq("feature_type", "CDS")
			.select([
				"patric_id",
				"gene",
				"product",
				"start",
				"end",
				"strand",
				"aa_length",
			])
			.limit(10),
	);

	console.log(`\nCDS features (${formatNumber(cdsFeatures.total)} total):\n`);
	printTable(cdsFeatures.items, ["patric_id", "gene", "product", "aa_length"]);

	// Search for genes by product name
	printSubheader("Search by Product Name");

	const polymerases = await client.queryGenomeFeatures(
		rql("genome_feature")
			.eq("genome_id", genomeId)
			.keyword("polymerase")
			.select(["patric_id", "gene", "product", "aa_length"])
			.limit(10),
	);

	console.log(
		`\nFeatures with "polymerase" in product (${formatNumber(polymerases.total)} total):\n`,
	);
	for (const f of polymerases.items) {
		console.log(`  ${f.gene ?? f.patric_id}`);
		console.log(`    ${truncate(f.product, 60)}`);
		console.log();
	}

	// Find essential genes
	printSubheader("Essential Genes (Specialty Genes)");

	const essentialGenes = await client.querySpecialtyGenes(
		rql("sp_gene")
			.eq("genome_id", genomeId)
			.eq("property", "Essential Gene")
			.select(["patric_id", "gene", "product", "source"])
			.limit(10),
	);

	console.log(
		`\nEssential genes (${formatNumber(essentialGenes.total)} total):\n`,
	);
	printTable(essentialGenes.items, ["gene", "product", "source"]);

	// Find virulence factors
	printSubheader("Virulence Factors");

	const virulenceGenes = await client.querySpecialtyGenes(
		rql("sp_gene")
			.eq("genome_id", genomeId)
			.eq("property", "Virulence Factor")
			.select(["patric_id", "gene", "product", "source", "function"])
			.limit(10),
	);

	console.log(
		`\nVirulence factors (${formatNumber(virulenceGenes.total)} total):\n`,
	);
	printTable(virulenceGenes.items, ["gene", "product", "source"]);

	// Get features with GO annotations
	printSubheader("Features with GO Annotations");

	const goFeatures = await client.queryGenomeFeatures(
		rql("genome_feature")
			.eq("genome_id", genomeId)
			.eq("feature_type", "CDS")
			.select(["patric_id", "gene", "product", "go"])
			.limit(5),
	);

	console.log("\nFeatures with GO terms:\n");
	for (const f of goFeatures.items) {
		if (f.go && f.go.length > 0) {
			console.log(`  ${f.gene ?? f.patric_id}: ${f.product ?? ""}`);
			console.log(
				`    GO: ${f.go.slice(0, 3).join(", ")}${f.go.length > 3 ? "..." : ""}`,
			);
			console.log();
		}
	}

	// Get features at a specific position
	printSubheader("Features at Specific Position");

	const positionQuery = rql("genome_feature")
		.eq("genome_id", genomeId)
		.gt("start", 1000000)
		.lt("end", 1010000)
		.select(["patric_id", "gene", "feature_type", "start", "end", "strand"])
		.sort(["+start"])
		.limit(10);

	const positionFeatures = await client.queryGenomeFeatures(positionQuery);

	console.log("\nFeatures between positions 1,000,000 and 1,010,000:\n");
	printTable(positionFeatures.items, [
		"patric_id",
		"gene",
		"feature_type",
		"start",
		"end",
		"strand",
	]);

	// Get pathway annotations
	printSubheader("Pathway Annotations");

	const pathways = await client.queryPathways(
		rql("pathway")
			.eq("genome_id", genomeId)
			.select([
				"patric_id",
				"gene",
				"pathway_name",
				"ec_number",
				"pathway_class",
			])
			.limit(10),
	);

	console.log(
		`\nPathway annotations (${formatNumber(pathways.total)} total):\n`,
	);
	printTable(pathways.items, ["gene", "pathway_name", "ec_number"]);

	// Get subsystem annotations
	printSubheader("Subsystem Annotations");

	const subsystems = await client.querySubsystems(
		rql("subsystem")
			.eq("genome_id", genomeId)
			.eq("active", "active")
			.select([
				"patric_id",
				"gene",
				"subsystem_name",
				"role_name",
				"superclass",
			])
			.limit(10),
	);

	console.log(
		`\nActive subsystems (${formatNumber(subsystems.total)} total):\n`,
	);
	printTable(subsystems.items, ["gene", "subsystem_name", "superclass"]);

	// Features across multiple genomes
	printSubheader("Compare Features Across Genomes");

	const genomes = ["83332.12", "83332.111", "83332.283"];

	console.log("\nCDS counts across genomes:\n");
	for (const gid of genomes) {
		const cds = await client.queryGenomeFeatures(
			rql("genome_feature")
				.eq("genome_id", gid)
				.eq("feature_type", "CDS")
				.select(["feature_id"])
				.limit(1),
		);
		console.log(`  ${gid}: ${formatNumber(cds.total)} CDS`);
	}

	printHeader("Feature Queries Demo Complete");
}

main().catch((error) => {
	console.error("Error:", error);
	process.exit(1);
});
