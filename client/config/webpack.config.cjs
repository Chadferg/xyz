const path = require('path');
const HtmlWebpackPlugin = require('html-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const webpack = require('webpack');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  const config = {
    entry: './src/index.js',
    output: {
      path: path.resolve(__dirname, '../dist2'),
      filename: isProduction ? '[name].[contenthash].js' : '[name].js',
      clean: true,
      publicPath: '/',
    },
    resolve: {
      alias: {
        '@components': path.resolve(__dirname, '../src/components/'),
        '@common': path.resolve(__dirname, '../src/common/'),
        '@common/js': path.resolve(__dirname, '../src/common/js/'),
        '@common-css': path.resolve(__dirname, '../src/common/css/'),
        '@common-js': path.resolve(__dirname, '../src/common/js/'),
        '@modules': path.resolve(__dirname, '../src/modules/'),
        '@pages': path.resolve(__dirname, '../src/pages/'),
        '@services': path.resolve(__dirname, '../src/services/'),
      },
      extensions: ['.js', '.jsx', '.json', '.cjs', '.mjs'],
      fallback: {
        // Completely prevent Node.js modules from being bundled
        'pdf-parse': false,
        'fs': false,
        'path': false,
        'crypto': false,
        'os': false,
        'child_process': false,
        'stream': false,
        'util': false,
        'buffer': false,
        'events': require.resolve('events'),
        'url': false,
        'querystring': false,
        'http': false,
        'https': false,
        'zlib': false,
        'net': false,
        'tls': false,
        'dns': false,
        'dgram': false,
        // Exclude LangChain packages
        '@langchain/community': false,
        '@langchain/core': false,
        'langchain': false,
        // Other server packages
        'node-fetch': false,
        'axios': false,
      },
    },
    module: {
      rules: [
        {
          test: /\.jsx?$/,
          exclude: /node_modules/,
          use: {
            loader: 'babel-loader',
            options: {
              presets: [
                ['@babel/preset-env', { 
                  modules: false, 
                  loose: true,
                  targets: {
                    browsers: ['> 1%', 'last 2 versions']
                  }
                }],
                ['@babel/preset-react', { 
                  runtime: 'automatic' 
                }]
              ],
              plugins: [
                '@babel/plugin-syntax-dynamic-import',
                '@babel/plugin-proposal-class-properties',
                '@babel/plugin-transform-runtime'
              ]
            },
          },
        },
        {
          test: /\.css$/,
          use: [
            isProduction ? MiniCssExtractPlugin.loader : 'style-loader',
            'css-loader',
            'postcss-loader',
          ],
        },
        {
          test: /\.(png|jpe?g|gif|svg|ico)$/,
          type: 'asset/resource',
        },
        {
          test: /\.(woff|woff2|eot|ttf|otf)$/,
          type: 'asset/resource',
        },
      ],
    },
    plugins: [
      // Ignore Node.js-only packages completely during build
      new webpack.IgnorePlugin({
        resourceRegExp: /^(pdf-parse|@langchain\/community|@langchain\/core|langchain)$/,
      }),
      new webpack.IgnorePlugin({
        resourceRegExp: /^(fs|path|crypto|os|child_process|stream|util|buffer|url|querystring|http|https|zlib|net|tls|dns|dgram)$/,
      }),
      new webpack.DefinePlugin({
        'process.env.DEV_UI_ONLY_BYPASS': JSON.stringify(process.env.DEV_UI_ONLY_BYPASS || 'false'),
        'process.env.NODE_ENV': JSON.stringify(isProduction ? 'production' : 'development'),
        'process.env.REACT_APP_NODE_ENV': JSON.stringify(isProduction ? 'production' : 'development'),
        __DEV__: !isProduction,
        __REACT_DEVTOOLS_GLOBAL_HOOK__: '({ isDisabled: true })'
      }),
      new webpack.ProvidePlugin({
        process: 'process/browser.js',
      }),
      new HtmlWebpackPlugin({
        template: './public/index.html',
        filename: 'index.html',
      }),
      ...(isProduction ? [
        new MiniCssExtractPlugin({
          filename: '[name].[contenthash].css',
        }),
      ] : []),
    ],
    optimization: {
      splitChunks: {
        chunks: 'all',
      },
    },
    devtool: isProduction ? 'source-map' : 'eval-source-map',
  };

  // Only add devServer in development mode
  if (!isProduction) {
    config.devServer = {
      static: {
        directory: path.join(__dirname, '../public'),
      },
      historyApiFallback: {
        disableDotRule: true,
        index: '/index.html'
      },
      hot: true,
      open: false,
      port: process.env.PORT || 3001,
      proxy: [
        {
          context: ['/api'],
          target: 'http://localhost:3060',
          changeOrigin: true,
          secure: false,
          pathRewrite: {
            '^/api': '/api'
          },
          onProxyReq: (proxyReq, req, res) => {
            proxyReq.setHeader('X-Forwarded-Host', 'localhost:3001');
            proxyReq.setHeader('X-Origin-URL', req.headers.origin || 'http://localhost:3001');
          },
          onProxyRes: (proxyRes, req, res) => {
            proxyRes.headers['Access-Control-Allow-Origin'] = '*';
            proxyRes.headers['Access-Control-Allow-Methods'] = 'GET, POST, PUT, DELETE, OPTIONS';
            proxyRes.headers['Access-Control-Allow-Headers'] = 'Origin, X-Requested-With, Content-Type, Accept, Authorization';
          }
        }
      ],
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'X-Requested-With, content-type, Authorization'
      }
    };
  }

  return config;
};
