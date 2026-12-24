
const fs = require("fs");
const path = require("path");

const SRC = path.join(__dirname, "package-source");
const OUT = path.join(__dirname, "public");

const COPY = [
    "css",
    "img",
    "libs",
    "docs",
    "index.html",
    "manifest.json",
    "serverData.js",
    "captchaFix.js"
];

class CopyPlugin {
    apply(compiler) {
        compiler.hooks.afterEmit.tap("CopyPlugin", () => {
            const missing = COPY.filter(name =>
                !fs.existsSync(path.join(SRC, name))
            );

            if (missing.length) {
                throw new Error(
                    "Missing in package-source: " + missing.join(", ")
                );
            }

            fs.mkdirSync(OUT, { recursive: true });

            for (const name of fs.readdirSync(OUT)) {
                if (name !== "bundle.js") {
                    fs.rmSync(path.join(OUT, name), {
                        recursive: true,
                        force: true
                    });
                }
            }

            for (const name of COPY) {
                fs.cpSync(
                    path.join(SRC, name),
                    path.join(OUT, name),
                    { recursive: true }
                );
            }
        });
    }
}

module.exports = (env = {}) => {
    const readable = Boolean(env.readable);

    return {
        mode: "production",
        context: SRC,
        entry: "./index.js",

        output: {
            path: OUT,
            filename: "bundle.js"
        },

        devtool: false,

        performance: {
            hints: false
        },

        optimization: {
            minimize: !readable,

            // Use actual source paths as module identifiers.
            namedModules: readable,
            namedChunks: readable,

            concatenateModules: true,
            runtimeChunk: false,
            splitChunks: false
        },

        plugins: [
            new CopyPlugin()
        ]
    };
};
