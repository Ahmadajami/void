# VOID product requirements

Decisions from [Round 1](void-questions.html), [Round 2](void-round-2.html), [Round 3](void-round-3.html), [Round 4](void-round-4.html), [Round 5](void-round-5.html), [Round 6](void-round-6.html) and earlier discussions. The [project map](PROJECT_STRUCTURE.md) describes the existing site. These notes describe planned features.

Read the [technical plan and roadmap](docs/PLAN.md) and [proposed PostgreSQL schema](docs/SCHEMA.md) alongside these requirements.

## Release priorities

Void is an operating gaming lounge in Al-Mazra'a, Damascus, Syria. Guests span mixed ages and staff time is limited. Launch with the bilingual landing page, editable menu, in-house WhatsApp ordering, staff-only purchase history and loyalty points. Defer both events and offers until after launch. Preserve English and Arabic navigation, RTL support and usable pages before JavaScript loads.

The owner can manage the site from a normal laptop. The logo, photos, social links, map and public WhatsApp number are available and should all be editable. A second branch is a long-term plan. Multi-branch management can wait.

## Confirmed requirements

### Brand and guest experience

- Keep VOID in Latin capitals in both languages. Use the existing brand and real lounge photography to convey competitive gaming. Avoid generic AI imagery, filler copy and decorative elements unrelated to the venue.
- Lead with a photo gallery and make opening the menu the primary action. Give each VIP room its own section. Keep the menu and WhatsApp within easy reach on mobile.
- Open QR links to the full menu grouped by category. Use a dedicated empty-image placeholder for items without photos. Present sizes, flavors and extras in a bottom sheet. Show a bottom cart bar with the total after the first item is added.
- Follow the browser language for new visitors. Use casual Damascene Arabic. Keep motion expressive on the homepage and simple on the menu. Respect reduced motion.
- Proposed language behavior for review: honor explicit language links and saved choices. Apply browser detection on first visits through a neutral entry point. The current site uses URL, cookie and base locale in that order.

### Gaming and reservations

- Staff manage opening and closing times and the number of PS5 couches and rooms. There are currently two VIP rooms, no PCs and no capacity fields.
- Number couches and tables. Give VIP rooms a number and a name such as “01 · VIP” or “02 · VIP Plus”. Show each room's own photos and equipment, such as a larger screen or speakers. Guests can request a specific room.
- The owner can show or hide gaming rates. For regular couches, each player-count tier gives the total hourly price for the group in new Syrian pounds. Each VIP room has an editable hourly rate independent of group size.
- Guests choose a start time and either whole hours or open time. Open time ends when the guest leaves within business hours. Show no estimated total for open time.
- Staff handle reservation requests, changes and confirmations manually in WhatsApp without API integration. Keep tracking limited to menu views and WhatsApp clicks. Neither measures confirmed bookings.

### Menu and WhatsApp orders

- The existing Arabic and English menu has 30+ items including coffee, cold drinks, food, shisha, snacks and syrups with multiple mixes. The owner will provide the menu later.
- Photos are optional. Items can have variants such as sizes or flavors, different prices and optional extras.
- Use preset syrup recipes. The owner controls flavor combinations, limits and extra charges for syrups and shisha.
- Orders are for guests inside Void only. Exclude delivery and takeaway.
- Staff can manually mark an item sold out and make it available again. No stock quantities or inventory system.
- Guests choose items, variants, extras and quantities, review the order and open WhatsApp with a prepared message. The guest sends it and staff respond there. Opening WhatsApp does not prove an order was sent or accepted.
- Match WhatsApp messages to requests using a short order reference. Staff can adjust items and totals, then record payment when time permits.
- Keep unconfirmed requests for 24 hours. Confirmed orders may still be waiting for staff to record payment.
- Link purchase history to the guest’s phone number. Only authorized staff can view that history.

### Menu prices

- Guests see prices and order totals in new Syrian pounds (SYP).
- The owner wants an optional admin calculator to enter and save a USD price and convert it to new SYP using an exchange rate.
- The owner chooses the rounding increment. When the rate changes (new SYP per USD), preview the rounded prices for all USD items and publish them together after review. Leave fixed SYP prices unchanged. Use the same published prices for the menu, order review and WhatsApp message.

- Prepare the first catalog from the owner’s forthcoming menu and photos. Fetch current prices and availability on page load without live updates. Recheck the cart before sending. If pricing changed, display the revised total and require approval. Keep the cart for retry if the connection fails.

### In-house locations

Guests can scan a location QR code or select their location manually. Keep manual selection available from the general menu and when a code is missing or invalid.

### Guests and loyalty

- Guests can order without registering. They can join VOID Club themselves for loyalty benefits. Use phone numbers to link order history and to contact guests about gifts and offers. Collect only the birthday day and month.
- The owner sets the points rate. Award points per paid visit for gaming, menu purchases or both. Multiple orders during one visit count once. For a shared order, credit the person who ordered. Staff confirm whether a same-day return is a separate visit. Manual point adjustments after refunds require permission.
- The owner chooses rewards, the birthday gift and its validity period. Guests use their website profile to unsubscribe or request account deletion. Offer one optional subscription covering both gifts and offers. Ordering alone does not enroll anyone.
- Staff manually verify loyalty redemptions through the registered WhatsApp number. This is separate from signing in to the website.

