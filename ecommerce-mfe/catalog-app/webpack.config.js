const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;

module.exports = (env, argv) => {
  const isProd = argv.mode === "production";

  return {
    entry: "./src/index.ts",
    mode: isProd ? "production" : "development",
    devServer: {
      port: 3002,
      historyApiFallback: true,
      headers: { "Access-Control-Allow-Origin": "*" },
    },
    output: {
      publicPath: isProd ? process.env.CATALOG_APP_PUBLIC_PATH || "/" : "http://localhost:3002/",
    },
    resolve: { extensions: [".ts", ".tsx", ".js"] },
    module: {
      rules: [
        { test: /\.tsx?$/, loader: "ts-loader", exclude: /node_modules/ },
        {
          test: /\.module\.scss$/,
          use: [
            "style-loader",
            { loader: "css-loader", options: { modules: true } },
            {
              loader: "sass-loader",
              options: {
                api: "modern-compiler",
              },
            },
          ],
        },
        { test: /\.css$/, use: ["style-loader", "css-loader"] },
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        name: "catalogApp",
        filename: "remoteEntry.js",
        exposes: {
          "./CatalogApp": "./src/CatalogApp",
        },
        shared: {
          react: { singleton: true, requiredVersion: false },
          "react-dom": { singleton: true, requiredVersion: false },
          "react-router-dom": { singleton: true, requiredVersion: false },
        },
      }),
      new HtmlWebpackPlugin({ template: "./public/index.html" }),
    ],
  };
};
