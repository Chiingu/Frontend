
from datetime import date
from dataclasses import dataclass


@dataclass
class AnalyticsPeriod:
    start: date
    end: date


RANGES = {
    "1m": (1, "week"),
    "3m": (3, "month"),
    "6m": (6, "month"),
}


def first_of_month(day: date, months_ago: int) -> date:

    index = day.year * 12 + day.month - 1 - months_ago

    return date(
        index // 12,
        index % 12 + 1,
        1
    )


def dates_for(months: int, today: date):

    current_start = first_of_month(today, months - 1)

    previous_start = first_of_month(today, (2 * months) - 1)

    current_period = {
        "start": current_start,
        "end": today
    }

    previous_period = {
        "start": previous_start,
        "end": current_start.replace(day=1)
    }

    from datetime import timedelta

    previous_period["end"] -= timedelta(days=1)

    return current_period, previous_period
