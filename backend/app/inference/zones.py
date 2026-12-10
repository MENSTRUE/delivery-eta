from dataclasses import dataclass


@dataclass(frozen=True)
class NYCZone:
    id: int
    name: str
    borough: str
    hub: bool
    x: float  # Normalized SVG map coordinate 0..1000
    y: float  # Normalized SVG map coordinate 0..700


# Major NYC TLC taxi zones with schematic map coordinates (aligned to NYC geography)
CURATED_ZONES: list[NYCZone] = [
    # Manhattan
    NYCZone(244, "Washington Heights South", "Manhattan", True, 435, 118),
    NYCZone(166, "Morningside Heights", "Manhattan", True, 412, 180),
    NYCZone(236, "Upper East Side North", "Manhattan", True, 456, 218),
    NYCZone(237, "Upper East Side South", "Manhattan", True, 444, 250),
    NYCZone(239, "Upper West Side South", "Manhattan", True, 396, 232),
    NYCZone(142, "Lincoln Square East", "Manhattan", True, 386, 265),
    NYCZone(161, "Midtown Center", "Manhattan", True, 415, 294),
    NYCZone(162, "Midtown East", "Manhattan", True, 442, 300),
    NYCZone(230, "Times Sq / Theatre District", "Manhattan", True, 384, 302),
    NYCZone(186, "Penn Station / Madison Sq West", "Manhattan", True, 378, 332),
    NYCZone(170, "Murray Hill", "Manhattan", True, 432, 332),
    NYCZone(68,  "East Chelsea", "Manhattan", True, 362, 358),
    NYCZone(234, "Union Sq", "Manhattan", True, 405, 366),
    NYCZone(79,  "East Village", "Manhattan", True, 435, 382),
    NYCZone(249, "West Village", "Manhattan", True, 368, 392),
    NYCZone(211, "SoHo", "Manhattan", True, 386, 418),
    NYCZone(231, "TriBeCa / Civic Center", "Manhattan", True, 366, 448),
    NYCZone(87,  "Financial District North", "Manhattan", True, 388, 476),
    NYCZone(88,  "Financial District South", "Manhattan", True, 372, 496),

    # Airports
    NYCZone(1,   "Newark Airport (EWR)", "EWR", True, 128, 468),
    NYCZone(138, "LaGuardia Airport (LGA)", "Queens", True, 658, 224),
    NYCZone(132, "JFK International Airport", "Queens", True, 825, 512),

    # Brooklyn
    NYCZone(255, "Williamsburg North", "Brooklyn", True, 514, 388),
    NYCZone(112, "Greenpoint", "Brooklyn", True, 516, 344),
    NYCZone(65,  "Downtown Brooklyn / MetroTech", "Brooklyn", True, 468, 488),
    NYCZone(181, "Park Slope", "Brooklyn", True, 486, 534),
    NYCZone(37,  "Bushwick South", "Brooklyn", True, 588, 422),
    NYCZone(61,  "Crown Heights North", "Brooklyn", True, 558, 520),
    NYCZone(14,  "Bay Ridge", "Brooklyn", True, 412, 608),

    # Queens
    NYCZone(145, "Long Island City / Hunters Point", "Queens", True, 528, 296),
    NYCZone(7,   "Astoria", "Queens", True, 568, 246),
    NYCZone(129, "Jackson Heights", "Queens", True, 676, 274),
    NYCZone(92,  "Flushing", "Queens", True, 792, 248),
    NYCZone(130, "Jamaica", "Queens", True, 808, 396),

    # Bronx
    NYCZone(168, "Mott Haven / Port Morris", "Bronx", True, 502, 138),
    NYCZone(247, "West Concourse", "Bronx", True, 474, 98),
    NYCZone(94,  "Fordham South", "Bronx", True, 535, 76),

    # Staten Island
    NYCZone(221, "Stapleton", "Staten Island", True, 258, 616),
    NYCZone(115, "Grymes Hill / Clifton", "Staten Island", True, 212, 636),
]

ZONE_BY_ID: dict[int, NYCZone] = {z.id: z for z in CURATED_ZONES}


def get_zone_label(zone_id: int) -> dict:
    z = ZONE_BY_ID.get(zone_id)
    if z is not None:
        return {
            "id": z.id,
            "name": z.name,
            "borough": z.borough,
            "hub": z.hub,
            "x": z.x,
            "y": z.y,
        }
    return {
        "id": zone_id,
        "name": f"NYC TLC Zone {zone_id}",
        "borough": "NYC TLC",
        "hub": False,
        "x": None,
        "y": None,
    }


def list_all_zones() -> list[dict]:
    return [get_zone_label(zid) for zid in range(1, 264)]
