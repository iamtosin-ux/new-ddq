import coreWebVitals from "eslint-config-next/core-web-vitals"
import typescript from "eslint-config-next/typescript"

/** @type {import("eslint").Linter.Config[]} */
const config = [
  ...coreWebVitals,
  ...typescript,
  {
    ignores: [".next/**", "node_modules/**", "public/**"],
  },
  {
    // Registry-installed components/hooks (shadcn + VUI) are managed by the
    // `vui-run add` / shadcn CLI and overwritten on re-install. They follow
    // upstream patterns that trip the stricter react-hooks v6 rules shipped
    // with Next 16, so we scope those two rules off for vendored paths only.
    files: ["components/ui/**", "components/vui/**", "hooks/use-mobile.ts"],
    rules: {
      "react-hooks/purity": "off",
      "react-hooks/set-state-in-effect": "off",
    },
  },
]

export default config
