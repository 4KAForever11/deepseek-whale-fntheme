#!/usr/bin/env python3
"""一键替换 theme.json 与 deskdata/theme.json 中的资源基础 URL。

用法示例:
    python scripts/update-urls.py https://raw.githubusercontent.com/YourName/YourRepo/main
    python scripts/update-urls.py https://yourname.github.io/deepseek-whale-fntheme --from "你的名字"
    python scripts/update-urls.py https://cdn.jsdelivr.net/gh/YourName/YourRepo@main
    python scripts/update-urls.py http://192.168.1.100:8080/fntheme
"""
import argparse
import json
import os
import re


def main():
    parser = argparse.ArgumentParser(description="更新 Fndesk 主题库资源基础 URL")
    parser.add_argument("base_url", help="托管根目录 URL，如 https://raw.githubusercontent.com/user/repo/main")
    parser.add_argument("--name", default="", help="覆盖 _meta.name")
    parser.add_argument("--desc", default="", help="覆盖 _meta.desc")
    parser.add_argument("--from", dest="author", default="", help="覆盖 _meta.from")
    args = parser.parse_args()

    base = args.base_url.strip().rstrip("/")
    root = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    pkg_path = os.path.join(root, "theme.json")
    local_path = os.path.join(root, "deskdata", "theme.json")

    with open(pkg_path, "r", encoding="utf-8") as f:
        data = json.load(f)

    meta = data.setdefault("_meta", {})
    if args.name:
        meta["name"] = args.name
    if args.desc:
        meta["desc"] = args.desc
    if args.author:
        meta["from"] = args.author

    for item in data.get("themes", []):
        for key in ("t0", "t1", "t2", "t3", "t4", "t5"):
            val = item.get(key)
            if isinstance(val, str):
                m = re.search(r"(themes/.+)$", val)
                if m:
                    item[key] = f"{base}/{m.group(1)}"

    with open(pkg_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
        f.write("\n")

    os.makedirs(os.path.dirname(local_path), exist_ok=True)
    with open(local_path, "w", encoding="utf-8", newline="\n") as f:
        json.dump(data.get("themes", []), f, ensure_ascii=False, indent=2)
        f.write("\n")

    print(f"已更新资源基础 URL -> {base}")
    print(f"  - {pkg_path}")
    print(f"  - {local_path}")


if __name__ == "__main__":
    main()
