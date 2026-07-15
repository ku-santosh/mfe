const HtmlWebpackPlugin = require("html-webpack-plugin");
const { ModuleFederationPlugin } = require("webpack").container;

// Remote URLs are environment-specific. Locally they point at each micro
// app's dev server; in staging/prod they're injected via CI/CD variables
// so the shell never needs a rebuild when a micro app ships a new version.
const remotes = {
  headerApp: `headerApp@${process.env.HEADER_APP_URL || "http://localhost:3001"}/remoteEntry.js`,
  catalogApp: `catalogApp@${process.env.CATALOG_APP_URL || "http://localhost:3002"}/remoteEntry.js`,
  cartApp: `cartApp@${process.env.CART_APP_URL || "http://localhost:3003"}/remoteEntry.js`,
};

module.exports = (env, argv) => {
  const isProd = argv.mode === "production";

  return {
    entry: "./src/index.tsx",
    mode: isProd ? "production" : "development",
    devServer: {
      port: 3000,
      historyApiFallback: true,
    },
    output: {
      publicPath: "auto",
    },
    resolve: { extensions: [".ts", ".tsx", ".js", ".css"] },
    module: {
      rules: [
        { test: /\.tsx?$/, loader: "ts-loader", exclude: /node_modules/ },
        { test: /\.css$/, use: ["style-loader", "css-loader"] },
      ],
    },
    plugins: [
      new ModuleFederationPlugin({
        name: "shell",
        remotes,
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
