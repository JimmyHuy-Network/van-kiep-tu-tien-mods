"""Emit enemy ID -> sorted labels from base definitions, not rolled combat gear.

Usage: python3 tools/enemy_roles.py content.json
Labels overlap. No encounter frequencies or combat outcomes are implied.
"""
import argparse
import json
from pathlib import Path


def labels(enemy, skills):
    tags = set(enemy.get("dac_tinh", []))
    moves = [skills[key] for key in enemy.get("chieu", [])]
    kinds = {move["dang"] for move in moves}
    effects = {effect["kind"] for move in moves for effect in move.get("effects", [])}
    roles = {enemy["loai"], enemy.get("muc", "thuong")}
    if "cong" in kinds:
        roles.add("attack")
    if any(m["dang"] == "cong" and m["uy"] >= 2 for m in moves):
        roles.add("high_power")
    if "khong_che" in kinds:
        roles.add("control")
    if "hoi_phuc" in kinds or "regen" in effects or tags & {"hut_huyet", "hoi_sinh", "niet_ban"}:
        roles.add("sustain")
    if "thu" in kinds or enemy.get("ho_the", 0) > 0 or "giap_da" in tags:
        roles.add("guard")
    if effects & {"bleed", "poison", "burn"}:
        roles.add("dot")
    if "reflect" in effects or "phan_chan" in tags:
        roles.add("reflect")
    if tags & {"phan_than", "goi_bay", "cau_vien"}:
        roles.add("reinforcements")
    if "tron_chay" in tags or enemy.get("bo_chay", 0) > 0:
        roles.add("escape")
    if enemy.get("overlord"):
        roles.add("overlord")
    return sorted(roles)


def classify(content):
    skills, enemies = {}, {}
    for path, rows in content.items():
        if not path.startswith("/content/enemies/"):
            continue
        for row in rows:
            key = row["id"]
            target = enemies if key.startswith("enemy.") else skills
            if key in target:
                raise ValueError(f"Duplicate ID {key}")
            target[key] = row
    if not enemies:
        raise ValueError("No enemies in content")
    return {key: labels(enemy, skills) for key, enemy in enemies.items()}


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("content", type=Path)
    args = parser.parse_args()
    print(json.dumps(classify(json.loads(args.content.read_text(encoding="utf-8"))), sort_keys=True))
