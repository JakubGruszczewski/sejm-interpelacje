import json
from collections import defaultdict
from itertools import combinations
from pathlib import Path

import networkx as nx
from pyvis.network import Network

DATA_DIR = Path("data")
OUT_DIR = Path("output")

CLUB_COLORS = {
    "KO":             "#E07B00",
    "PiS":            "#1A3A6B",
    "Polska2050-TD":  "#F5D800",
    "Polska2050":     "#F5D800",
    "PSL-TD":         "#2E7D1E",
    "Lewica":         "#8B0000",
    "Konfederacja":   "#2B0060",
    "Konfederacja_KP":"#2B0060",
    "Razem":          "#B22222",
    "Centrum":        "#888888",
    "Demokracja":     "#888888",
    "niez.":          "#444444",
}
DEFAULT_COLOR = "#999999"


def load_data() -> tuple[list[dict], dict[str, dict]]:
    interpellations = json.loads((DATA_DIR / "interpellations.json").read_text("utf-8"))
    mps_raw = json.loads((DATA_DIR / "mps.json").read_text("utf-8"))
    mp_by_id = {str(m["id"]): m for m in mps_raw}
    return interpellations, mp_by_id


def build_graph(interpellations: list[dict], mp_by_id: dict[str, dict]) -> nx.Graph:
    G = nx.Graph()

    interp_count: dict[str, int] = defaultdict(int)
    edge_weight: dict[tuple[str, str], int] = defaultdict(int)

    for interp in interpellations:
        authors = interp.get("from", [])
        authors = [str(a) for a in authors if str(a) in mp_by_id]

        for mp_id in authors:
            interp_count[mp_id] += 1

        for a, b in combinations(sorted(authors), 2):
            edge_weight[(a, b)] += 1

    for mp_id, mp in mp_by_id.items():
        if interp_count[mp_id] == 0:
            continue
        club = mp.get("club", "niez.")
        G.add_node(
            mp_id,
            label=mp["lastFirstName"],
            club=club,
            color=CLUB_COLORS.get(club, DEFAULT_COLOR),
            size=interp_count[mp_id] / 10 + 15,
            title=f"{mp['firstLastName']}<br>Klub: {club}<br>Liczba interpelacji: {interp_count[mp_id]}",
            interp_count=interp_count[mp_id],
        )

    for (a, b), weight in edge_weight.items():
        if not G.has_node(a) or not G.has_node(b):
            continue
        club_a = G.nodes[a]["club"]
        G.add_edge(a, b, weight=weight, color=CLUB_COLORS.get(club_a, DEFAULT_COLOR))

    return G


def render(G: nx.Graph, out_path: Path) -> None:
    net = Network(
        height="900px",
        width="100%",
        bgcolor="#e8e8e8",
        font_color="black",
        notebook=False,
    )
    net.from_nx(G)

    net.set_options("""
    {
      "physics": {
        "forceAtlas2Based": {
          "gravitationalConstant": -60,
          "centralGravity": 0.003,
          "springLength": 120,
          "springConstant": 0.08,
          "damping": 0.6,
          "avoidOverlap": 0.3
        },
        "maxVelocity": 50,
        "minVelocity": 0.75,
        "solver": "forceAtlas2Based",
        "stabilization": {
          "enabled": true,
          "iterations": 200,
          "updateInterval": 25
        }
      },
      "edges": {
        "smooth": false,
        "width": 0.8,
        "color": { "inherit": false }
      },
      "nodes": {
        "font": { "size": 10 },
        "borderWidth": 1,
        "borderWidthSelected": 3
      },
      "interaction": {
        "hover": true,
        "tooltipDelay": 100,
        "hideEdgesOnDrag": true,
        "navigationButtons": true
      }
    }
    """)

    net.save_graph(str(out_path))
    print(f"Saved: {out_path}  ({G.number_of_nodes()} nodes, {G.number_of_edges()} edges)")


def main() -> None:
    OUT_DIR.mkdir(exist_ok=True)

    interpellations, mp_by_id = load_data()
    print(f"Loaded {len(interpellations)} interpellations, {len(mp_by_id)} MPs")

    G = build_graph(interpellations, mp_by_id)
    print(f"Graph: {G.number_of_nodes()} nodes, {G.number_of_edges()} edges")

    render(G, OUT_DIR / "network.html")


if __name__ == "__main__":
    main()
