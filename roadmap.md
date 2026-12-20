# Queen Store roadmap

## Phase 3
- [ ] Secure atomic checkout, trusted pricing, delivery and idempotency tests
- [ ] Variant-aware products, cart, wishlist and WhatsApp
- [ ] Tunisia checkout and order confirmation
- [ ] Customer order details
- [ ] Dynamic brands and admin product/variant/image management
- [ ] Delivery and contact settings editor
- [ ] Real database and browser verification
- [ ] Documentation and commit

- [ ] Clarify whether delivery answer 48 means hours or DT (waiting for user)

## Email-only sign-in
- [x] Verify email/password-only login and registration, forgot-password link, and signed-out admin protection
- [x] Offer first-password setup on the existing signed-in Google account using Auth directly; preserve roles
- [x] Check existing administrator's first-password form and password-rule tests
- [ ] Owner privately sets first password on /compte and tests email/password login in a separate browser session
- [ ] Disable Google in Cloud only after that login succeeds (waiting for owner confirmation)
