#!/usr/bin/env python3
"""Push the Free Proxy List feeds to Hugging Face Datasets.

Runs after scripts/update.py in .github/workflows/update.yml. Reads the files
already mirrored into proxies/, fills the stats block in scripts/hf_readme.md
and commits README.md, LICENSE and proxies/* to the Hugging Face dataset repo.
Needs HF_TOKEN in the environment (write access to the dataset repo).
"""

import io
import json
import os
import re
import sys

from huggingface_hub import CommitOperationAdd, HfApi

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.insert(0, os.path.join(ROOT, "scripts"))

from update import FEEDS, build_stats  # noqa: E402

REPO_ID = os.environ.get("HF_DATASET_REPO", "didsoft-ltd/free-proxy-list")
OUT = os.path.join(ROOT, "proxies")
TEMPLATE = os.path.join(ROOT, "scripts", "hf_readme.md")


def main():
    token = os.environ.get("HF_TOKEN", "").strip()
    if not token:
        print("HF_TOKEN not set, skipping Hugging Face sync")
        return

    datas = {}
    for name, _ in FEEDS:
        with open(os.path.join(OUT, name + ".json"), "r", encoding="utf-8") as fh:
            datas[name] = json.load(fh)

    with open(TEMPLATE, "r", encoding="utf-8") as fh:
        template = fh.read()
    stats = build_stats(datas)
    readme, n = re.subn(
        r"(<!-- stats:start -->).*?(<!-- stats:end -->)",
        lambda m: m.group(1) + "\n" + stats + "\n" + m.group(2),
        template,
        flags=re.S,
    )
    if n != 1:
        raise RuntimeError("HF README stats markers not found")

    operations = [
        CommitOperationAdd(
            path_in_repo="README.md",
            path_or_fileobj=io.BytesIO(readme.encode("utf-8")),
        ),
        CommitOperationAdd(
            path_in_repo="LICENSE",
            path_or_fileobj=os.path.join(ROOT, "LICENSE"),
        ),
    ]
    for name, _ in FEEDS:
        for suffix in (".txt", "-protocol.txt", ".json", ".csv"):
            operations.append(
                CommitOperationAdd(
                    path_in_repo="proxies/%s%s" % (name, suffix),
                    path_or_fileobj=os.path.join(OUT, name + suffix),
                )
            )

    main_data = datas["free-proxy-list"]
    stamp = main_data["updatedAt"][:16].replace("T", " ")
    message = "Sync %d free proxies — %s UTC" % (main_data["count"], stamp)

    api = HfApi(token=token)
    api.create_repo(repo_id=REPO_ID, repo_type="dataset", exist_ok=True)
    api.create_commit(
        repo_id=REPO_ID,
        repo_type="dataset",
        operations=operations,
        commit_message=message,
        commit_description="Synced from https://github.com/didsoft-ltd/free-proxy-list",
    )
    print("Hugging Face dataset updated: https://huggingface.co/datasets/%s (%s)" % (REPO_ID, message))


if __name__ == "__main__":
    main()
