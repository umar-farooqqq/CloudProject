# MapReduce Jobs

- `mapper.py`: emits `product_name` and `price|store` for each CSV row.
- `reducer.py`: aggregates min, max, and average price per product.

## Output format

Each line is CSV:

product_name,min_price,max_price,avg_price,min_store,max_store
