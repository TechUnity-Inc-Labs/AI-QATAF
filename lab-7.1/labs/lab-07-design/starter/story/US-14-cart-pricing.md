# User story US-14: Cart pricing

As a shopper,
I want to see exactly what I will pay before I check out,
so that there are no surprises at the end.

## Acceptance criteria

- AC1 Shipping: shipping is free when the order total after discount is $50.00 or more. Otherwise shipping is $5.99.
- AC2 Promo code: the code SAVE10 takes 10% off the subtotal, rounded to the nearest cent. Codes are not case-sensitive.
- AC3 Unknown code: an unknown promo code shows "This promo code is not valid" and changes nothing.
- AC4 Quantity: a customer can buy 1 to 10 of each item. Asking for more than 10 shows "You can buy at most 10 of each item".
- AC5 Remove: removing the last item shows "Your cart is empty." and the cart count in the header shows 0.
- AC6 Tax: tax is 8% of the order total after discount, rounded to the nearest cent. Shipping is not taxed.

## Notes from the product owner

- Tinker Supply has one promo code today: SAVE10.
- Prices are in US dollars.
