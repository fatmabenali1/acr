function HowItWorksCard() {
  return (
    <section className="payment-info-card" aria-labelledby="payment-how-heading">
      <h2 id="payment-how-heading">How it works</h2>
      <ol className="payment-security-list payment-how-list">
        <li><span>1.</span><span>Enter the reservation number and amount shown in your quote.</span></li>
        <li><span>2.</span><span>Complete payment securely with Stripe.</span></li>
        <li><span>3.</span><span>Your receipt will be sent by e-mail after payment succeeds.</span></li>
      </ol>
    </section>
  )
}

export default HowItWorksCard
