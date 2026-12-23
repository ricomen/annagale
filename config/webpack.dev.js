import fs from 'fs';
import FileIncludeWebpackPlugin from 'file-include-webpack-plugin-replace';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import CopyPlugin from "copy-webpack-plugin";
import CleanCSS from "clean-css";
import * as sass from "sass";
import { fileURLToPath } from 'url';
import { createCartMockMiddleware } from './webpack-mock.js';

import * as path from 'path';

const srcFolder = "src";
const builFolder = "dist";
const rootFolder = path.basename(path.resolve());

let pugPages = fs.readdirSync(srcFolder).filter(fileName => fileName.endsWith('.pug'))
let htmlPages = [];

if (!pugPages.length) {
	htmlPages = [new FileIncludeWebpackPlugin({
		source: srcFolder,
		htmlBeautifyOptions: {
			"indent-with-tabs": true,
			'indent_size': 3
		},
		replace: [
			{ regex: '<link rel="stylesheet" href="css/style.min.css">', to: '' },
			{ regex: '../img', to: 'img' },
			{ regex: '@img', to: 'img' },
			{ regex: 'NEW_PROJECT_NAME', to: rootFolder }
		],
	})];
}

// Собирает справочные SCSS прод-фронта (src/legacy_prod_scss/index.scss)
// в dist/css/index.css и index.min.css в dev-режиме.
class LegacyProdScssPlugin {
	constructor() {
		this.entry = path.resolve(srcFolder, "legacy_prod_scss", "index.scss");
		this.loadPaths = [path.resolve(srcFolder, "legacy_prod_scss")];
		this.dependencies = new Set([this.entry]);
	}

	apply(compiler) {
		const { Compilation, sources } = compiler.webpack;

		compiler.hooks.thisCompilation.tap("LegacyProdScssPlugin", (compilation) => {
			compilation.hooks.processAssets.tap(
				{
					name: "LegacyProdScssPlugin",
					stage: Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL,
				},
				() => {
					try {
						const result = sass.compile(this.entry, {
							loadPaths: this.loadPaths,
							style: "expanded",
							sourceMap: false,
						});

						this.dependencies = new Set([
							this.entry,
							...result.loadedUrls
								.filter((url) => url.protocol === "file:")
								.map((url) => fileURLToPath(url)),
						]);

						compilation.emitAsset("css/index.css", new sources.RawSource(result.css));
						compilation.emitAsset(
							"css/index.min.css",
							new sources.RawSource(new CleanCSS({}).minify(result.css).styles)
						);
					} catch (error) {
						compilation.errors.push(error);
					}
				}
			);
		});

		compiler.hooks.afterCompile.tap("LegacyProdScssPlugin", (compilation) => {
			for (const dependency of this.dependencies) {
				compilation.fileDependencies.add(dependency);
			}
		});
	}
}

const paths = {
	src: path.resolve(srcFolder),
	build: path.resolve(builFolder)
}
const config = {
	mode: "development",
	devtool: 'inline-source-map',
	optimization: {
		minimize: false
	},
	entry: [
		`${paths.src}/js/app.js`
	],
	output: {
		path: `${paths.build}`,
		filename: 'js/app.min.js',
		publicPath: '/'
	},
	devServer: {
		historyApiFallback: true,
		static: paths.build,
		open: ['/home.html'],
		compress: true,
		port: 'auto',
		hot: true,
		host: 'local-ip', // localhost
		setupMiddlewares: (middlewares) => {
			middlewares.unshift({
				name: 'opencart-mock',
				middleware: createCartMockMiddleware(),
			});
			return middlewares;
		},

		// Расскоментировать на слабом ПК
		// (в режиме разработчика, папка с результаттом будет создаваться на диске)
		/*
		devMiddleware: {
			writeToDisk: true,
		},
		*/

		watchFiles: [
			`${paths.src}/**/*.html`,
			`${paths.src}/**/*.pug`,
			`${paths.src}/**/*.htm`,
			`${paths.src}/img/**/*.*`
		],
	},
	module: {
		rules: [
			{
				test: /\.(scss|css)$/,
				exclude: `${paths.src}/fonts`,
				use: [
					'style-loader',
					{
						loader: 'string-replace-loader',
						options: {
							search: '@img',
							replace: '../img',
							flags: 'g'
						}
					}, {
						loader: 'css-loader',
						options: {
							sourceMap: true,
							importLoaders: 1,
							modules: false,
							url: {
								filter: (url, resourcePath) => {
									if (url.includes("img/") || url.includes("fonts/")) {
										return false;
									}
									return true;
								},
							},
						},
					}, {
						loader: 'sass-loader',
						options: {
							sourceMap: true,
						}
					}
				],
			}, {
				test: /\.pug$/,
				use: [
					{
						loader: 'pug-loader'
					}, {
						loader: 'string-replace-loader',
						options: {
							search: '@img',
							replace: 'img',
							flags: 'g'
						}
					}
				]
			}
		],
	},
	plugins: [
		...htmlPages,
		new LegacyProdScssPlugin(),
		...pugPages.map(pugPage => new HtmlWebpackPlugin({
			minify: false,
			template: `${srcFolder}/${pugPage}`,
			filename: `${pugPage.replace(/\.pug/, '.html')}`
		})),
		new CopyPlugin({
			patterns: [
				{
					from: `${srcFolder}/img`, to: `img`,
					noErrorOnMissing: true,
					force: true
				}, {
					from: `${srcFolder}/files`, to: `files`,
					noErrorOnMissing: true,
					force: true
				}, {
					from: `${paths.src}/favicon.ico`, to: `./`,
					noErrorOnMissing: true
				}
			],
		}),
	],
	resolve: {
		alias: {
			"@scss": `${paths.src}/scss`,
			"@js": `${paths.src}/js`,
			"@img": `${paths.src}/img`
		},
	},
}
export default config;