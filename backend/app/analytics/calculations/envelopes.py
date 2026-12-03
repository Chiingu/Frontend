
ENVELOPES = [
    "main",
    "rent",
    "tax",
    "savings",
    "free"
]


def amounts_by_envelope(splits):

    amounts = {
        envelope: 0.0
        for envelope in ENVELOPES
    }

    for envelope, amount, _ in splits:

        if envelope in amounts:
            amounts[envelope] += float(amount)

    return amounts


def percent_change(amount, before):

    if before == 0:
        return None

    return round(
        ((amount - before) / before) * 100,
        1
    )


def envelopes_of(
    splits,
    previous_splits,
    balances,
    received
):

    amount = amounts_by_envelope(splits)

    before = amounts_by_envelope(previous_splits)

    result = {}

    for envelope in ENVELOPES:

        current_amount = amount[envelope]

        previous_amount = before[envelope]

        percent = (
            current_amount / received * 100
            if received else 0.0
        )

        balance = balances.get(envelope, 0.0)

        result[envelope] = {
            "amount": round(current_amount, 2),
            "percent": round(percent, 1),
            "change": percent_change(
                current_amount,
                previous_amount
            ),
            "balance": round(float(balance), 2)
        }

    return result
