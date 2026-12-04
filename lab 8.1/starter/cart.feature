# Approved scenarios for the cart (from the Domain 2 lab)
Feature: Cart pricing
  Customers see what they will pay before they check out.

  Rule: Shipping is free when the order total after discount is $50.00 or more; otherwise it is $5.99

    Scenario: Small orders pay shipping
      Given my cart holds items worth less than $50.00
      When I open my cart
      Then shipping shows $5.99

    Scenario: Larger orders ship free
      Given my cart holds items worth $50.00 or more
      When I open my cart
      Then shipping shows "Free"

  Rule: Promo code SAVE10 takes 10% off the subtotal, rounded to the cent

    Scenario: Apply a valid promo code
      Given my cart holds items
      When I apply the promo code "SAVE10"
      Then the discount is 10% of the subtotal
      And the total is recalculated

    Scenario: Reject an unknown promo code
      Given my cart holds items
      When I apply the promo code "FREE100"
      Then I see "This promo code is not valid"

  Rule: Customers can change and remove cart items

    Scenario: Remove an item
      Given my cart holds one product
      When I remove it
      Then I see "Your cart is empty."
      And the cart count in the header shows 0
