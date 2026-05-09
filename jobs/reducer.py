#!/usr/bin/env python3
import sys

current_product = None
count = 0
sum_price = 0.0
min_price = None
max_price = None
min_store = ""
max_store = ""

def emit(product, count, sum_price, min_price, max_price, min_store, max_store):
    if product is None or count == 0:
        return
    avg_price = sum_price / count
    print(f"{product},{min_price},{max_price},{avg_price},{min_store},{max_store}")

for line in sys.stdin:
    line = line.strip()
    if not line:
        continue

    try:
        product, value = line.split("\t", 1)
        price_raw, store = value.split("|", 1)
        price = float(price_raw)
    except ValueError:
        continue

    if current_product is None:
        current_product = product

    if product != current_product:
        emit(current_product, count, sum_price, min_price, max_price, min_store, max_store)
        current_product = product
        count = 0
        sum_price = 0.0
        min_price = None
        max_price = None
        min_store = ""
        max_store = ""

    count += 1
    sum_price += price

    if min_price is None or price < min_price:
        min_price = price
        min_store = store

    if max_price is None or price > max_price:
        max_price = price
        max_store = store

emit(current_product, count, sum_price, min_price, max_price, min_store, max_store)
