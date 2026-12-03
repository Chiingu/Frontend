
def totals_of(payments):

    received = sum(float(amount) for amount, _ in payments)

    count = len(payments)

    average = received / count if count else 0.0

    largest = max(
        (float(amount) for amount, _ in payments),
        default=0.0
    )

    return {
        "received": round(received, 2),
        "payments": count,
        "average_payment": round(average, 2),
        "largest_payment": round(largest, 2)
    }
