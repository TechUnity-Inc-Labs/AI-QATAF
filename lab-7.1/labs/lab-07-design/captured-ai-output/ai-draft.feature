# First draft from an AI assistant, given user story US-14 and asked for "Gherkin scenarios".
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

  @AC2 @positive
  Scenario: S03 SAVE10 takes 10% off
    Given my cart holds items worth $40.00
    When I apply the promo code "SAVE10"
    Then the discount is $4.00

  @AC2 @positive
  Scenario: S04 A discounted large order still ships free
    Given my cart holds items worth $52.00
    When I apply the promo code "SAVE10"
    Then shipping shows "Free"

  @AC2 @positive
  Scenario: S05 The total includes the discount and tax
    Given my cart holds items worth $100.00
    When I apply the promo code "SAVE10"
    Then the total is $97.20

  @AC3 @negative
  Scenario: S06 An unknown code is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "FREE100"
    Then I see "This promo code is not valid"

  @AC5 @positive
  Scenario: S07 Remove the last item
    Given my cart holds one product
    When I remove it
    Then I see "Your cart is empty."
