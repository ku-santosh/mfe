// Module Federation needs the shared scope initialized before any other
// module executes, so the real entry logic lives in bootstrap.tsx and is
// loaded via a dynamic import here.
import "../../packages/design-system/variables.css";
import("./bootstrap");
