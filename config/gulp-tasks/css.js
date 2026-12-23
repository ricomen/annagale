import fs from 'fs';
import gulp from 'gulp';
import cleanCss from 'gulp-clean-css';
import webpcss from 'gulp-webpcss';
import autoprefixer from 'gulp-autoprefixer';
import groupCssMediaQueries from 'gulp-group-css-media-queries';
import { buildLegacyCss } from '../legacy-css.js';

const styleCss = () => {
	return app.gulp.src(`${app.path.build.css}style.css`, {})
		.pipe(app.plugins.plumber(
			app.plugins.notify.onError({
				title: "CSS",
				message: "Error: <%= error.message %>"
			})))
		.pipe(
			app.plugins.if(
				app.isBuild,
				groupCssMediaQueries()
			)
		)
		.pipe(
			app.plugins.if(
				app.isBuild,
				autoprefixer({
					grid: true,
					overrideBrowserslist: ["last 3 versions"],
					cascade: true
				})
			)
		)
		.pipe(
			app.plugins.if(
				app.isWebP,
				app.plugins.if(
					app.isBuild,
					webpcss(
						{
							webpClass: ".webp",
							noWebpClass: ".no-webp"
						}
					)
				)
			)
		)
		.pipe(app.gulp.dest(app.path.build.css))
		.pipe(
			app.plugins.if(
				app.isBuild,
				cleanCss()
			)
		)
		.pipe(app.plugins.rename({ suffix: ".min" }))
		.pipe(app.gulp.dest(app.path.build.css));
}

// Легаси-CSS прод-фронта: единственный источник — src/legacy_prod_scss/index.scss.
// Здесь собираются dist/css/index.css и dist/css/index.min.css.
const indexCss = (done) => {
	try {
		const { css, min } = buildLegacyCss();
		fs.mkdirSync(app.path.build.css, { recursive: true });
		fs.writeFileSync(`${app.path.build.css}index.css`, css);
		fs.writeFileSync(`${app.path.build.css}index.min.css`, min);
		done();
	} catch (error) {
		app.plugins.notify.onError({
			title: "CSS",
			message: "Error: <%= error.message %>"
		})(error);
		done(error);
	}
}

export const css = gulp.series(styleCss, indexCss);
