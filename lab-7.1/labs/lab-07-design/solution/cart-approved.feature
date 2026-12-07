# Approved scenarios for user story US-14, cart pricing.
# Approved by (your name) on (today). 19 scenarios cover all 6 acceptance criteria.
Feature: Cart pricing
  Customers see what they will pay before they check out.

  Rule: AC1 Shipping is free at $50.00 or more after discount; otherwise $5.99

    @AC1 @positive
    Scenario: S01 Large orders ship free
      Given my cart holds items worth $60.00
      When I open my cart
      Then shipping shows "Free"

    @AC1 @positive
    Scenario: S02 Small orders pay shipping
      Given my cart holds items worth $30.00
      When I open my cart
      Then shipping shows $5.99
      And the total is $38.39

    @AC1 @boundary
    Scenario: S03 Exactly $50.00 ships free
      Given my cart holds items worth $50.00
      When I open my cart
      Then shipping shows "Free"

    @AC1 @boundary
    Scenario: S04 One cent under $50.00 pays shipping
      Given my cart holds items worth $49.99
      When I open my cart
      Then shipping shows $5.99

    @AC1 @edge
    Scenario: S05 A discount can take an order below free shipping
      Given my cart holds items worth $55.00
      When I apply the promo code "SAVE10"
      Then the discount is $5.50
      And shipping shows $5.99

  Rule: AC2 SAVE10 takes 10% off the subtotal, rounded to the cent; codes are not case-sensitive

    @AC2 @positive
    Scenario: S07 SAVE10 takes 10% off
      Given my cart holds items worth $40.00
      When I apply the promo code "SAVE10"
      Then the discount is $4.00

    @AC2 @edge
    Scenario: S08 The discount is rounded to the nearest cent
      Given my cart holds items worth $24.99
      When I apply the promo code "SAVE10"
      Then the discount is $2.50

    @AC2 @edge
    Scenario: S09 Codes are not case-sensitive
      Given my cart holds items worth $40.00
      When I apply the promo code "save10"
      Then the discount is $4.00

    @AC2 @boundary
    Scenario: S10 A half-cent discount rounds up
      Given my cart holds items worth $33.35
      When I apply the promo code "SAVE10"
      Then the discount is $3.34

    @AC2 @recovery
    Scenario: S13 Removing the code restores the full price
      Given my cart holds items worth $40.00
      When I apply the promo code "SAVE10"
      And I remove the promo code
      Then the discount is $0.00

  Rule: AC3 An unknown code shows "This promo code is not valid" and changes nothing

    @AC3 @negative
    Scenario: S14 An unknown code is rejected and changes nothing
      Given my cart holds items worth $40.00
      When I apply the promo code "FREE100"
      Then I see "This promo code is not valid"
      And the discount is $0.00

    @AC3 @recovery
    Scenario: S16 A valid code works after an unknown one
      Given my cart holds items worth $40.00
      When I apply the promo code "FREE100"
      And I apply the promo code "SAVE10"
      Then the discount is $4.00

  Rule: AC4 A customer can buy 1 to 10 of each item

    @AC4 @boundary
    Scenario: S17 Ten of one item is allowed
      Given my cart holds 9 of one item
      When I change the quantity to 10
      Then the quantity is 10

    @AC4 @boundary
    Scenario: S18 Eleven of one item is refused
      Given my cart holds 10 of one item
      When I change the quantity to 11
      Then I see "You can buy at most 10 of each item"
      And the quantity is 10

    @AC4 @boundary
    Scenario: S19 One of an item is allowed
      Given my cart holds 2 of one item
      When I change the quantity to 1
      Then the quantity is 1

  Rule: AC5 Removing the last item shows "Your cart is empty." and a count of 0

    @AC5 @positive
    Scenario: S21 Remove the last item
      Given my cart holds one product
      When I remove it
      Then I see "Your cart is empty."
      And the cart count in the header shows 0

  Rule: AC6 Tax is 8% of the total after discount; shipping is not taxed

    @AC6 @positive
    Scenario: S22 Tax is 8% of the order
      Given my cart holds items worth $40.00
      When I open my cart
      Then the tax is $3.20

    @AC6 @edge
    Scenario: S23 Shipping is not taxed
      Given my cart holds items worth $30.00
      When I open my cart
      Then the tax is $2.40
      And the total is $38.39

    @AC6 @edge
    Scenario: S24 Tax is charged after the discount
      Given my cart holds items worth $40.00
      When I apply the promo code "SAVE10"
      Then the tax is $2.88
