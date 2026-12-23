import * as path from "path";
import { fileURLToPath } from "url";
import * as sass from "sass";
import postcss from "postcss";
import autoprefixer from "autoprefixer";
import CleanCSS from "clean-css";

const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const entry = path.join(rootDir, "src", "legacy_prod_scss", "index.scss");
const loadPaths = [path.resolve(rootDir, "src", "legacy_prod_scss")];

// Единая сборка легаси-CSS прод-фронта из src/legacy_prod_scss/index.scss.
// Используется и dev-плагином, и gulp-задачей прод-сборки.
export function buildLegacyCss() {
	const result = sass.compile(entry, {
		loadPaths,
		style: "expanded",
		sourceMap: false,
	});

	const css = postcss([
		autoprefixer({
			grid: true,
			overrideBrowserslist: ["last 3 versions"],
			cascade: true,
		}),
	]).process(result.css, { from: undefined }).css;

	const min = new CleanCSS({}).minify(css).styles;

	const dependencies = new Set([
		entry,
		...result.loadedUrls
			.filter((url) => url.protocol === "file:")
			.map((url) => fileURLToPath(url)),
	]);

	return { css, min, dependencies };
}

export class LegacyCssPlugin {
	constructor(assetPrefix = "css/") {
		this.assetPrefix = assetPrefix;
		this.dependencies = new Set([entry]);
	}

	apply(compiler) {
		const { Compilation, sources } = compiler.webpack;

		compiler.hooks.thisCompilation.tap("LegacyCssPlugin", (compilation) => {
			compilation.hooks.processAssets.tap(
				{
					name: "LegacyCssPlugin",
					stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL,
				},
				() => {
					try {
						const { css, min, dependencies } = buildLegacyCss();
						this.dependencies = dependencies;

						compilation.emitAsset(
							`${this.assetPrefix}index.css`,
							new sources.RawSource(css)
						);
						compilation.emitAsset(
							`${this.assetPrefix}index.min.css`,
							new sources.RawSource(min)
						);
					} catch (error) {
						compilation.errors.push(error);
					}
				}
			);
		});

		compiler.hooks.afterCompile.tap("LegacyCssPlugin", (compilation) => {
			for (const dependency of this.dependencies) {
				compilation.fileDependencies.add(dependency);
			}
		});
	}
}
