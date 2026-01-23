import { BVBRCClient, rql } from "../../dist/index.js";
import {
	formatNumber,
	printHeader,
	printKV,
	printSubheader,
	printTable,
} from "../utils.js";

async function main() {
	printHeader("Taxonomy Navigation Demo");

	const client = new BVBRCClient();

	// Get a specific taxon
	printSubheader("Get Taxon by ID");

	const mycobacterium = await client.getTaxonomy("1763");

	console.log("\nMycobacterium (taxon 1763):");
	printKV("Taxon ID", mycobacterium.taxon_id);
	printKV("Name", mycobacterium.taxon_name);
	printKV("Rank", mycobacterium.taxon_rank);
	printKV("Parent ID", mycobacterium.parent_id);
	printKV("Genome Count", formatNumber(mycobacterium.genome_count));
	printKV("Division", mycobacterium.division);
	printKV("Genetic Code", mycobacterium.genetic_code);

	// Show lineage
	printSubheader("Taxonomic Lineage");

	console.log("\nLineage for Mycobacterium:\n");
	if (mycobacterium.lineage_names && mycobacterium.lineage_ranks) {
		for (let i = 0; i < mycobacterium.lineage_names.length; i++) {
			const name = mycobacterium.lineage_names[i];
			const rank = mycobacterium.lineage_ranks[i];
			const id = mycobacterium.lineage_ids?.[i];
			console.log(`  ${(rank ?? "").padEnd(15)} ${name} (${id})`);
		}
	}

	// Find species in a genus
	printSubheader("Species in Mycobacterium Genus");

	const species = await client.queryTaxonomys(
		rql("taxonomy")
			.eq("taxon_rank", "species")
			.eq("parent_id", 1763)
			.select(["taxon_id", "taxon_name", "genome_count"])
			.sort(["-genome_count"])
			.limit(15),
	);

	console.log(
		`\nMycobacterium species (${formatNumber(species.total)} total):\n`,
	);
	printTable(species.items, ["taxon_id", "taxon_name", "genome_count"]);

	// Navigate up the hierarchy
	printSubheader("Navigate Up Hierarchy");

	let currentId = mycobacterium.parent_id;
	console.log("\nAncestors of Mycobacterium:\n");

	const ancestors: Array<{
		taxon_id: string;
		taxon_name: string;
		taxon_rank: string;
	}> = [];

	while (currentId && currentId !== 1) {
		// 1 is root
		const parent = await client.getTaxonomy(String(currentId));
		ancestors.push({
			taxon_id: parent.taxon_id ?? "",
			taxon_name: parent.taxon_name ?? "",
			taxon_rank: parent.taxon_rank ?? "",
		});
		currentId = parent.parent_id;

		// Safety limit
		if (ancestors.length > 20) break;
	}

	printTable(ancestors, ["taxon_id", "taxon_name", "taxon_rank"]);

	// Find children of a taxon
	printSubheader("Direct Children of Actinomycetia Class");

	const actinomycetiaChildren = await client.queryTaxonomys(
		rql("taxonomy")
			.eq("parent_id", 1760) // Actinomycetia
			.select(["taxon_id", "taxon_name", "taxon_rank", "genome_count"])
			.sort(["-genome_count"])
			.limit(10),
	);

	console.log(
		`\nChildren of Actinomycetia (${formatNumber(actinomycetiaChildren.total)} total):\n`,
	);
	printTable(actinomycetiaChildren.items, [
		"taxon_id",
		"taxon_name",
		"taxon_rank",
		"genome_count",
	]);

	// Search for taxa by name
	printSubheader("Search Taxa by Name");

	const searchResults = await client.queryTaxonomys(
		rql("taxonomy")
			.keyword("Escherichia")
			.select(["taxon_id", "taxon_name", "taxon_rank", "genome_count"])
			.sort(["-genome_count"])
			.limit(10),
	);

	console.log(
		`\nTaxa matching "Escherichia" (${formatNumber(searchResults.total)} total):\n`,
	);
	printTable(searchResults.items, [
		"taxon_id",
		"taxon_name",
		"taxon_rank",
		"genome_count",
	]);

	// Find genera with most genomes
	printSubheader("Genera with Most Genomes");

	const topGenera = await client.queryTaxonomys(
		rql("taxonomy")
			.eq("taxon_rank", "genus")
			.gt("genome_count", 1000)
			.select(["taxon_id", "taxon_name", "genome_count"])
			.sort(["-genome_count"])
			.limit(10),
	);

	console.log("\nTop genera by genome count:\n");
	printTable(topGenera.items, ["taxon_id", "taxon_name", "genome_count"]);

	// Get genome statistics for a taxon
	printSubheader("Genome Statistics for Taxon");

	const mtbTaxon = await client.getTaxonomy("1773"); // M. tuberculosis

	console.log("\nMycobacterium tuberculosis (taxon 1773):");
	printKV("Taxon Name", mtbTaxon.taxon_name);
	printKV("Genome Count", formatNumber(mtbTaxon.genome_count));
	printKV("Mean Genome Length", formatNumber(mtbTaxon.genome_length_mean));
	printKV("Genome Length SD", formatNumber(mtbTaxon.genome_length_sd));
	printKV("Mean CDS", formatNumber(mtbTaxon.cds_mean));
	printKV("CDS SD", formatNumber(mtbTaxon.cds_sd));
	printKV("Core Families", formatNumber(mtbTaxon.core_families));

	printHeader("Taxonomy Navigation Demo Complete");
}

main().catch((error) => {
	console.error("Error:", error);
	process.exit(1);
});
