import fs from 'fs';
import FileIncludeWebpackPlugin from 'file-include-webpack-plugin-replace';
import HtmlWebpackPlugin from 'html-webpack-plugin';
import CopyPlugin from "copy-webpack-plugin";
import CleanCSS from "clean-css";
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

// Следим за легаси-CSS: он не импортируется в бандл, поэтому без явной
// зависимости webpack не пересобирает CopyPlugin и index.min.css в dev
class WatchLegacyCssPlugin {
	apply(compiler) {
		compiler.hooks.afterCompile.tap("WatchLegacyCssPlugin", (compilation) => {
			compilation.fileDependencies.add(path.resolve(srcFolder, "index.css"));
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
		new WatchLegacyCssPlugin(),
		...pugPages.map(pugPage => new HtmlWebpackPlugin({
			minify: false,
			template: `${srcFolder}/${pugPage}`,
			filename: `${pugPage.replace(/\.pug/, '.html')}`
		})),
		new CopyPlugin({
			patterns: [
				{
					// легаси-CSS: правится напрямую в src/index.css, копируется как есть
					from: `${srcFolder}/index.css`, to: `css/index.css`,
					noErrorOnMissing: true,
					force: true
				}, {
					// легаси-CSS в минифицированном виде (в прод-сборке его делает gulp-задача css)
					from: `${srcFolder}/index.css`, to: `css/index.min.css`,
					noErrorOnMissing: true,
					force: true,
					transform(content) {
						return new CleanCSS({}).minify(content.toString()).styles;
					}
				}, {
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