"""Build the public People Atlas edition. Python 3.10+, standard library only."""
from __future__ import annotations

import argparse
import base64
import hashlib
import json
from pathlib import Path
import re
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "dist"
SCRIPTS = ("icons", "main", "map", "render", "network", "directory", "era", "events")


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def js(value):
    return json.dumps(value, ensure_ascii=False, separators=(",", ":")).replace("<", "\\u003c").replace(">", "\\u003e")


def check(condition, *context):
    if not condition:
        raise ValueError(" • ".join(map(str, context)))


def url(value):
    parts = urlsplit(value)
    check(parts.scheme in ("http", "https") and parts.hostname and
          not (parts.username or parts.password), "Unexpected URL", value)


def fetch():
    data = {k: json.loads(read("data/" + k + ".json")) for k in ("edges", "journeys", "hubs")}
    for k in ("orgs", "people"):
        data[k] = [json.loads(read(f)) for f in sorted((ROOT / "data" / k).glob("*.json"))]
    return data


def build_db(data):
    def unique(group, key):
        identifiers = {v[key] for v in data[group]}
        check(len(identifiers) == len(data[group]) > 0, "Duplicate or missing ID", group, key)
        return identifiers

    orgs, people, hubs = unique("orgs", "id"), unique("people", "slug"), unique("hubs", "id")
    unique("orgs", "name")
    unique("journeys", "id")
    cast = {p: set() for p in people}
    seen = set()
    photos = {}
    refs, lookup = [], {}

    def pack(row, key="refs"):
        check(row[key], "Missing references", row.get("name", row.get("a")))
        ids = []
        for r in row[key]:
            url(r["url"])
            check(r["title"].strip(), "Empty source title", r["url"])
            pair = r["url"], r["title"]
            if pair not in lookup:
                lookup[pair] = len(refs)
                refs.append(r)
            ids.append(lookup[pair])
        row[key] = ids

    for o in data["orgs"]:
        i = o["id"]
        check(type(i) is int and i >= 0 and o["hub"] in hubs and set(o["links"]) <= orgs - {i}, "Invalid company", i)
        check(o["story"] and o["events"] and o["cast"], "Incomplete organization", i)
        for member in o["cast"]:
            p = member["slug"]
            check(p in people and i not in cast[p] and member["kind"] in list("*+^-!%?"), "Invalid cast", i, p)
            cast[p].add(i)
        pack(o)
        events = o["events"]
        o["events"], o["evidence"] = [], []
        for event in events:
            where = event["date"]
            check(re.match(r"^\d{4}", where) and event["text"].strip(), "Invalid event", i, where)
            ids = event["refs"]
            check(ids and all(type(s) is int and 1 <= s <= len(o["refs"]) for s in ids), "Invalid citation", i, where)
            o["events"].append([where, event["text"]])
            o["evidence"].append([v - 1 for v in ids])
    for p in data["people"]:
        key = p["slug"]
        check(re.fullmatch("[a-z0-9-]+", key) and p["summary"], "Invalid person", key)
        check(set(p["oids"]) == cast[key] and p["oids"], "Cast mismatch", key)
        pack(p, "sources")
        for r in p.get("reading", []):
            url(r["url"])
            check(set(r.get("together", [])) <= people - {key}, "Unknown coauthor", key)
        if p.get("pic"):
            pic = p["pic"]
            check(re.fullmatch("portraits/" + key + r"[.](?:webp|jpg|png)", pic), "Invalid image path", key)
            cred = p["credit"]
            check(cred["license"] and cred["by"], "Missing attribution", key)
            url(cred["url"])
            if cred.get("licenseUrl"):
                url(cred["licenseUrl"])
            photos[Path(pic).name] = (ROOT / pic).read_bytes()
    for edge in data["edges"]:
        pair = frozenset((edge["a"], edge["b"]))
        check(len(pair) == 2 and pair <= orgs and pair not in seen and edge["note"], "Invalid edge", pair)
        seen.add(pair)
        pack(edge)
    for j in data["journeys"]:
        stops = j["stops"]
        ids = {s["oid"] for s in stops}
        check(j["hub"] in hubs and 4 <= len(ids) == len(stops) <= 8 and ids <= orgs, "Invalid journey", j["id"])
    return refs, photos


def image_data(name, content):
    suffix = Path(name).suffix[1:].replace("jpg", "jpeg")
    return "data:image/" + suffix + ";base64," + base64.b64encode(content).decode("ascii")


def generate(args):
    data = fetch()
    refs, faces = build_db(data)
    sky = {p.name: p.read_bytes() for p in sorted((ROOT / "public").glob("*.webp"))}
    check(not set(sky).intersection(faces), "Image names overlap")
    images = {**sky, **faces}
    html, css = read("src/index.html"), read("src/style.css")
    code = "\n".join(read("src/" + module + ".js") for module in SCRIPTS)
    count = sum(len(o["events"]) for o in data["orgs"])
    print(f'{len(data["hubs"])} hubs, {len(data["orgs"])} organizations, {len(data["people"])} people, '
          f'{count} events, {len(data["edges"])} connections, {len(data["journeys"])} journeys, {len(faces)} images')
    if args.check:
        return
    content = html + css + code + js(data) + js(refs) + read("build.py")
    digest = hashlib.sha256(content.encode())
    for item in images.values():
        digest.update(item)
    prefix = "assets-" + digest.hexdigest()[:10] + "/"
    target = OUT / prefix
    target.mkdir(parents=True, exist_ok=True)
    for name, raw in images.items():
        (target / name).write_bytes(raw)

    def assemble(portable):
        def source(name):
            return image_data(name, images[name]) if portable else prefix + name
        for person in data["people"]:
            if person.get("pic"):
                person["pic"] = source(Path(person["pic"]).name)
        sprites = {Path(name).stem: source(name) for name in sky}
        base = ("const DB=" + js(data) + ";\n(()=>{const entries=" + js(refs) +
                ';for(const [group,key] of [[DB.orgs,"refs"],[DB.people,"sources"],[DB.edges,"refs"]])'
                'for(const item of group)item[key]=item[key].map(i=>entries[i])})();\n')
        setup = "const images=" + js(sprites) + ";\n"
        if portable:
            pre = ""
            app = "<script>" + setup + base + code + "</script>"
        else:
            (target / "universe.js").write_text(setup + code, encoding="utf-8")
            pre = f'<link rel="preload" as="script" href="{prefix}universe.js">'
            pre += "".join(f'<link rel="preload" as="image" href="{sprites[k]}">' for k in ("street", "sky", "valley"))
            app = f'<script>{base}</script>\n<script src="{prefix}universe.js" defer></script>'
        return html.replace("/*CSS*/", css).replace("<!--APP-->", app).replace("<!--PRE-->", pre)

    (OUT / "index.html").write_text(assemble(False), encoding="utf-8")
    if args.portable:
        (OUT / "PeopleAtlas.html").write_text(assemble(True), encoding="utf-8")
    print("Built dist/index.html", prefix)


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true", help="Validate the public data without writing output")
    parser.add_argument("--portable", action="store_true", help="Also create the self-contained PeopleAtlas.html")
    generate(parser.parse_args())
