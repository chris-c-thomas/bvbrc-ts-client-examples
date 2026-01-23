import { BVBRCClient, rql } from "../../dist/index.js";
import {
	formatNumber,
	printHeader,
	printKV,
	printSubheader,
	printTable,
} from "../utils.js";

async function main() {
	printHeader("Genome Analysis Demo");

	const client = new BVBRCClient();
	const genomeId = "83332.12"; // M. tuberculosis H37Rv

	// Get detailed genome information
	printSubheader("Detailed Genome Information");

	const genome = await client.getGenome(genomeId);

	console.log("\nGenome Metadata:");
	printKV("ID", genome.genome_id);
	printKV("Name", genome.genome_name);
	printKV("Organism", genome.organism_name);
	printKV("Status", genome.genome_status);

	console.log("\nTaxonomy:");
	printKV("Taxon ID", genome.taxon_id);
	printKV("Superkingdom", genome.superkingdom);
	printKV("Phylum", genome.phylum);
	printKV("Class", genome.class);
	printKV("Order", genome.order);
	printKV("Family", genome.family);
	printKV("Genus", genome.genus);
	printKV("Species", genome.species);

	console.log("\nAssembly Statistics:");
	printKV("Length", `${formatNumber(genome.genome_length)} bp`);
	printKV(
		"GC Content",
		genome.gc_content ? `${genome.gc_content.toFixed(2)}%` : undefined,
	);
	printKV("Contigs", genome.contigs);
	printKV("Chromosomes", genome.chromosomes);
	printKV("Plasmids", genome.plasmids);
	printKV("Contig N50", formatNumber(genome.contig_n50));
	printKV("Contig L50", genome.contig_l50);

	console.log("\nAnnotation Statistics:");
	printKV("CDS", formatNumber(genome.cds));
	printKV("tRNA", genome.trna);
	printKV("rRNA", genome.rrna);
	printKV("Hypothetical CDS", formatNumber(genome.hypothetical_cds));
	printKV(
		"Hypothetical Ratio",
		genome.hypothetical_cds_ratio
			? `${(genome.hypothetical_cds_ratio * 100).toFixed(1)}%`
			: undefined,
	);

	console.log("\nQuality Metrics:");
	printKV(
		"Coarse Consistency",
		genome.coarse_consistency
			? `${genome.coarse_consistency.toFixed(1)}%`
			: undefined,
	);
	printKV(
		"Fine Consistency",
		genome.fine_consistency
			? `${genome.fine_consistency.toFixed(1)}%`
			: undefined,
	);
	printKV(
		"CheckM Completeness",
		genome.checkm_completeness
			? `${genome.checkm_completeness.toFixed(1)}%`
			: undefined,
	);
	printKV(
		"CheckM Contamination",
		genome.checkm_contamination
			? `${genome.checkm_contamination.toFixed(1)}%`
			: undefined,
	);
	printKV("Genome Quality", genome.genome_quality);

	// Get genome sequences (contigs/chromosomes)
	printSubheader("Genome Sequences");

	const sequences = await client.getGenomeSequences(genomeId, {
		select: [
			"sequence_id",
			"accession",
			"sequence_type",
			"length",
			"gc_content",
		],
		limit: 10,
	});

	console.log(`\nSequences (${formatNumber(sequences.total)} total):\n`);
	printTable(sequences.items, [
		"accession",
		"sequence_type",
		"length",
		"gc_content",
	]);

	// Get feature type distribution
	printSubheader("Feature Type Distribution");

	const features = await client.getGenomeFeatures(genomeId, {
		select: ["feature_type"],
		limit: 10000,
	});

	// Count by type
	const typeCounts = new Map<string, number>();
	for (const f of features.items) {
		const type = f.feature_type ?? "unknown";
		typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);
	}

	console.log(
		`\nFeature distribution (${formatNumber(features.total)} total features):\n`,
	);
	const sortedTypes = [...typeCounts.entries()].sort((a, b) => b[1] - a[1]);
	for (const [type, count] of sortedTypes) {
		console.log(`  ${type.padEnd(20)} ${formatNumber(count).padStart(6)}`);
	}

	// Find genomes from the same species
	printSubheader("Related Genomes (Same Species)");

	const related = await client.queryGenomes(
		rql("genome")
			.eq("taxon_id", genome.taxon_id ?? 0)
			.ne("genome_id", genomeId)
			.select([
				"genome_id",
				"genome_name",
				"genome_length",
				"isolation_country",
			])
			.sort(["-genome_length"])
			.limit(5),
	);

	console.log(
		`\nOther ${genome.species} genomes (${formatNumber(related.total)} total):\n`,
	);
	printTable(related.items, ["genome_id", "genome_name", "genome_length"]);

	// Compare with reference genome
	printSubheader("Reference Genome Comparison");

	const refGenomes = await client.queryGenomes(
		rql("genome")
			.eq("taxon_id", genome.taxon_id ?? 0)
			.eq("reference_genome", "Reference")
			.select(["genome_id", "genome_name", "genome_length", "cds"])
			.limit(5),
	);

	if (refGenomes.items.length > 0) {
		console.log("\nReference genomes for this species:\n");
		printTable(refGenomes.items, [
			"genome_id",
			"genome_name",
			"genome_length",
			"cds",
		]);
	} else {
		console.log("\nNo reference genomes found for this species.");
	}

	printHeader("Genome Analysis Demo Complete");
}

main().catch((error) => {
	console.error("Error:", error);
	process.exit(1);
});
