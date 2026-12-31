# Payconiq (now Bancontact Pro)

## **Node.js implementation for interacting with the Bancontact Pro API, formerly the Payconiq V3 API**

> **Looking for Bancontact Pro, Bancontact Pay or Wero?** You are in the right place. Payconiq was rebranded to Bancontact in Belgium, this package just kept its original name. See [Payconiq or Bancontact?](#payconiq-or-bancontact)

> _Disclaimer: this is not an official package from Bancontact Company (formerly Bancontact Payconiq Company) or any affiliated entities or subsidiaries. This is my own implementation following the [API Docs](https://docs.bancontactpro.com). In no way do I make any guarantees that this code is valid, safe, or well-written. That being said, I wrote this code for my own use, and if you want to use it in your project(s), you're free to do so in accordance to the license._

Bancontact Pro, formerly Payconiq, is a Belgian digital payment provider with different products. This package aims to have a simpler way of using its [Payment API V3](https://docs.bancontactpro.com/apis/merchant-payment.openapi).

## Payconiq or Bancontact?

The Payconiq brand has been [decommissioned in Belgium](https://docs.bancontactpro.com/guides/general/payloadurlupdate) and replaced by Bancontact. It is still the same service and the same V3 API, only the names and URLs have changed. This package uses the new URLs, but everything inside of it is still named `Payconiq…`, so that existing code keeps working.

These are the names you can come across:

| Name               | What it is                                                                                   |
| ------------------ | -------------------------------------------------------------------------------------------- |
| **Payconiq**       | The old brand name, and the name used throughout this package                                |
| **Bancontact Pro** | The current name of the service for merchants: the account, portal and API this package uses |
| **Bancontact Pay** | The app your customers pay with                                                              |
| **Wero**           | A European payment brand, whose payments Bancontact Pro accepts as well                      |

And this is how the classes in this package relate to the current Bancontact Pro products:

| This package         | Bancontact Pro product                                                                |
| -------------------- | ------------------------------------------------------------------------------------- |
| `PayconiqPredefined` | [Static QR Code](https://docs.bancontactpro.com/guides/instore/staticqr052025v4)      |
| `PayconiqReceipt`    | [On a Receipt](https://docs.bancontactpro.com/guides/instore/receipt052025v4)         |
| `PayconiqInvoice`    | [On an Invoice](https://docs.bancontactpro.com/guides/invoice/invoice052025v4)        |
| `PayconiqInstore`    | The sticker without a fixed amount, which has no guide of its own in the current docs |

Some things to keep in mind:

- **The Payconiq name isn't gone everywhere.** Bancontact itself still uses it in the signature of its callbacks, e.g. in the `https://payconiq.com/iat` header. This is expected, so don't replace it.
- **Use `Bancontact` towards your customers**, since that is what they will see in their app. Bancontact has [brand guidelines](https://docs.bancontactpro.com/guides/general/gettingstarted052025v4) for this.
- **Old QR-codes and links may no longer work.** Versions before 0.4.2 of this package generated links to `payconiq.com`. According to Bancontact, printed QR-codes with those links were only guaranteed to work until 15 June 2026, so generate and print them again.

In the rest of this document, Payconiq and Bancontact mean the same thing.

### Preamble

This package is in no way feature-complete. I needed to use the (then) Payconiq API for a project and decided to make a node package out of it for my own enjoyment. Thus the roadmap and (planned) features are mostly decided by my needs. That being said, I do try to make the use and implementation general enough such that it can be used in any project. I also more than welcome feature requests or pull requests.

### Requirements

- `Node.js 18+` because this package aims to have 0 dependencies, thus native fetch is needed.
- `TypeScript 4.7+` for ESM support, of course use of TypeScript is optional. When you do use it, you also need `@types/node`.
- This package is ESM only, so use `import` instead of `require`.
- A Bancontact Pro account, which gives you a Product Profile ID (PPID) and an API key per product. See [Getting Started](https://docs.bancontactpro.com/guides/general/gettingstarted052025v4), also for how to request a test account.

### Installation

Install using npm:

```console
npm install payconiq
```

## Usage

### Making a payment link and QR-code

```typescript
import { PayconiqReceipt } from "payconiq";

// Every product has its own class, here the receipt product is used
const payconiqReceipt = new PayconiqReceipt("yourProductProfileId", "yourVerySecretAPIKey", {
  callbackURL: "https://example.com/payconiq/callback",
  environment: "EXT", // the test environment, leave it out for production
});

// deeplink
const paymentURL = payconiqReceipt.makePayment({
  amount: 1234, // in cents, so €12.34
  description: "products from us",
  reference: "myOwnReference",
});

// QR-code, either from the payment info or from the deeplink
const qrURL1 = payconiqReceipt.makeQRcode({ amount: 1234, reference: "myOwnReference" });
const qrURL2 = payconiqReceipt.makeQRcode(paymentURL, { format: "SVG" });
```

### Starting a payment on a static QR-code

```typescript
import { PayconiqPredefined } from "payconiq";

const payconiqPredefined = new PayconiqPredefined("yourProductProfileId", "yourVerySecretAPIKey");

// print this QR-code once for your point of sale
const stickerURL = payconiqPredefined.makeQRcode("POS00001", { size: "XL" });

// then start a payment on it, which the customer can pay by scanning that QR-code
const payment = await payconiqPredefined.makePayment("POS00001", 1234, {
  description: "products from us",
  reference: "myOwnReference",
});

// follow it up, or cancel it
const { status } = await payconiqPredefined.getPayment(payment.paymentId);
if (status === "PENDING") await payconiqPredefined.cancelPayment(payment);
```

### Handling a callback

```typescript
import { PayconiqCallbackVerificationError, type PayconiqCallbackBody, type PayconiqReceipt } from "payconiq";

// returns the HTTP status code to respond with
async function handleCallback(product: PayconiqReceipt, signature: string, rawBody: string) {
  try {
    // signature is the `signature` header of the request, rawBody the unparsed body
    await product.verify(signature, rawBody);
    const payment = JSON.parse(rawBody) as PayconiqCallbackBody;
    if (payment.status === "SUCCEEDED") {
      // mark payment.reference as paid, if you haven't already done so
    }
    return 200;
  } catch (error) {
    // the callback itself is wrong, so do not trust it
    if (error instanceof PayconiqCallbackVerificationError) return 403;
    // something else went wrong, with a 500 the callback will be sent again
    return 500;
  }
}
```

# Reference

## Quick Overview

For every implemented product (instore, predefined, invoice, receipt) there is a class exported: `PayconiqInstore`, `PayconiqPredefined`, `PayconiqInvoice`, and `PayconiqReceipt`. Since they all need an API key in their constructor **_it should only be used in the backend_**.

## Common Across Products

All product classes have common or at least similar elements.

### Constructor

The constructor parameters are the same for all product classes:

- `ppid` _(string)_ .:. the Product Profile ID (24 characters) given by Payconiq. This identifies your product, not a single payment.
- `apiKey` _(string)_ .:. the API key (36 characters) given by Payconiq. Every product has its own.
- `productOptions` .:. an object with some optional keys:
  - `callbackURL` _(string | null)_ .:. your callbackURL used to check the critical header `path` of requests, so it must be exactly the URL Payconiq calls. This does not tell Payconiq where to send its callbacks: that is configured in your Payconiq profile, or given as `callbackUrl` to `makePayment` of `PayconiqPredefined`. Use `null` to explicitly skip checking this critical header.
  - `defQRCodeOpts` _(object)_ .:. if you want to set defaults for generated QR-codes.
  - `environment` _(`"PROD"` or `"EXT"`)_ .:. for use of the external or production environment, default is `"PROD"`. `"EXT"` is the test environment, which Bancontact now calls [pre-production or PREPROD](https://docs.bancontactpro.com/guides/general/gettingstarted052025v4) and needs its own `ppid` and `apiKey`. It is used for calls to the API and for verifying callbacks. The generated links and QR-codes are the same in both environments.

The constructor throws an assertion error when the `ppid` or `apiKey` don't have the correct length.

### Methods

Every product has the same basic set of methods. However, their exact use may differ, mostly in being synchronous or asynchronous and its arguments. `PayconiqInstore` is the exception to the rule by not having a `makeQRcode` method at all.

**`makePayment(…)`** .:. depends on the product where it either registers the payment with the Payconiq servers (`PayconiqPredefined`) or only generates a URL-string identifying a payment (all others).

**`makeQRcode(…[, QRCodeOpts])`** .:. will return a URL-string of the QR-code. The given `QRCodeOpts` will overwrite the ones in the constructor, and use the constructor ones when omitted.

> Everywhere a Payconiq QR-code is generated, an object to customize it can be passed in. This object can contain any of the following entries, all of them being optional but overwriting the defaults set in the constructor for that function call. Payconiq should default to the first value for every option: a small magenta png.
>
> - `format` .:. _`"PNG"`, or `"SVG"`_
> - `size` .:. _`"S"` (180x180), `"M"` (250x250), `"L"` (400x400), `"XL"` (800x800)_, only applies to `"PNG"`
> - `color` .:. _`"magenta"` or `"black"`_, no longer mentioned in the current Bancontact docs

**`verify(signature, body[, verifyOpts])`** .:. is used to verify an incoming request from Payconiq servers to your callbackURL. It is asynchronous: the promise resolves to `true` when the callback is valid and rejects with an error when it is not, it never resolves to `false`. The `body` must be the raw request body as a string, since parsing and re-stringifying it can break the signature. Eventhough this method is shared among all product classes, the verification checks for `ppid` and thus should be used on the corresponding instance. The `verifyOpts` parameter is an object with following optional keys:

- `callbackURL` _(string | null)_ .:. your callbackURL used to check the critical header `path` of requests. Use `null` to explicitly skip checking this critical header. If not given, the one given to the constructor is used. However, skipping the use in both constructor and method will result in a runtime error unless one of the two is explicitly set to `null` to skip the check altogether.
- `now` _(number)_ .:. the timestamp to be used to compare against for the critical header `iat`, in milliseconds since epoch
- `maxAgeMs` _(number)_ .:. the maximum allowable time difference with the critical header `iat` when `iat` is earlier than `now`, default is 25 hours. Payconiq retries unanswered callbacks for up to 24 hours with the original `iat`, so a lower value can reject genuine retries. The same callback can thus arrive (and be verified) more than once, so make sure your handler ignores repeats. A hard limit of 100ms is set when `now` is earlier than `iat`.

**`getPayment(paymentId)`** .:. asynchronously gets the current [details of a payment](https://docs.bancontactpro.com/apis/merchant-payment.openapi/merchant-endpoints/merchant-get-payment) in object form, among which its `status`. The `paymentId` is the one identifying a single payment (24 characters), as found in a callback or in the response from `makePayment` of `PayconiqPredefined`, so not the `ppid`. The `status` is one of the [payment statuses](#payment-statuses). It throws an error when unsuccessful. Use this as a fallback for when a callback doesn't arrive or can't be verified.

**`fetchJWKS({force, JWKS, lastFetch})`** .:. (re)fetches the JWKS from Payconiq servers. Force (re)fetching by setting `force` to `true`. If you fetched the JWKS seperately, you can pass it in as `JWKS` and set its fetch time with `lastFetch`.

### Payment Statuses

These are the possible values of `status`, in both callbacks and payment details. Once a payment has a [final status](https://docs.bancontactpro.com/guides/general/errorsandstatuses052025), it will not change again.

| Status                             | Final | Meaning                                                               |
| ---------------------------------- | ----- | --------------------------------------------------------------------- |
| `PENDING`                          | no    | The payment is created                                                |
| `IDENTIFIED`                       | no    | The customer has scanned the QR-code or opened the link               |
| `AUTHORIZED`                       | no    | The customer has confirmed the payment and the bank authorized it     |
| `PENDING_MERCHANT_ACKNOWLEDGEMENT` | no    | The payment waits for you to acknowledge it, only when VOID is active |
| `SUCCEEDED`                        | yes   | The payment is completed, this is the only one that means **paid**    |
| `AUTHORIZATION_FAILED`             | yes   | The bank refused the payment                                          |
| `FAILED`                           | yes   | Something went wrong during the payment                               |
| `CANCELLED`                        | yes   | The payment is cancelled by the customer or by you                    |
| `EXPIRED`                          | yes   | The payment was not completed in time                                 |
| `VOIDED`                           | yes   | The payment is voided after confirmation, only when VOID is active    |

### Errors

- Invalid input, like an amount that is too high, throws an `AssertionError` before anything is sent.
- `getPayment`, and `makePayment` and `cancelPayment` of `PayconiqPredefined`, throw an `Error` when Payconiq refuses the request. Its message contains the HTTP status code, the reason and an id you can give to Bancontact support, e.g. `Error 404 getting payment: … (traceId)`.
- `verify` throws a `PayconiqCallbackVerificationError` when a callback can't be trusted, with the reason in its `message`. Its `category` is the first word of that message in uppercase, e.g. `"INVALID"`. Other errors are possible too, for example when the JWKS can't be fetched.

| Message                                | Likely cause                                                                     |
| -------------------------------------- | -------------------------------------------------------------------------------- |
| `Incorrect compact detached signature` | The `signature` header is incomplete or malformed                                |
| `Invalid header`                       | The signature doesn't contain all the expected headers                           |
| `Unsupported type` or `algorithm`      | The signature isn't of the kind Payconiq uses                                    |
| `Invalid issuer`                       | The callback isn't from Payconiq                                                 |
| `Invalid subject`                      | The callback is for another product, so for another `ppid`                       |
| `Missing callbackURL`                  | No `callbackURL` was given to the constructor nor to `verify`                    |
| `Invalid path`                         | The `callbackURL` is not exactly the URL Payconiq called                         |
| `Invalid issued at`                    | The callback is older than `maxAgeMs`, or your server's clock is behind          |
| `Missing kid`                          | The signing key is unknown, check whether you use the correct `environment`      |
| `Failed verfication`                   | The signature doesn't match the body, make sure to use the raw and unparsed body |

### Callback Retries

Payconiq [retries a callback](https://docs.bancontactpro.com/guides/general/callback052025) for up to 24 hours when it gets no response within 15 seconds, or a `429`, `500`, `503`, `504` or `509` status code. It stops when it gets a `200`. A retry is identical to the original request, including its signature. So respond with a `200` once you have processed a callback (or already had), and with e.g. a `500` when something went wrong on your side and you want it to be sent again.

### JWKS Handling

The JWKS is lazily fetched and cached. So the first `verify` call will check if there is a JWKS in the cache. If not or if they are too old or if `force` is set to `true`, they will be fetched and cached for later used. This can lengthen a (first) `verify` call. To expedite a `verify` call and alleviate it from having to (re)fetch JWKS, you can fetch them beforehand using the `fetchJWKS` method. The JWKS cache is shared among all products of the same environment, thus manually setting JWKS will also overwrite it for all other products using the same environment (although I am not completely sure when you would want different JWKS for products in the same environment).

## Product classes

Currently four products are partly implemented. Since Payconiq can't always make up their minds on how to call them (and that was before the rebranding), I chose to use `PayconiqInstore`, `PayconiqPredefined`, `PayconiqInvoice`, and `PayconiqReceipt`. See [Payconiq or Bancontact?](#payconiq-or-bancontact) for their current names.

Payment amounts are always given in (euro)cents _(integer)_.

Payconiq only allows `"EUR"` as currency but relevant methods still include it for completeness.

### PayconiqInstore

Also referred to as ECR sticker or just sticker.

#### General info

This product is just a fixed QR-code pointing to the merchant. The client inputs the payment amount. I have not found a way to make a link to get the QR-code containing the deeplink. So there is no `makeQRcode` method. Although I haven't been able to test it, Payconiq devs assured me these payments also trigger a callback.

#### Methods

**`makePayment()`** .:. Returns the URL-string that can be used as a deeplink.

### PayconiqPredefined

Now called Static QR Code, also referred to as Static QR Sticker or Pre-defined sticker.

#### General info

This product is based on a Point-Of-Sale id (posId), which identifies a cash register or similar, and can handle 1 payment at a time, but many consecutive ones. When the payment is made, it is only valid for 2 minutes. Making a new payment for a `posId` invalidates the one that was still active.

#### Methods

A `posId` consists of 1 to 36 characters, where the characters can be numbers or letters. Letters can be uppercase or lowercase but _cannot_ be a mix of lowercase and uppercase (ask me how I know).

**`makePOSURL(posId)`** .:. Returns a URL-string of the given `posId`.

**`makeQRcode(posId, qrCodeOpts)`** .:. Returns the URL-string of the QR-code for the given `posId`.

**`makePayment(posId, amount, extra)`** .:. Given a posId, an amount and other extra info, it will asynchronously create a payment for that posId, returning the [response body](https://docs.bancontactpro.com/apis/merchant-payment.openapi/merchant-endpoints/create_static_qr_payment) in object form. `extra` is an object with optional properties (`callbackUrl`, `currency`, `description`, `reference`, `bulkId`, `shopId`, `shopName`) as described in [the Bancontact docs](https://docs.bancontactpro.com/apis/merchant-payment.openapi/merchant-endpoints/create_static_qr_payment).

**`validatePaymentInfo(info)`** .:. Throws assertion errors when the info for a payment seems to be invalid. The `info` is an object with the `posId`, the `amount` and the properties of `extra`. This is already done by `makePayment`. The `amount` can be from 1 to 999999 (euro)cents, the `description` can have up to 140 characters, `reference` and `bulkId` up to 35, and `shopId` and `shopName` up to 36.

**`cancelPayment(bodyOrCancelLink)`** _experimental_ .:. Given the response from `makePayment` or the cancel link itself, it will cancel the payment and return true, or error when unsuccessful. Only payments that are `PENDING` or `IDENTIFIED` can be cancelled. Only pass in a cancel link you got from Payconiq, since your API key is sent to it. This method is untested and behaviour will change.

### PayconiqReceipt

Now called On a Receipt.

#### General info

A receipt is uniquely defined by three things: the `amount`, the `description` and the `reference`. Trying to make a second distinct receipt with those three things the same, will refer to the same receipt for Payconiq. The `amount` cannot exceed 999999 (euro)cents. The `description` and `reference` are (optional) strings with a length of maximum 35 characters. The `description` will be displayed to the customer, the `reference` can be used for your own internal reference. Eventhough the `reference` won't be made visible in the user's UI, it cannot contain sensitive data since it will be included in the URL. An object containing `amount` and the optional `description` and `reference` is herein refered to as `receiptInfo`.

The API key is only used by `getPayment`, but it is always needed in the constructor.

#### Methods

**`assertReceiptInfo(receiptInfo)`** .:. Throws assertion errors when the `receiptInfo` seems to be invalid.

**`makePayment(receiptInfo)`** .:. Synchronously returns a URL-string for the given `receiptInfo` that can be used as a deeplink.

**`makeQRcode(receiptInfoOrPaymentURL, qrCodeOpts)`** .:. Synchronously returns the URL-string of the QR-code for the given `receiptInfo` or from a URL-string (deeplink) like the one returned from `makePayment`.

### PayconiqInvoice

Now called On an Invoice.

#### General info

> Bancontact [no longer offers this product directly](https://docs.bancontactpro.com/guides/invoice/invoice052025v4), only through its partners.

An invoice is uniquely defined by three things: the `amount`, the `description` and the `reference`. Trying to make a second distinct invoice with those three things the same will refer to the same invoice for Payconiq. The `amount` cannot exceed 999999 (euro)cents. The `description` and `reference` are (optional) strings with a length of maximum 35 characters. The `description` will be displayed to the customer, the `reference` can be used for your own internal reference. Eventhough the `reference` won't be made visible in the user's UI, it cannot contain sensitive data since it will be included in the URL. An object containing `amount` and the optional `description` and `reference` is herein refered to as `invoiceInfo`.

The API key is only used by `getPayment`, but it is always needed in the constructor. I guess if you really only need `makePayment` and `makeQRcode` methods in a front-end, you could supply it with a bogus API key.

#### Methods

**`assertInvoiceInfo(invoiceInfo)`** .:. Throws assertion errors when the `invoiceInfo` seems to be invalid.

**`makePayment(invoiceInfo)`** .:. Synchronously returns a URL-string for the given `invoiceInfo` that can be used as a deeplink.

**`makeQRcode(invoiceInfoOrPaymentURL, qrCodeOpts)`** .:. Synchronously returns the URL-string of the QR-code for the given `invoiceInfo` or from a URL-string (deeplink) like the one returned from `makePayment`.

## Utility and Others

For your convenience an object mapping the product names (`"instore"`, `"predefined"`, `"invoice"`, `"receipt"`) to their classes (`PayconiqInstore`, `PayconiqPredefined`, `PayconiqInvoice`, `PayconiqReceipt`) is exported as `PayconiqProducts`. The class they are all based on, `PayconiqProduct`, is the default export. Similarly two generic types are exported: `PayconiqProductTypeToClass` and `PayconiqProductTypeToInstance` mapping the same product names to their respective class types and instance types.

Every product gets a `verifier` that is either of the class `PayconiqVerify` or `PayconiqVerifyEXT` depending on the environment. You can also use these on their own, for example when you only need to verify callbacks. Use `null` as `product` to skip checking which product the callback is for:

```typescript
import { PayconiqVerify } from "payconiq";

const verifier = new PayconiqVerify({ callbackURL: "https://example.com/payconiq/callback", product: null });
await verifier.verifyCallback(signature, rawBody); // same parameters as `verify`
```

A few request and response body types are exported, their names should be self-explanatory: `PayconiqResponseError`, `PayconiqCallbackBody`, `PayconiqPOSRequestBody`, `PayconiqPOSResponseBody`, `PayconiqPOSCallbackBody`, `PayconiqPaymentDetails`, and `PayconiqJOSEHeader` with subtypes `PayconiqDebtor`, `PayconiqCreditor`, `PayconiqLinks`.

Most parameter types are exported as well: `PayconiqEnvironment`, `PayconiqQRCodeFormat`, `PayconiqQRCodeSize`, `PayconiqQRCodeColor`, `PayconiqQRCodeOptions`, `PayconiqReceiptOrInvoiceInfo`, `PayconiqJWK`, `PayconiqJWKS`, `PayconiqJWKSbyKid`, `PayconiqStatusCode`, `PayconiqProductType`, `PayconiqProductOptions`, and `PayconiqCallbackVerificationErrorCategories`.

## Missing Features

This package does not include any features for partner integration or the following products: On a Display (formerly Terminal & Display), Online Sales (formerly Custom Online and App2App), and Top Up. This package cannot do payout reconciliation or help with refund services. The supported products are only partly so, in that they miss features for getting a payment list or refunding.

## License

[GPL-3.0](LICENSE)
