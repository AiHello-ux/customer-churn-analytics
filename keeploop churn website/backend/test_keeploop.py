"""Tests for the Python port of the KeepLoop engine, mirrored from scoringEngine.test.ts."""

from collections import Counter

from backend import keeploop


def test_india_cohort_audit_matches_backend_data():
    audit, flagged = keeploop.evaluate_cohort(keeploop.server_records(), "India|INR")
    assert audit.totalRows == 2642
    assert audit.excludedCanceledOrPaused == 93
    assert audit.excludedPartnerBilled == 526
    assert audit.eligibleDirectBilled == 2023
    assert audit.totalRows == (
        audit.excludedCanceledOrPaused
        + audit.excludedPartnerBilled
        + audit.eligibleDirectBilled
    )
    assert audit.flaggedCount == len(flagged) == 165
    assert audit.healthyCount == 1858


def test_rules_fire_in_priority_order():
    _, flagged = keeploop.evaluate_cohort(keeploop.server_records(), "India|INR")
    counts = Counter(row.ruleOrder for row in flagged)
    assert counts == {1: 71, 2: 5, 3: 19, 4: 70}

    assert {row.exitDriver for row in flagged if row.ruleOrder == 1} == {"Billing Failure"}
    assert {row.exitDriver for row in flagged if row.ruleOrder == 2} == {"Seasonal / Early Drop"}
    assert {row.exitDriver for row in flagged if row.ruleOrder == 3} == {"Price / Tier Pressure"}
    assert {row.exitDriver for row in flagged if row.ruleOrder == 4} == {"Engagement Drop"}
    assert all(row.couponCost == 0 for row in flagged if row.ruleOrder == 1)
    assert all(
        row.recommendedActionCode == "UPI_AUTOPAY_RETRY"
        for row in flagged if row.ruleOrder == 1
    )


def test_discount_layer_sizes_only_rule_four():
    _, flagged = keeploop.evaluate_cohort(keeploop.server_records(), "India|INR")
    rule4 = [row for row in flagged if row.ruleOrder == 4]
    assert {row.discountPct for row in rule4} <= {0, 10, 15}
    assert all(0 <= row.discountPriority <= 100 for row in rule4)
    discounted = [row for row in rule4 if row.discountPct]
    assert all(row.discountEligible for row in discounted)
    assert all(0.05 <= row.churnProbability <= 0.70 for row in discounted)
    assert all(
        row.couponCost == round(row.monthlyPrice * row.discountPct / 100, 2)
        for row in discounted
    )


def test_live_impact_starts_at_zero_and_uses_approved_rows_only():
    _, flagged = keeploop.evaluate_cohort(keeploop.server_records(), "India|INR")
    empty = keeploop.compute_live_impact_summary(flagged, {}, "INR")
    assert empty.approvedSaves == 0
    assert empty.monthlyRevenueProtected == 0
    assert empty.couponSpendSavedVsBlanket == 0

    first, second = flagged[0], flagged[-1]
    decisions = {
        first.accountId: keeploop.AccountDecision(
            status="Approved", actionCode=first.recommendedActionCode,
            actionLabel=first.recommendedActionLabel, couponCost=first.couponCost,
            retainedMonthlyRevenue=first.retainedMonthlyRevenue,
        ),
        second.accountId: keeploop.AccountDecision(
            status="Approved", actionCode=second.recommendedActionCode,
            actionLabel=second.recommendedActionLabel, couponCost=second.couponCost,
            retainedMonthlyRevenue=second.retainedMonthlyRevenue,
        ),
    }
    impact = keeploop.compute_live_impact_summary(flagged, decisions, "INR")
    assert impact.approvedSaves == 2
    assert impact.monthlyRevenueProtected == round(
        first.retainedMonthlyRevenue + second.retainedMonthlyRevenue, 2
    )
    assert impact.blanket15OnApproved == round(
        (first.monthlyPrice + second.monthlyPrice) * 0.15, 2
    )
    assert impact.couponSpendSavedVsBlanket == round(
        max(0, impact.blanket15OnApproved - impact.discountSpend), 2
    )


def test_charts_cover_all_flagged_accounts():
    _, flagged = keeploop.evaluate_cohort(keeploop.server_records(), "India|INR")
    stats = keeploop.compute_cohort_chart_stats(flagged, "INR")
    assert sum(item.count for item in stats.driverBreakdown) == len(flagged)
    assert stats.blanket15MonthlyCost == round(
        sum(row.monthlyPrice * 0.15 for row in flagged), 2
    )
    assert stats.keepLoopMonthlyCost == round(sum(row.couponCost for row in flagged), 2)


def test_non_inr_currencies_use_generic_step_down():
    _, flagged = keeploop.evaluate_cohort(keeploop.server_records(), "Japan|JPY")
    tier_pressure = [row for row in flagged if row.ruleOrder == 3]
    assert tier_pressure
    assert all(row.currency == "JPY" for row in flagged)
    assert all(row.recommendedActionCode == "LOWER_TIER_STEP_DOWN" for row in tier_pressure)


def test_modal_payload_comes_from_flagged_account():
    _, flagged = keeploop.evaluate_cohort(keeploop.server_records(), "India|INR")
    billing = next(row for row in flagged if row.ruleOrder == 1)
    payload = keeploop.build_customer_modal_payload(billing, billing.recommendedActionCode)
    assert "UPI AutoPay" in payload.headline
    assert payload.primaryCta == "Retry with UPI AutoPay"


def test_country_currency_options_and_upload_parser():
    options = keeploop.extract_country_currency_options(keeploop.server_records())
    assert options[0].key == "India|INR"
    assert sum(option.count for option in options) == 10000
    csv_text = keeploop.RAW_CSV.read_text()
    assert len(keeploop.parse_uploaded_csv(csv_text)) == 10000
