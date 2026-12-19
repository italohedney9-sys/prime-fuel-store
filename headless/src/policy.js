// Shipping & Returns text: one source for the storefront and the prebuilt page (/shipping-returns/).
// Google Merchant Center carries the same rules. Change both together.
const CONTACT = 'https://checkout.primefuelstore.net/contact';
export const POLICY_PATH = '/shipping-returns/';
export const POLICY_TITLE = 'Shipping & Returns';
export const RETURNS_SHORT = '7-day returns on defective items';
export const POLICY_META = 'PRIME FUEL ships to the United States. Delivery in about 7 days, free shipping over $40 and 7-day returns on defective items.';
export const POLICY_HTML = `
    <section class="block page-top policy">
      <h1 class="page-title">Shipping &amp; Returns</h1>
      <h2>Shipping</h2>
      <ul>
        <li>We ship to addresses in the <b>United States</b>.</li>
        <li>Orders are delivered in <b>about 7 days</b>.</li>
        <li><b>Free standard shipping</b> on orders over $40. Orders under $40 ship for $4.99.</li>
        <li>You get an email when your order ships.</li>
      </ul>
      <h2>Returns</h2>
      <ul>
        <li>We accept returns of <b>defective items</b>. Request yours within <b>7 days of delivery</b>.</li>
        <li><b>We pay the return shipping</b> on defective items.</li>
        <li>Items must be returned new and unused.</li>
        <li>We don't accept returns for a change of mind or size, and we don't offer exchanges. Please check the size options before you order.</li>
        <li>To start a return, <a href="${CONTACT}">contact us</a> with your order number and a photo of the defect, and we'll reply with the next steps.</li>
      </ul>
      <p class="muted small">Orders placed on or before December 18, 2026 keep our previous policy: you can request a return within 7 days of delivery.</p>
      <h2>Questions</h2>
      <p>Reach us any time through our <a href="${CONTACT}">contact page</a>.</p>
      <a class="btn" href="/#/shop">Back to shop</a>
    </section>`;
