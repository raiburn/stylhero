# Security policy

## Supported versions

Security fixes go into the latest release of each package. While Stylhero is 0.x, older minor versions aren't patched, so upgrade to get a fix.

| Package | Supported |
| --- | --- |
| `@stylhero/ui` | latest release |
| `@stylhero/native` | latest release |

## Reporting a vulnerability

Please **don't open a public issue** for a security problem.

Report it privately through GitHub instead: go to the [Security tab](https://github.com/raiburn/stylhero/security), click **Report a vulnerability**, and include:

- the package and version
- what an attacker could do, and how (a minimal reproduction helps most)
- any fix you'd suggest

You should get a reply within a week. Once the problem is confirmed, a fixed version is released and a security advisory is published, crediting you unless you'd rather stay anonymous.

## Releases you can verify

Every release is built and published from this repository by GitHub Actions with [npm provenance](https://docs.npmjs.com/generating-provenance-statements), and no npm tokens are stored in the repository. To check what you installed:

```bash
npm audit signatures
```
