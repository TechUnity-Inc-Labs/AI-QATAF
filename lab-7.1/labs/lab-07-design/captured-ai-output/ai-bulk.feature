# Bulk set from the same AI assistant: its first draft, plus "40 more scenarios" when asked for more.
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

  @AC1 @positive
  Scenario: S08 An order of $61.00 ships free
    Given my cart holds items worth $61.00
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S09 An order of $64.50 ships free
    Given my cart holds items worth $64.50
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S10 An order of $68.00 ships free
    Given my cart holds items worth $68.00
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S11 An order of $72.40 ships free
    Given my cart holds items worth $72.40
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S12 An order of $77.00 ships free
    Given my cart holds items worth $77.00
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S13 An order of $83.90 ships free
    Given my cart holds items worth $83.90
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S14 An order of $88.00 ships free
    Given my cart holds items worth $88.00
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S15 An order of $92.50 ships free
    Given my cart holds items worth $92.50
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S16 An order of $96.00 ships free
    Given my cart holds items worth $96.00
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S17 An order of $99.00 ships free
    Given my cart holds items worth $99.00
    When I open my cart
    Then shipping shows "Free"

  @AC1 @positive
  Scenario: S18 An order of $12.00 pays shipping
    Given my cart holds items worth $12.00
    When I open my cart
    Then shipping shows $5.99

  @AC1 @positive
  Scenario: S19 An order of $18.50 pays shipping
    Given my cart holds items worth $18.50
    When I open my cart
    Then shipping shows $5.99

  @AC1 @positive
  Scenario: S20 An order of $22.00 pays shipping
    Given my cart holds items worth $22.00
    When I open my cart
    Then shipping shows $5.99

  @AC1 @positive
  Scenario: S21 An order of $26.40 pays shipping
    Given my cart holds items worth $26.40
    When I open my cart
    Then shipping shows $5.99

  @AC1 @positive
  Scenario: S22 An order of $31.00 pays shipping
    Given my cart holds items worth $31.00
    When I open my cart
    Then shipping shows $5.99

  @AC1 @positive
  Scenario: S23 An order of $34.90 pays shipping
    Given my cart holds items worth $34.90
    When I open my cart
    Then shipping shows $5.99

  @AC1 @positive
  Scenario: S24 An order of $38.00 pays shipping
    Given my cart holds items worth $38.00
    When I open my cart
    Then shipping shows $5.99

  @AC1 @positive
  Scenario: S25 An order of $41.50 pays shipping
    Given my cart holds items worth $41.50
    When I open my cart
    Then shipping shows $5.99

  @AC1 @positive
  Scenario: S26 An order of $44.00 pays shipping
    Given my cart holds items worth $44.00
    When I open my cart
    Then shipping shows $5.99

  @AC1 @positive
  Scenario: S27 An order of $46.00 pays shipping
    Given my cart holds items worth $46.00
    When I open my cart
    Then shipping shows $5.99

  @AC2 @positive
  Scenario: S28 SAVE10 on $20.00
    Given my cart holds items worth $20.00
    When I apply the promo code "SAVE10"
    Then the discount is $2.00

  @AC2 @positive
  Scenario: S29 SAVE10 on $22.50
    Given my cart holds items worth $22.50
    When I apply the promo code "SAVE10"
    Then the discount is $2.25

  @AC2 @positive
  Scenario: S30 SAVE10 on $25.00
    Given my cart holds items worth $25.00
    When I apply the promo code "SAVE10"
    Then the discount is $2.50

  @AC2 @positive
  Scenario: S31 SAVE10 on $27.50
    Given my cart holds items worth $27.50
    When I apply the promo code "SAVE10"
    Then the discount is $2.75

  @AC2 @positive
  Scenario: S32 SAVE10 on $30.00
    Given my cart holds items worth $30.00
    When I apply the promo code "SAVE10"
    Then the discount is $3.00

  @AC2 @positive
  Scenario: S33 SAVE10 on $32.00
    Given my cart holds items worth $32.00
    When I apply the promo code "SAVE10"
    Then the discount is $3.20

  @AC2 @positive
  Scenario: S34 SAVE10 on $35.00
    Given my cart holds items worth $35.00
    When I apply the promo code "SAVE10"
    Then the discount is $3.50

  @AC2 @positive
  Scenario: S35 SAVE10 on $37.50
    Given my cart holds items worth $37.50
    When I apply the promo code "SAVE10"
    Then the discount is $3.75

  @AC2 @positive
  Scenario: S36 SAVE10 on $42.00
    Given my cart holds items worth $42.00
    When I apply the promo code "SAVE10"
    Then the discount is $4.20

  @AC2 @positive
  Scenario: S37 SAVE10 on $45.00
    Given my cart holds items worth $45.00
    When I apply the promo code "SAVE10"
    Then the discount is $4.50

  @AC3 @negative
  Scenario: S38 The code BOGUS is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "BOGUS"
    Then I see "This promo code is not valid"

  @AC3 @negative
  Scenario: S39 The code SAVE20 is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "SAVE20"
    Then I see "This promo code is not valid"

  @AC3 @negative
  Scenario: S40 The code FREESHIP is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "FREESHIP"
    Then I see "This promo code is not valid"

  @AC3 @negative
  Scenario: S41 The code WELCOME is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "WELCOME"
    Then I see "This promo code is not valid"

  @AC3 @negative
  Scenario: S42 The code HALFOFF is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "HALFOFF"
    Then I see "This promo code is not valid"

  @AC3 @negative
  Scenario: S43 The code TAKE15 is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "TAKE15"
    Then I see "This promo code is not valid"

  @AC3 @negative
  Scenario: S44 The code SPRING is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "SPRING"
    Then I see "This promo code is not valid"

  @AC3 @negative
  Scenario: S45 The code VIP is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "VIP"
    Then I see "This promo code is not valid"

  @AC3 @negative
  Scenario: S46 The code SAVE5 is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "SAVE5"
    Then I see "This promo code is not valid"

  @AC3 @negative
  Scenario: S47 The code GIFT is rejected
    Given my cart holds items worth $40.00
    When I apply the promo code "GIFT"
    Then I see "This promo code is not valid"
