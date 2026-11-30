function OrderSummary({ details, amount }) {
  return (
    <section className="payment-info-card" aria-labelledby="payment-order-heading">
      <h2 id="payment-order-heading">Order Summary</h2>
      <dl className="payment-order-summary">
        <div>
          <dt>Reservation number</dt>
          <dd>{details.reservationNumber}</dd>
        </div>
        <div>
          <dt>Name</dt>
          <dd>{details.customerName}</dd>
        </div>
        <div>
          <dt>Amount</dt>
          <dd className="payment-order-amount">€{Number(amount).toFixed(2)}</dd>
        </div>
        <div>
          <dt>Delivery date</dt>
          <dd>{details.deliveryDate}</dd>
        </div>
      </dl>
    </section>
  )
}

export default OrderSummary
