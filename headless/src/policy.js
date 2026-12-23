// Shipping & Returns text: one source for the storefront and the prebuilt page (/shipping-returns/).
// Google Merchant Center carries the same rules. Change both together.
const CONTACT = 'https://checkout.primefuelstore.net/contact';
export const POLICY_PATH = '/shipping-returns/';
export const POLICY_TITLE = 'Shipping & Returns';
export const RETURNS_SHORT = '30-day returns';
export const POLICY_META = 'PRIME FUEL ships to the United States. Delivery in about 7 days, free shipping over $39 and 30-day returns.';
export const POLICY_HTML = `
    <section class="block page-top policy">
      <h1 class="page-title">Shipping &amp; Returns</h1>
      <h2>Shipping</h2>
      <ul>
        <li>We ship to addresses in the <b>United States</b>.</li>
        <li>Orders are delivered in <b>about 7 days</b>.</li>
        <li><b>Free standard shipping</b> on orders of $39 or more. Orders under $39 ship for $4.99.</li>
        <li>You get an email when your order ships.</li>
      </ul>
      <h2>Returns</h2>
      <ul>
        <li>Changed your mind? You can return any item within <b>30 days of delivery</b> for a refund to your original payment method.</li>
        <li>Items must be returned new and unused, in their original packaging.</li>
        <li><b>Defective or wrong item?</b> We pay the return shipping. For other returns, return shipping is paid by the customer.</li>
        <li>We don't offer exchanges: return the item and place a new order.</li>
        <li>To start a return, <a href="${CONTACT}">contact us</a> with your order number (and a photo if the item is defective), and we'll reply with the next steps.</li>
      </ul>
      <h2>Questions</h2>
      <p>Reach us any time through our <a href="${CONTACT}">contact page</a>.</p>
      <a class="btn" href="/#/shop">Back to shop</a>
    </section>`;
