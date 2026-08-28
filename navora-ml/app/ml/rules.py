"""Deterministic (non-ML) rule engine for port/vessel compatibility checks.

These are exact business rules verified against the dataset - an ML model would
merely approximate them, so we expose them directly. Verified on 1500 rows:
`is_port_draft_compatible` == (vessel_draft <= port_max_draft) at 100%.
"""
from __future__ import annotations


def is_draft_compatible(vessel_draft_m: float, port_max_draft_m: float) -> bool:
    return bool(vessel_draft_m <= port_max_draft_m)


def is_loa_compatible(vessel_loa_m: float, port_max_loa_m: float) -> bool:
    return bool(vessel_loa_m <= port_max_loa_m)


def is_beam_compatible(vessel_beam_m: float, port_max_beam_m: float) -> bool:
    return bool(vessel_beam_m <= port_max_beam_m)


def check_compatibility(
    vessel_draft_m: float,
    vessel_loa_m: float,
    vessel_beam_m: float,
    port_max_draft_m: float,
    port_max_loa_m: float,
    port_max_beam_m: float,
) -> dict:
    """Full deterministic compatibility check. Sub-millisecond, no model load."""
    draft = is_draft_compatible(vessel_draft_m, port_max_draft_m)
    loa = is_loa_compatible(vessel_loa_m, port_max_loa_m)
    beam = is_beam_compatible(vessel_beam_m, port_max_beam_m)
    return {
        "draft_compatible": draft,
        "loa_compatible": loa,
        "beam_compatible": beam,
        "all_compatible": draft and loa and beam,
        "vessel_draft_m": vessel_draft_m,
        "vessel_loa_m": vessel_loa_m,
        "vessel_beam_m": vessel_beam_m,
        "port_max_draft_m": port_max_draft_m,
        "port_max_loa_m": port_max_loa_m,
        "port_max_beam_m": port_max_beam_m,
    }


def compatibility_rule_features(vessel_draft_m, vessel_loa_m, vessel_beam_m,
                                port_max_draft_m, port_max_loa_m, port_max_beam_m) -> dict:
    """Feature flags from the rule engine, for use as ML model input features."""
    return {
        "is_draft_compatible": int(is_draft_compatible(vessel_draft_m, port_max_draft_m)),
        "is_loa_compatible": int(is_loa_compatible(vessel_loa_m, port_max_loa_m)),
        "is_beam_compatible": int(is_beam_compatible(vessel_beam_m, port_max_beam_m)),
    }
