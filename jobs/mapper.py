#!/usr/bin/env python3
import sys
import csv

reader = csv.reader(sys.stdin)

for row in reader:
    if len(row) < 3:
        continue

    product = row[0].strip()
    store = row[1].strip()
    price_raw = row[2].strip()

    if not product or product.lower() == "product_name":
        continue

    try:
        price = float(price_raw)
    except ValueError:
        continue

    print(f"{product}\t{price}|{store}")
