const path = require("path");
const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;

module.exports = (env, argv) => {
  const isProd = argv.mode === "production";

  return {
    entry: "./src/index.ts",
    mode: isProd ? "production" : "development",
    devServer: {
      port: 3001,
      historyApiFallback: true,
      headers: { "Access-Control-Allow-Origin": "*" },
    },
    output: {
      publicPath: isProd ? process.env.HEADER_APP_PUBLIC_PATH || "/" : "http://localhost:3001/",
    },
    resolve: { extensions: [".ts", ".tsx", ".js", ".css"] },
    module: {
      rules: [
        { test: /\.tsx?$/, loader: "ts-loader", exclude: /node_modules/ },
        { test: /\.css$/, use: ["style-loader", "css-loader"] },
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
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        name: "headerApp",
        filename: "remoteEntry.js",
        exposes: {
          "./Header": "./src/Header",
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
