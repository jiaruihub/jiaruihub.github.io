"""Add content versions to local styles and scripts in the Pages tree only."""

import os
import posixpath
import re
import subprocess
import sys
import tempfile

ASSET = re.compile(r'''\b(src|href)=(["'])([^:"'?#]+\.(?:css|js))\2''')


def version_html(html, page, blobs):
    def version(match):
        attribute, quote, path = match.groups()
        target = posixpath.normpath(posixpath.join(posixpath.dirname(page), path))
        # Fail the build if a local asset is missing from the published files.
        if target not in blobs:
            raise ValueError(f"{page} references missing asset {target}")
        return f"{attribute}={quote}{path}?v={blobs[target][:12]}{quote}"

    return ASSET.sub(version, html)


def build(tree, index):
    # A temporary index leaves both the source files and the user's staging area alone.
    def git(*args, data=None):
        return subprocess.check_output(
            ["git", *args], input=data, env={**os.environ, "GIT_INDEX_FILE": index}
        )

    git("read-tree", tree)
    blobs = {}
    for record in git("ls-tree", "-rz", tree).decode().split("\0"):
        if record:
            metadata, path = record.split("\t", 1)
            blobs[path] = metadata.split()[2]
    for page, blob in blobs.items():
        if not page.endswith(".html"):
            continue
        original = git("cat-file", "blob", blob).decode()
        versioned = version_html(original, page, blobs)
        if original != versioned:
            new = git("hash-object", "-w", "--stdin", data=versioned.encode()).decode().strip()
            git("update-index", "--cacheinfo", f"100644,{new},{page}")
    return git("write-tree").decode().strip()


if __name__ == "__main__":
    with tempfile.TemporaryDirectory() as folder:
        print(build(sys.argv[1], os.path.join(folder, "index")))
