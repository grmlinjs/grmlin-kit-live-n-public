"""Work out each registry item's dependencies from its files' imports.

  python3 scripts/registry-deps.py && bun run registry:build

- npm packages  → "dependencies"
- other kit components (@/registry/components/ui/x) → "registryDependencies": "@grmlin/x"
- hooks and lib helpers (@/registry/hooks|lib/x) → added to the item's own files
"""
import json, os, re

reg = json.load(open("registry.json"))
items = {i["name"]: i for i in reg["items"]}
imp = re.compile(r'from "([^"]+)"')


def pkg(spec):
    if spec.startswith(("@/", ".")) or spec in ("react", "react-dom"):
        return None
    parts = spec.split("/")
    return "/".join(parts[:2]) if spec.startswith("@") else parts[0]


for it in items.values():
    files = [f["path"] for f in it.get("files", [])]
    deps, regdeps, extra = set(), set(), []
    queue, seen = list(files), set()
    while queue:
        f = queue.pop()
        if f in seen or not os.path.exists(f):
            continue
        seen.add(f)
        for spec in imp.findall(open(f).read()):
            if p := pkg(spec):
                deps.add(p)
                continue
            if m := re.match(r"@/registry/components/ui/([a-z0-9-]+)$", spec):
                if f"app/registry/components/ui/{m.group(1)}.tsx" not in files:
                    regdeps.add(f"@grmlin/{m.group(1)}")
                continue
            if m := re.match(r"@/registry/(hooks|lib)/([a-z0-9-]+)$", spec):
                for ext in (".ts", ".tsx"):
                    path = f"app/registry/{m.group(1)}/{m.group(2)}{ext}"
                    if os.path.exists(path):
                        if path not in files and path not in [e["path"] for e in extra]:
                            kind = "registry:hook" if m.group(1) == "hooks" else "registry:lib"
                            extra.append({"path": path, "type": kind})
                        queue.append(path)
    it["files"] = it.get("files", []) + [e for e in extra if e["path"] not in files]
    if deps:
        it["dependencies"] = sorted(deps)
    else:
        it.pop("dependencies", None)
    if regdeps:
        it["registryDependencies"] = sorted(regdeps)
    else:
        it.pop("registryDependencies", None)

reg["items"] = list(items.values())
json.dump(reg, open("registry.json", "w"), indent=2)
open("registry.json", "a").write("\n")
print(f"{len(items)} items checked")