### Hosting and release

- Launch with a $0 monthly budget and low expected traffic. Use Neon Free for PostgreSQL and PostHog’s free allowance for menu views and WhatsApp clicks. Rely on Neon’s included restore history. Revisit infrastructure only as usage or business needs change.
- The owner holds the accounts and the developer maintains them. Vercel Hobby is the preferred host, but [Vercel’s Hobby terms](https://vercel.com/legal/terms) exclude this commercial site. A compatible free host remains to be selected.
- Start with a private preview. Public launch is a separate decision.

### Member accounts

- Members sign up with a name, phone number and password. Birthday day and month are optional at signup. Members sign in with their phone number and password.
- Recover access with a manual reset link via the previously verified WhatsApp number.
- Show the points balance, subscription settings and deletion request control. Keep purchase history private to authorized staff.
- Staff verify the WhatsApp number before linking an existing membership. Members can request a reward in person or open WhatsApp from their profile. Both paths require manual verification before redemption.

### Dashboard and permissions

- The dashboard has exactly two roles for now, **Owner** and **Staff**. Each person has an individual login. New Staff accounts start with zero permissions. The owner has full access and can grant or revoke permissions separately for each staff account.
- Open the dashboard at order lookup by short reference for staff with order access. Menu editing includes prices. Order processing includes adjusting unpaid orders, recording payments and entering a paid sale after a request expires, with a duplicate check. Provide a quick action for paid gaming-only visits.
- Control sensitive actions separately. These include viewing purchase history, handling deletion requests, correcting paid orders, adjusting points and approving point transfers after identity checks. For example, a staff member may correct a paid order without being able to adjust points.
- Enforce permissions on the server for each protected operation and show only the permitted controls in the dashboard.

## After launch · Events and offers

### Events

- Announce leagues and other events. Choose individual or team competition per event. Show dates, game, rules and prizes where applicable. Staff can upload a standings image.
- Events can be free or have an entry fee paid at Void.
- Anyone can register through the website form without joining VOID Club. Collect player name, phone number and neighborhood only.
- Administrators can enable an optional WhatsApp message and edit its text. The website form records the entry independently of whether the guest sends the message. Staff manage a private entry list and check attendees in.

### Offers

- Support percentage discounts, fixed SYP discounts and bundles or free items. Set start and end dates, eligible purchases and repeat-claim rules separately for each offer.
- Welcome offers target new VOID Club members. The earlier 20% example is illustrative. No live promotion has been approved.
- Guests show the offer to staff and may use it together with a points reward.

## Proposed workflows for review

### Account recovery

- For a forgotten password, have the member message Void from their previously verified WhatsApp number. An authorized operator checks the sender and manually sends a short-lived, single-use reset link to that same number. The member sets their own password. Invalidate prior sessions after reset. See [OWASP password recovery guidance](https://cheatsheetseries.owasp.org/cheatsheets/Forgot_Password_Cheat_Sheet.html).
- If the number was never verified or is no longer accessible, refer the case to the owner or a staff member with recovery permission for an in-person check. Do not transfer points or grant access based on name and birthday alone. Leave the account unchanged if ownership cannot be established.

### Checkout and staff confirmation

1. Use one QR sticker per location. A stable link such as `/menu?spot=c03` for Couch 03 survives price changes. Let guests confirm or correct the location. A location code alone cannot establish physical presence.
2. Include the reference, location, items, options, quantities, notes and total in the prepared WhatsApp message.
3. When a message arrives, staff can mark the matching request received in one click. This keeps it past the 24-hour cutoff without marking it paid. If staff miss the cutoff, allow manual entry from WhatsApp after checking for duplicates.
4. Record the actual visit date and final amount even when staff enter payment later. Group purchases under the same visit. Allow a gaming-only visit to be recorded without a menu order. Award points once after payment.

### Checking the guest’s number

- **English.** Staff match the order reference in WhatsApp and check the sender’s number against the member record before linking a purchase. To redeem points, ask the guest to send a fresh one-time code shown by staff from the registered WhatsApp number. Check the incoming number and code before deducting points. The order reference identifies the order only.
- **العربية.** يطابق الموظف رقم الطلب في واتساب مع الطلب في لوحة الإدارة، ويتأكد أن رقم المرسل هو رقم العضو قبل ربط الطلب بحسابه. عند استبدال النقاط، يعرض الموظف رمزاً جديداً لمرة واحدة ويطلب من الزبون إرساله من رقم واتساب المسجّل. يتأكد الموظف من الرقم والرمز قبل خصم النقاط. رقم الطلب وحده لا يثبت ملكية الحساب.
- A mismatch should leave the purchase unlinked until resolved. Website profile access needs its own authentication. Never expose guest records through a phone-number lookup, public URLs, analytics or prerendered pages.

### Gifts and messages

Staff could use a private birthday list to send manual greetings and record gift redemption.

## Decisions still needed

1. Confirm free hosting, local access and photo storage. A custom domain can wait.
2. Review the proposed purchase history retention period. Decide what evidence is acceptable when a member loses the old number.
3. Review the source menu, brand assets and real lounge photos before preparing the initial catalog.

## Later review

- Consider bilingual search, category navigation and bulk price edits.
- When events launch, provide a text equivalent for standings images and keep contact and location details private.
