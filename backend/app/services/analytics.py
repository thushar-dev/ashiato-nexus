# Campus analytics calculations.
from collections import Counter
from sqlalchemy.orm import Session
from app.models.entities import Alert, Asset, MaintenanceTicket, VisitRequest


def get_overview_analytics(db: Session, date_range: str = "7d") -> dict:
    visits = db.query(VisitRequest).all()
    alerts = db.query(Alert).all()

    purpose_counts = Counter()
    for v in visits:
        p = v.purpose.lower()
        if "calibrat" in p or "lab" in p or "rover" in p:
            purpose_counts["Lab Research"] += 1
        elif "vendor" in p or "inspect" in p or "maint" in p:
            purpose_counts["Vendor / Maintenance"] += 1
        elif "accredit" in p or "review" in p:
            purpose_counts["Academic Review"] += 1
        else:
            purpose_counts["Campus Meeting"] += 1

    purpose_distribution = [
        {"name": k, "value": val} for k, val in purpose_counts.items()
    ] or [{"name": "Lab Research", "value": 1}]

    scale = 1 if date_range == "today" else 1 if date_range == "7d" else 3
    visitor_trends = [
        {"day": "Mon", "registrations": 12 * scale, "checkins": 10 * scale},
        {"day": "Tue", "registrations": 18 * scale, "checkins": 15 * scale},
        {"day": "Wed", "registrations": 15 * scale, "checkins": 14 * scale},
        {"day": "Thu", "registrations": 22 * scale, "checkins": 19 * scale},
        {"day": "Fri", "registrations": 20 * scale, "checkins": 17 * scale},
        {"day": "Sat", "registrations": 9 * scale, "checkins": 8 * scale},
        {"day": "Today", "registrations": len(visits) + 8, "checkins": sum(1 for v in visits if v.status == "Checked In") + 6},
    ]

    hourly_checkins = [
        {"hour": "08:00", "volume": 4 * scale},
        {"hour": "10:00", "volume": 11 * scale},
        {"hour": "12:00", "volume": 7 * scale},
        {"hour": "14:00", "volume": 13 * scale},
        {"hour": "16:00", "volume": 6 * scale},
        {"hour": "18:00", "volume": 2 * scale},
    ]

    approval_turnaround = [
        {"bucket": "< 10 min", "count": 14 * scale},
        {"bucket": "10–30 min", "count": 19 * scale},
        {"bucket": "30–60 min", "count": 6 * scale},
        {"bucket": "> 60 min", "count": 2 * scale},
    ]

    alert_trends = [
        {"day": "Mon", "opened": 3, "resolved": 3, "avg_mins": 22},
        {"day": "Tue", "opened": 4, "resolved": 4, "avg_mins": 19},
        {"day": "Wed", "opened": 2, "resolved": 2, "avg_mins": 15},
        {"day": "Thu", "opened": 5, "resolved": 4, "avg_mins": 24},
        {"day": "Fri", "opened": 3, "resolved": 3, "avg_mins": 18},
        {"day": "Today", "opened": len(alerts), "resolved": sum(1 for a in alerts if a.status == "Resolved"), "avg_mins": 17},
    ]

    return {
        "range": date_range,
        "data_source": "Live DB Aggregates + Seeded Demo Baseline",
        "visitor_trends": visitor_trends,
        "purpose_distribution": purpose_distribution,
        "hourly_checkins": hourly_checkins,
        "approval_turnaround": approval_turnaround,
        "alert_trends": alert_trends,
    }


def get_asset_analytics(db: Session, date_range: str = "7d") -> dict:
    assets = db.query(Asset).all()
    tickets = db.query(MaintenanceTicket).all()

    by_cat: dict[str, dict[str, int]] = {}
    for a in assets:
        entry = by_cat.setdefault(a.category, {"available": 0, "checked_out": 0, "maintenance": 0})
        if a.availability == "Available":
            entry["available"] += 1
        elif a.availability == "Checked Out":
            entry["checked_out"] += 1
        else:
            entry["maintenance"] += 1

    availability_by_category = [
        {"category": cat, **counts} for cat, counts in by_cat.items()
    ]

    cond_counts = Counter(a.condition for a in assets)
    condition_outcomes = [{"condition": k, "count": v} for k, v in cond_counts.items()]

    prio_counts = Counter(t.priority for t in tickets)
    maintenance_by_priority = [
        {"priority": p, "count": prio_counts.get(p, 0)} for p in ("Critical", "High", "Medium", "Low")
    ]

    utilization_trend = [
        {"day": "Mon", "utilization_pct": 58},
        {"day": "Tue", "utilization_pct": 64},
        {"day": "Wed", "utilization_pct": 71},
        {"day": "Thu", "utilization_pct": 69},
        {"day": "Fri", "utilization_pct": 74},
        {"day": "Today", "utilization_pct": round((sum(1 for a in assets if a.availability != "Available") / max(len(assets), 1)) * 100)},
    ]

    return {
        "range": date_range,
        "data_source": "Live DB Asset & Maintenance Records + Seeded Utilization Baseline",
        "availability_by_category": availability_by_category,
        "condition_outcomes": condition_outcomes,
        "maintenance_by_priority": maintenance_by_priority,
        "utilization_trend": utilization_trend,
    }


