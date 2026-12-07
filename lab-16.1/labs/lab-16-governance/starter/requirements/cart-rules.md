# Story CART-7: Cart pricing rules

The cart must price every order correctly.

- R1: Each item's line total is its price times its quantity.
- R2: Orders below $50.00 (after any discount) pay $5.99 shipping.
- R3: Orders of $50.00 or more (after any discount) ship free.
- R4: Tax is 8% of the amount after discount.
- R5: The promo code SAVE10 takes 10% off the subtotal, rounded to the cent. Codes are not case-sensitive.
- R6: A customer can buy 1 to 10 of each item. Other quantities are refused with a clear message.
