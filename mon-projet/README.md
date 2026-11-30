# ACR Car Rental

ACR Car Rental's website is built with React, Vite, Tailwind CSS, React Router and lucide-react. The `/payment` page sends a payment request through a static form service; it does not collect card details or process payments. The Request a Quote form uses the Express API and Resend to send confirmation emails.

## Run the frontend

```sh
npm install
npm run dev
```

Create a production build with `npm run build`, or run the project linter with `npm run lint`.

## Configure quote requests

1. Copy `server/.env.example` to `server/.env`. Set `RESEND_API_KEY` from your Resend dashboard and set `MAIL_FROM` to a sender address on a domain verified with Resend. Keep the API key only in the server environment.
2. Set `AGENCY_EMAIL=info@acr.gr` and `ALLOWED_ORIGINS` to the exact origins serving the website. The sample includes localhost Vite ports `5173` and `5174`.
3. Install and start the API:

   ```sh
   npm --prefix server install
   npm --prefix server start
   ```

4. The frontend reads `VITE_API_URL` from its environment. In development it defaults to `http://localhost:4242`; for production builds, set `VITE_API_URL` to the public API origin before building and deployment.
5. Verify the sender domain and DNS records in Resend before testing delivery. The quote endpoint generates and stores reservation numbers on the server, sends the customer confirmation and agency notification, rate-limits submissions, and filters the hidden honeypot field.

The sample environment also has optional legacy Stripe settings for the separate payment API; they are not required for quote requests.

## Configure payment requests

The payment request form uses FormSubmit's AJAX endpoint for `info@acr.gr`. To use another form provider, update `PAYMENT_REQUEST_ENDPOINT` in `src/components/payment/PaymentRequestForm.jsx`. FormSubmit may require confirming the recipient address the first time the form is submitted. The browser sends the request directly to the configured form service; no payment API or card data is involved.

## Testing checklist

- Submit the quote form with required fields missing and confirm client-side validation.
- Submit valid details and confirm a reservation number in the `ACR-YYYYMMDD-XXXX` format.
- Confirm both the agency notification and customer email arrive, including the reservation number and request summary.
- Test an invalid email, an unavailable API/Resend service, and verify the existing failure message.
- Submit a filled honeypot and verify no email is sent; verify repeated requests are rate limited.
- Submit the payment request form and verify its form-service success and failure states.

## Go-live checklist

- Verify the sender domain and set the production Resend API key and sender address on the server.
- Set `ALLOWED_ORIGINS` to the real website origin(s), without broad wildcards.
- Set the production `VITE_API_URL` before building the frontend.
- Serve the website and API over HTTPS.
