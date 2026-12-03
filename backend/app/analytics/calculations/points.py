
from datetime import date, timedelta


def point_key(day, interval):

    if interval == "week":
        year, week, _ = day.isocalendar()
        return f"{year}-W{week:02d}"

    return f"{day.year}-{day.month:02d}"


def points_of(payments, splits, start, end, interval):

    