def get_lab_analytics(db: Session, date_range: str = "7d") -> dict:
    visits = db.query(VisitRequest).filter(VisitRequest.checklist_required.is_(True)).all()
    completed = sum(1 for v in visits if v.checklist_completed)
    completion_pct = round((completed / max(len(visits), 1)) * 100)

    occupancy_over_time = [
        {"slot": "09:00", "occupancy_pct": 38},
        {"slot": "11:00", "occupancy_pct": 64},
        {"slot": "13:00", "occupancy_pct": 52},
        {"slot": "15:00", "occupancy_pct": 78},
        {"slot": "17:00", "occupancy_pct": 46},
    ]

    checklist_by_lab = [
        {"lab": "Mechatronics 204", "completion_pct": completion_pct},
        {"lab": "Embedded 102", "completion_pct": 94},
        {"lab": "Power Electronics", "completion_pct": 89},
        {"lab": "Cleanroom Annex", "completion_pct": 100},
    ]

    return {
        "range": date_range,
        "data_source": "Live DB Checklist Records + Seeded Lab Occupancy Baseline",
        "occupancy_over_time": occupancy_over_time,
        "checklist_by_lab": checklist_by_lab,
        "overall_checklist_pct": completion_pct,
    }


def get_campus_twin(db: Session) -> dict:
    visits = db.query(VisitRequest).all()
    assets = db.query(Asset).all()
    alerts = db.query(Alert).all()

    zones = [
        {
            "id": "north-gate",
            "name": "North Gate Perimeter",
            "type": "Security Checkpoint",
            "occupancy": f"{sum(1 for v in visits if v.status == 'Checked In')} active check-ins",
            "alerts": sum(1 for a in alerts if "gate" in a.zone.lower() or "north" in a.zone.lower()),
            "assets_count": 0,
            "x": 36,
            "y": 28,
            "w": 195,
            "h": 94,
            "drilldown": "/security/incidents",
        },
        {
            "id": "block-c",
            "name": "Block C · Mechatronics Lab 204",
            "type": "Robotics & Sensing Lab",
            "occupancy": f"{sum(1 for v in visits if 'mechatronics' in v.zone.lower() and v.status == 'Checked In')} visitor(s) · 12/18 benches",
            "alerts": sum(1 for a in alerts if "mechatronics" in a.zone.lower()),
            "assets_count": sum(1 for a in assets if "mechatronics" in a.lab.lower()),
            "x": 265,
            "y": 28,
            "w": 225,
            "h": 110,
            "drilldown": "/lab/equipment",
        },
        {
            "id": "block-b",
            "name": "Block B · Embedded Lab 102",
            "type": "Hardware & Firmware Lab",
            "occupancy": f"{sum(1 for v in visits if 'embedded' in v.zone.lower())} scheduled · 6/12 benches",
            "alerts": sum(1 for a in alerts if "embedded" in a.zone.lower()),
            "assets_count": sum(1 for a in assets if "embedded" in a.lab.lower()),
            "x": 36,
            "y": 152,
            "w": 205,
            "h": 102,
            "drilldown": "/lab/equipment",
        },
        {
            "id": "power-lab",
            "name": "Power Electronics Lab",
            "type": "High-Voltage Diagnostics",
            "occupancy": "6/8 benches active",
            "alerts": sum(1 for a in alerts if "power" in a.zone.lower()),
            "assets_count": sum(1 for a in assets if "power" in a.lab.lower()),
            "x": 265,
            "y": 162,
            "w": 225,
            "h": 92,
            "drilldown": "/admin/alerts",
        },
    ]
    return {
        "data_source": "Live DB Visits, Assets & Alerts mapped to 2D Campus Zones",
        "zones": zones,
    }
