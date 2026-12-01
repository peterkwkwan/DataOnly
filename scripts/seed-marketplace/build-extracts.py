#!/usr/bin/env python3
"""Rebuild scripts/seed-marketplace/extracts/*.csv from public open-data sources.

Requires network. Writes deterministic-enough extracts for hero seed upload.
"""
from __future__ import annotations

import csv
import io
import json
import re
import time
import urllib.request
import zipfile
from collections import defaultdict
from pathlib import Path
from statistics import mean

ROOT = Path(__file__).resolve().parent
OUT = ROOT / "extracts"
UA = "DataOnlyBot/1.0 (+https://github.com/peterkwkwan/data-only)"


def http_get(url: str, timeout: int = 90) -> bytes:
    req = urllib.request.Request(url, headers={"User-Agent": UA})
    with urllib.request.urlopen(req, timeout=timeout) as r:
        return r.read()


def write_csv(name: str, headers: list[str], rows: list) -> None:
    path = OUT / name
    with path.open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f)
        w.writerow(headers)
        w.writerows(rows)
    print(f"  {name}: {len(rows)} rows ({path.stat().st_size} bytes)")


def to_float(x):
    if x is None or x == "" or x == "null":
        return None
    return float(x)


def fred(sid: str) -> list[tuple[str, float]]:
    raw = http_get(f"https://fred.stlouisfed.org/graph/fredgraph.csv?id={sid}", timeout=45)
    rows = []
    r = csv.DictReader(io.StringIO(raw.decode("utf-8", errors="replace")))
    key = r.fieldnames[1]
    for row in r:
        v = (row[key] or "").strip()
        if not v or v == ".":
            continue
        rows.append((row["observation_date"], float(v)))
    time.sleep(0.12)
    return rows


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    print("Fetching open extracts…")

    # 101 yields
    series = {s: dict(fred(s)) for s in ["DGS1", "DGS2", "DGS5", "DGS10", "DGS30"]}
    dates = sorted(set.intersection(*[set(d) for d in series.values()]))[-1800:]
    write_csv(
        "101-us-treasury-daily-yield-curve.csv",
        ["date", "yield_1y_pct", "yield_2y_pct", "yield_5y_pct", "yield_10y_pct", "yield_30y_pct"],
        [[d, series["DGS1"][d], series["DGS2"][d], series["DGS5"][d], series["DGS10"][d], series["DGS30"][d]] for d in dates],
    )

    # 102 FiscalData
    all_rows = []
    for page in range(1, 7):
        raw = http_get(
            "https://api.fiscaldata.treasury.gov/services/api/fiscal_service/v2/accounting/od/avg_interest_rates"
            f"?page%5Bsize%5D=1000&page%5Bnumber%5D={page}&sort=-record_date"
        )
        all_rows.extend(json.loads(raw)["data"])
    rows = []
    for r in all_rows:
        rate = to_float(r.get("avg_interest_rate_amt"))
        if rate is None:
            continue
        rows.append(
            [
                r["record_date"],
                r["security_type_desc"],
                r["security_desc"],
                rate,
                int(r["record_calendar_year"]),
                int(r["record_calendar_month"]),
            ]
        )
    write_csv(
        "102-treasury-avg-interest-rates.csv",
        ["record_date", "security_type", "security", "avg_interest_rate_pct", "year", "month"],
        rows[:2500],
    )

    # 103 delinquency
    delinq, charge = dict(fred("DRCCLACBS")), dict(fred("CORCCACBS"))
    write_csv(
        "103-credit-card-delinquency-chargeoff.csv",
        ["quarter_end", "delinquency_rate_pct", "chargeoff_rate_pct"],
        [[d, delinq[d], charge[d]] for d in sorted(set(delinq) & set(charge))],
    )

    # 104 FX
    fx = {s: dict(fred(s)) for s in ["DEXUSEU", "DEXJPUS", "DEXUSUK", "DEXCAUS", "DEXUSAL"]}
    dates = sorted(set.intersection(*[set(d) for d in fx.values()]))[-2000:]
    write_csv(
        "104-major-fx-spot-rates-daily.csv",
        ["date", "usd_per_eur", "jpy_per_usd", "usd_per_gbp", "cad_per_usd", "usd_per_aud"],
        [[d, fx["DEXUSEU"][d], fx["DEXJPUS"][d], fx["DEXUSUK"][d], fx["DEXCAUS"][d], fx["DEXUSAL"][d]] for d in dates],
    )

    # 105 CDC vax
    raw = http_get(
        "https://data.cdc.gov/resource/8xkx-amqh.json?"
        "$select=date,fips,recip_county,recip_state,series_complete_pop_pct,administered_dose1_pop_pct,booster_doses_vax_pct"
        "&$where=series_complete_pop_pct%20IS%20NOT%20NULL&$limit=2500&$order=date%20DESC"
    )
    write_csv(
        "105-county-covid-vaccination-coverage.csv",
        ["date", "county_fips", "county", "state", "series_complete_pop_pct", "dose1_pop_pct", "booster_vax_pct"],
        [
            [
                r["date"][:10],
                r.get("fips", ""),
                r.get("recip_county", ""),
                r.get("recip_state", ""),
                r.get("series_complete_pop_pct") or "",
                r.get("administered_dose1_pop_pct") or "",
                r.get("booster_doses_vax_pct") or "",
            ]
            for r in json.loads(raw)
        ],
    )

    # 106 HHS hospital
    raw = http_get(
        "https://healthdata.gov/resource/g62h-syeh.json?"
        "$select=state,date,inpatient_beds,inpatient_beds_used,total_staffed_adult_icu_beds,staffed_adult_icu_bed_occupancy"
        "&$where=date%20>%20'2023-01-01'&$limit=3000&$order=date%20DESC"
    )
    rows = []
    for r in json.loads(raw):
        beds = to_float(r.get("inpatient_beds"))
        used = to_float(r.get("inpatient_beds_used"))
        icu = to_float(r.get("total_staffed_adult_icu_beds"))
        icu_used = to_float(r.get("staffed_adult_icu_bed_occupancy"))
        if beds is None or used is None or beds == 0:
            continue
        occ = round(100.0 * used / beds, 2)
        icu_occ = round(100.0 * icu_used / icu, 2) if icu and icu_used is not None and icu > 0 else ""
        rows.append([r["date"][:10], r["state"], int(beds), int(used), occ, icu_occ])
    write_csv(
        "106-state-hospital-bed-occupancy.csv",
        ["date", "state", "inpatient_beds", "beds_used", "beds_occupied_pct", "icu_occupied_pct"],
        rows,
    )

    # 107 CDC causes
    raw = http_get("https://data.cdc.gov/resource/bi63-dtpu.json?$limit=2000")
    rows = []
    for r in json.loads(raw):
        aadr = to_float(r.get("aadr"))
        rows.append([int(r["year"]), r["state"], r["cause_name"], int(r["deaths"]), aadr if aadr is not None else ""])
    write_csv(
        "107-leading-causes-of-death-by-state.csv",
        ["year", "state", "cause_name", "deaths", "age_adjusted_death_rate"],
        rows,
    )

    # 108 NOAA normals
    stations = {
        "Seattle": ("WA", "USW00024233"),
        "Phoenix": ("AZ", "USW00023183"),
        "Miami": ("FL", "USW00012839"),
        "Boston": ("MA", "USW00014739"),
        "Denver": ("CO", "USW00023062"),
        "Chicago": ("IL", "USW00094846"),
        "New York": ("NY", "USW00094728"),
        "Atlanta": ("GA", "USW00013874"),
    }
    rows, seen = [], set()
    for city, (state, st) in stations.items():
        text = http_get(f"https://www.ncei.noaa.gov/data/normals-monthly/1991-2020/access/{st}.csv").decode()
        for row in csv.DictReader(io.StringIO(text)):
            month = row.get("month") or row.get("DATE")
            if not month:
                continue
            try:
                m = int(str(month).split("-")[-1])
            except ValueError:
                continue
            if m < 1 or m > 12 or (city, m) in seen:
                continue

            def num(x):
                if x in ("", None, "-9999", "9999"):
                    return ""
                try:
                    return float(x)
                except ValueError:
                    return ""

            tavg, precip, hdd = num(row.get("MLY-TAVG-NORMAL")), num(row.get("MLY-PRCP-NORMAL")), num(row.get("MLY-HTDD-NORMAL"))
            if tavg == "" and precip == "":
                continue
            seen.add((city, m))
            rows.append([city, state, st, m, tavg, precip, hdd])
    write_csv(
        "108-us-city-climate-normals-1991-2020.csv",
        ["city", "state", "station_id", "month", "avg_temp_f", "precip_in", "heating_degree_days"],
        rows,
    )

    # 109–114 FRED panels
    co2, elec, oil = dict(fred("EMISSCO2TOTVTTTOUSA")), dict(fred("IPG2211A2N")), dict(fred("DCOILWTICO"))
    oil_y, elec_y = defaultdict(list), defaultdict(list)
    for d, v in oil.items():
        oil_y[d[:4]].append(v)
    for d, v in elec.items():
        elec_y[d[:4]].append(v)
    write_csv(
        "109-us-energy-related-co2-emissions.csv",
        ["year", "co2_mmt", "electric_power_ip_index", "wti_avg_usd"],
        [
            [
                int(y[:4]),
                co2[y],
                round(mean(elec_y[y[:4]]), 3) if elec_y.get(y[:4]) else "",
                round(mean(oil_y[y[:4]]), 3) if oil_y.get(y[:4]) else "",
            ]
            for y in sorted(co2)
        ],
    )
    write_csv("110-us-electric-power-production-index.csv", ["month", "electric_power_ip_index"], [[d, v] for d, v in fred("IPG2211A2N")])
    write_csv("111-monthly-retail-and-food-services-sales.csv", ["month", "sales_million_usd"], [[d, v] for d, v in fred("RSAFS")])
    milk, bread, elecp = dict(fred("APU0000709112")), dict(fred("APU0000702111")), dict(fred("APU000072610"))
    write_csv(
        "112-cpi-average-prices-selected-goods.csv",
        ["month", "milk_gal_usd", "bread_lb_usd", "electricity_kwh_usd"],
        [[d, milk[d], bread[d], elecp[d]] for d in sorted(set(milk) & set(bread) & set(elecp))],
    )
    write_csv("113-us-ecommerce-retail-sales.csv", ["quarter", "ecommerce_sales_million_usd"], [[d, v] for d, v in fred("ECOMSA")])
    gas, cpi = dict(fred("GASREGW")), dict(fred("CPIAUCSL"))
    cpi_items = sorted(cpi.items())
    rows = []
    for d, v in sorted(gas.items())[-800:]:
        cpi_val = ""
        for cd, cv in reversed(cpi_items):
            if cd[:7] <= d[:7]:
                cpi_val = cv
                break
        rows.append([d, v, cpi_val])
    write_csv("114-retail-gasoline-and-cpi-tracker.csv", ["week", "retail_gas_usd_gal", "cpi_all_urban"], rows)

    # 115 gazetteer
    zbytes = http_get("https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2023_Gazetteer/2023_Gaz_counties_national.zip")
    z = zipfile.ZipFile(io.BytesIO(zbytes))
    lines = z.read(z.namelist()[0]).decode("latin-1").strip().splitlines()
    rows = []
    for line in lines[1:]:
        p = re.split(r"\t+", line.strip())
        if len(p) < 10:
            continue
        land_km2 = round(float(p[4]) / 1e6, 3) if p[4] else ""
        rows.append([p[1], p[3], p[0], float(p[8]), float(p[9]), land_km2])
    write_csv("115-us-county-centroid-reference.csv", ["county_fips", "county_name", "state", "lat", "lon", "land_area_km2"], rows)

    # 116 density
    pop_raw = http_get(
        "https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/counties/totals/co-est2024-alldata.csv"
    ).decode("latin-1")
    pop_by_fips = {}
    for r in csv.DictReader(io.StringIO(pop_raw)):
        if r["SUMLEV"] != "050":
            continue
        pop_by_fips[r["STATE"].zfill(2) + r["COUNTY"].zfill(3)] = int(r["POPESTIMATE2024"])
    rows = []
    with (OUT / "115-us-county-centroid-reference.csv").open() as f:
        for r in csv.DictReader(f):
            pop = pop_by_fips.get(r["county_fips"])
            if pop is None or not r["land_area_km2"]:
                continue
            land = float(r["land_area_km2"])
            dens = round(pop / land, 2) if land > 0 else ""
            rows.append([r["county_fips"], r["county_name"], r["state"], pop, land, dens, r["lat"], r["lon"]])
    write_csv(
        "116-us-county-population-density.csv",
        ["county_fips", "county_name", "state", "population_2024", "land_area_km2", "density_per_km2", "lat", "lon"],
        rows,
    )

    # 117 airports
    ap = http_get("https://davidmegginson.github.io/ourairports-data/airports.csv").decode()
    rows = []
    for r in csv.DictReader(io.StringIO(ap)):
        if r.get("iso_country") != "US" or r.get("type") not in ("large_airport", "medium_airport"):
            continue
        rows.append(
            [
                r["ident"],
                r["type"],
                r["name"],
                r.get("municipality", ""),
                r.get("iso_region", ""),
                float(r["latitude_deg"]),
                float(r["longitude_deg"]),
                r.get("elevation_ft") or "",
                r.get("iata_code") or "",
            ]
        )
    write_csv("117-us-airports-reference.csv", ["ident", "type", "name", "municipality", "region", "lat", "lon", "elevation_ft", "iata"], rows)

    # 118 AHE
    labels = {
        "CES0500000003": "Total private",
        "CES1000000003": "Mining and logging",
        "CES2000000003": "Construction",
        "CES3000000003": "Manufacturing",
        "CES4000000003": "Trade, transportation, utilities",
        "CES5000000003": "Information",
        "CES5500000003": "Financial activities",
        "CES6000000003": "Professional and business services",
        "CES6500000003": "Education and health services",
        "CES7000000003": "Leisure and hospitality",
        "CES8000000003": "Other services",
    }
    series = {sid: dict(fred(sid)) for sid in labels}
    dates = sorted(set.intersection(*[set(d) for d in series.values()]))
    write_csv(
        "118-avg-hourly-earnings-by-supersector.csv",
        ["month", "series_id", "supersector", "avg_hourly_earnings_usd"],
        [[d, sid, label, series[sid][d]] for d in dates for sid, label in labels.items()],
    )

    # 119 LAUS
    states = {"CA": "CAUR", "TX": "TXUR", "NY": "NYUR", "FL": "FLUR", "PA": "PAUR", "IL": "ILUR", "OH": "OHUR", "GA": "GAUR", "WA": "WAUR", "CO": "COUR"}
    stdata = {k: dict(fred(v)) for k, v in states.items()}
    part = dict(fred("CIVPART"))
    dates = sorted(set.intersection(*[set(d) for d in stdata.values()]))
    write_csv(
        "119-state-unemployment-and-participation.csv",
        ["month", "state", "unemployment_rate_pct", "us_participation_rate_pct"],
        [[d, st, seriesd[d], part.get(d, "")] for d in dates for st, seriesd in stdata.items()],
    )

    # 120 JOLTS
    jlabels = {
        "JTSJOL": "Total nonfarm",
        "JTS2300JOL": "Construction",
        "JTS3000JOL": "Manufacturing",
        "JTS4000JOL": "Trade, transportation, utilities",
        "JTS4400JOL": "Retail trade",
        "JTS6200JOL": "Health care and social assistance",
        "JTS7200JOL": "Accommodation and food services",
    }
    jseries = {sid: dict(fred(sid)) for sid in jlabels}
    dates = sorted(set.intersection(*[set(d) for d in jseries.values()]))
    write_csv(
        "120-jolts-job-openings-by-industry.csv",
        ["month", "series_id", "industry", "job_openings_thousands"],
        [[d, sid, label, jseries[sid][d]] for d in dates for sid, label in jlabels.items()],
    )

    print(f"Done → {OUT}")


if __name__ == "__main__":
    main()
