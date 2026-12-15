var path = require('path');

var distpath = path.resolve(__dirname, 'dist');

var rules = [
    {
        test: /.*\.css$/,
        use: [ 'style-loader', 'css-loader' ]
    }
];

var config = {
    mode: 'development',
    entry: './src/wyraz.js',
    output: { path: distpath, filename: 'wyraz.js', library: 'wyraz', libraryTarget: 'umd' },
    module: { rules: rules }
};

const verifyJQuery = {
    apply(compiler) {
        compiler.hooks.compilation.tap('VerifyJQuery', compilation => {
            compilation.hooks.finishModules.tap('VerifyJQuery', modules => {
                const jquery = [...modules].filter(module =>
                    /[\\/]node_modules[\\/]jquery[\\/](dist|dist-module)[\\/]jquery(?:\.module)?\.js$/.test(module.resource)
                );
                if (jquery.length !== 1) {
                    compilation.errors.push(new Error(`Expected one jQuery module in ${compiler.options.output.filename}, found ${jquery.length}`));
                }
            });
        });
    }
};

module.exports = (env = {}) => {
    if (!env.WEBPACK_SERVE) {
        return env.verifyBundles ? { ...config, plugins: [verifyJQuery] } : config;
    }

    return {
        ...config,
        output: { ...config.output, publicPath: '/dist/' },
        devServer: {
            host: '127.0.0.1',
            open: ['/wyraz.html'],
            static: { directory: __dirname, serveIndex: false }
        }
    };
};
