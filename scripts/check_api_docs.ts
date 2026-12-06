/**
 * Checks that the API documentation of the three entry points can be
 * generated, as `deno doc` did until the move to Node.js, and that no export
 * refers to a type that is not exported and every `{@link}` resolves.
 *
 * Run with `npm run check:docs`.
 */
import { Application, TSConfigReader } from "typedoc";

const app = await Application.bootstrapWithPlugins({
  entryPoints: [
    "src/mod.ts",
    "src/catalogue/mod.ts",
    "src/registry/mod.ts",
  ],
  tsconfig: "tsconfig.build.json",
  logLevel: "Warn",
  validation: {
    notExported: true,
    invalidLink: true,
    rewrittenLink: true,
    notDocumented: false,
  },
}, [new TSConfigReader()]);

const project = await app.convert();
if (project === undefined) process.exit(1);
app.validate(project);

if (app.logger.hasErrors() || app.logger.hasWarnings()) {
  console.error("The API documentation has errors or warnings.");
  process.exit(1);
}
console.log("API documentation checked.");
