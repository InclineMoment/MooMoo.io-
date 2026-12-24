
import { defineConfig } from 'vite';
import { viteStaticCopy } from 'vite-plugin-static-copy';

const KEEP = [
    /<link[^>]+href="(?:\.\/)?(?:css\/|img\/|manifest\.json)[^"]*"[^>]*>/g,
    /<img[^>]+src="(?:\.\/)?img\/[^"]*"[^>]*>/g,
];

const keepAsIs = () => {
    const saved = [];

    return {
        name: 'keep-as-is',
        enforce: 'pre',

        transform(code, id) {
            if (!id.split('?')[0].endsWith('index.html')) return null;

            saved.length = 0;

            for (const re of KEEP) {
                code = code.replace(re, tag => {
                    saved.push(tag);
                    return `<!--KEEP_${saved.length - 1}-->`;
                });
            }

            return { code, map: null };
        },

        transformIndexHtml(html) {
            return html.replace(
                /<!--KEEP_(\d+)-->/g,
                (_, i) => saved[i]
            );
        },
    };
};

export default defineConfig(({ mode }) => {
    const readable = mode === 'readable';

    return {
        root: 'package-source',
        base: './',
        publicDir: false,

        build: {
            outDir: '../public',
            emptyOutDir: true,
            target: 'es2022',

            // READABLE BUILD
            minify: readable ? false : 'esbuild',
            cssMinify: !readable,

            rollupOptions: {
                output: {
                    entryFileNames: 'assets/index-[hash].js',
                    chunkFileNames: 'assets/[name]-[hash].js',
                    assetFileNames: 'assets/[name]-[hash][extname]',
                },
            },
        },

        plugins: [
            keepAsIs(),

            viteStaticCopy({
                targets: [
                    { src: 'libs', dest: '.' },
                    { src: 'css', dest: '.' },
                    { src: 'img', dest: '.' },
                    { src: 'docs', dest: '.' },
                    { src: 'manifest.json', dest: '.' },
                    { src: 'captchaFix.js', dest: "."}
                ],
            }),
        ],
    };
});
