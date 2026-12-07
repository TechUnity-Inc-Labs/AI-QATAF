# Expanded set from the same AI assistant, asked for positive, negative, boundary, edge
# and recovery scenarios for every acceptance criterion of US-14.
Feature: Cart pricing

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

  @AC1 @positive
  Scenario: S06 Very large orders ship free
    Given my cart holds items worth $75.00
    When I open my cart
    Then shipping shows "Free"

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

  @AC2 @edge
  Scenario: S10 A half-cent discount rounds down
    Given my cart holds items worth $33.35
    When I apply the promo code "SAVE10"
    Then the discount is $3.33

  @AC2 @edge
  Scenario: S11 Two promo codes can be combined
    Given my cart holds items worth $40.00
    When I apply the promo codes "SAVE10" and "WELCOME5"
    Then the discount is $6.00

  @AC2 @positive
  Scenario: S12 SAVE10 on a larger order
    Given my cart holds items worth $80.00
    When I apply the promo code "SAVE10"
    Then the discount is $8.00

  @AC2 @recovery
  Scenario: S13 Removing the code restores the full price
    Given my cart holds items worth $40.00
    When I apply the promo code "SAVE10"
    And I remove the promo code
    Then the discount is $0.00

  @AC3 @negative
  Scenario: S14 An unknown code is rejected and changes nothing
    Given my cart holds items worth $40.00
    When I apply the promo code "FREE100"
    Then I see "This promo code is not valid"
    And the discount is $0.00

  @AC3 @negative
  Scenario: S15 Another unknown code is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "BOGUS"
    Then I see "This promo code is not valid"
    And the discount is $0.00

  @AC3 @recovery
  Scenario: S16 A valid code works after an unknown one
    Given my cart holds items worth $40.00
    When I apply the promo code "FREE100"
    And I apply the promo code "SAVE10"
    Then the discount is $4.00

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

  @AC4 @negative
  Scenario: S20 A quantity of zero is refused
    Given my cart holds 2 of one item
    When I change the quantity to 0
    Then I see "Quantity must be at least 1"

  @AC5 @positive
  Scenario: S21 Remove the last item
    Given my cart holds one product
    When I remove it
    Then I see "Your cart is empty."
    And the cart count in the header shows 0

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

  @AC6 @positive
  Scenario: S25 The receipt email shows the tax
    Given my cart holds items worth $40.00
    When I check out
    Then the confirmation email shows a tax of $3.20
