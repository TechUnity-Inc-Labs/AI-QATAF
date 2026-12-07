# Step phrases the checker understands

The checker reads scenarios written with these phrases. X is an amount such as $40.00,
N is a whole number and "..." is any text in double quotes.

Given my cart holds items worth X
Given my cart holds N of one item
Given my cart holds one product
When I open my cart
When I apply the promo code "..."
When I remove the promo code
When I change the quantity to N
When I remove it
Then shipping shows X            (or: Then shipping shows "Free")
Then the discount is X
Then the tax is X
Then the total is X
Then I see "..."
Then the quantity is N
Then the cart count in the header shows N

A step that uses any other phrase is reported as "not in the story": the checker cannot
find it in the acceptance criteria, so a person must decide what it should mean.
