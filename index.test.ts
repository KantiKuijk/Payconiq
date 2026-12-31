import { generateKeyPairSync, sign } from "node:crypto";
import PayconiqProduct, {
  PayconiqInstore,
  PayconiqInvoice,
  PayconiqPredefined,
  PayconiqReceipt,
  type PayconiqEnvironment,
  type PayconiqJWK,
} from "./index.js";

test("fail on incorrect paymentId", () => {
  expect(() => new PayconiqProduct("tooShortPaymentId", apiKey)).toThrow("Invalid Payment id");
  expect(() => new PayconiqInstore("tooShortPaymentId", apiKey)).toThrow("Invalid Payment id");
  expect(() => new PayconiqPredefined("tooShortPaymentId", apiKey)).toThrow("Invalid Payment id");
  expect(() => new PayconiqInvoice("tooShortPaymentId", apiKey)).toThrow("Invalid Payment id");
  expect(() => new PayconiqReceipt("tooShortPaymentId", apiKey)).toThrow("Invalid Payment id");
});

const paymentId = "testPaymentIdpaymenTtesT";

test("fail on incorrect apiKey", () => {
  expect(() => new PayconiqInstore(paymentId, "tooShortAPIKey")).toThrow("Invalid API key");
  expect(() => new PayconiqPredefined(paymentId, "tooShortAPIKey")).toThrow("Invalid API key");
  expect(() => new PayconiqInvoice(paymentId, "tooShortAPIKey")).toThrow("Invalid API key");
  expect(() => new PayconiqReceipt(paymentId, "tooShortAPIKey")).toThrow("Invalid API key");
});

const apiKey = "APIkeytestAPIkeytestAPIkeytestAPIkey";

const pqInstore = new PayconiqInstore(paymentId, apiKey);
const pqPredefined = new PayconiqPredefined(paymentId, apiKey);
const pqInvoice = new PayconiqInvoice(paymentId, apiKey);
const pqReceipt = new PayconiqReceipt(paymentId, apiKey);
const pqInstoreExt = new PayconiqInstore(paymentId, apiKey, { environment: "EXT" });
const pqPredefinedExt = new PayconiqPredefined(paymentId, apiKey, { environment: "EXT" });
const pqInvoiceExt = new PayconiqInvoice(paymentId, apiKey, { environment: "EXT" });
const pqReceiptExt = new PayconiqReceipt(paymentId, apiKey, { environment: "EXT" });

test("make the correct instore URL", () => {
  expect(pqInstore.makePayment()).toBe(`https://pay.bancontact.net/t/1/${paymentId}`);
});
test("make the correct POS QR-code URL", () => {
  const posId = "testposid";
  expect(pqPredefined.makeQRcode(posId)).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Fl%2F1%2F${paymentId}%2F${posId}`,
  );
});
test("make the correct POS QR-code URL with options", () => {
  const posId = "testposid";
  expect(pqPredefined.makeQRcode(posId, { format: "SVG" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Fl%2F1%2F${paymentId}%2F${posId}&f=SVG`,
  );
  expect(pqPredefined.makeQRcode(posId, { size: "XL" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Fl%2F1%2F${paymentId}%2F${posId}&s=XL`,
  );
  expect(pqPredefined.makeQRcode(posId, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Fl%2F1%2F${paymentId}%2F${posId}&cl=black`,
  );
});
test("fail on invalid posId", () => {
  expect(() => pqPredefined.makeQRcode("tooLongPOSIdtooLongPOSIdtooLongPOSIdd")).toThrow("Invalid posId");
  expect(() => pqPredefined.makeQRcode("POSIdWithSpecialCharacter_")).toThrow("Invalid posId");
  expect(() => pqPredefined.makeQRcode("Service Center")).toThrow("Invalid posId");
  expect(() => pqPredefined.makeQRcode("Payconiq")).toThrow("Invalid posId");
});
test("don't fail on valid posId", () => {
  expect(() => pqPredefined.makeQRcode("servicecenter")).not.toThrow();
  expect(() => pqPredefined.makeQRcode("POS00001")).not.toThrow();
  expect(() => pqPredefined.makeQRcode("23455")).not.toThrow();
  expect(() => pqPredefined.makeQRcode("PAYCONIQ")).not.toThrow();
  expect(() => pqPredefined.makeQRcode("payconiq")).not.toThrow();
});

test("make the correct invoice URL", () => {
  expect(pqInvoice.makePayment({ amount: 24574 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=24574`);
  expect(pqInvoice.makePayment({ amount: 1254, reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&R=referenceXYZ`,
  );
  expect(pqInvoice.makePayment({ amount: 1254, description: "this is a description", reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&D=this+is+a+description&R=referenceXYZ`,
  );
  expect(pqInvoice.makePayment({ amount: "24574" })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=24574`);
  expect(pqInvoice.makePayment({ amount: "1254", reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&R=referenceXYZ`,
  );
  expect(
    pqInvoice.makePayment({ amount: "1254", description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1254&D=this+is+a+description&R=referenceXYZ`);
});
test("make the correct invoice QR-code URL", () => {
  expect(pqInvoice.makeQRcode({ amount: 24574 })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574`,
  );
  expect(pqInvoice.makeQRcode({ amount: 1254, reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ`,
  );
  expect(pqInvoice.makeQRcode({ amount: 1254, description: "this is a description", reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ`,
  );
  expect(pqInvoice.makeQRcode({ amount: "24574" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574`,
  );
  expect(pqInvoice.makeQRcode({ amount: "1254", reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ`,
  );
  expect(
    pqInvoice.makeQRcode({ amount: "1254", description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ`,
  );
});
test("make the correct invoice QR-code URL with options", () => {
  expect(pqInvoice.makeQRcode({ amount: 24574 }, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574&cl=black`,
  );
  expect(pqInvoice.makeQRcode({ amount: 1254, reference: "referenceXYZ" }, { color: "magenta", size: "S" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ&s=S&cl=magenta`,
  );
  expect(
    pqInvoice.makeQRcode(
      { amount: 1254, description: "this is a description", reference: "referenceXYZ" },
      { format: "PNG", size: "L" },
    ),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ&f=PNG&s=L`,
  );
  expect(pqInvoice.makeQRcode({ amount: "24574" }, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574&cl=black`,
  );
  expect(pqInvoice.makeQRcode({ amount: "1254", reference: "referenceXYZ" }, { color: "magenta", size: "S" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ&s=S&cl=magenta`,
  );
  expect(
    pqInvoice.makeQRcode(
      { amount: "1254", description: "this is a description", reference: "referenceXYZ" },
      { format: "PNG", size: "L" },
    ),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ&f=PNG&s=L`,
  );
});
test("fail on invalid invoice amount", () => {
  expect(() => pqInvoice.makePayment({ amount: "" })).toThrow("Invalid amount");
  expect(() => pqInvoice.makePayment({ amount: 0 })).toThrow("Invalid amount");
  expect(pqInvoice.makePayment({ amount: 1 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1`);
  expect(pqInvoice.makePayment({ amount: 999999 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=999999`);
  expect(() => pqInvoice.makePayment({ amount: 1000000, reference: "referenceXYZ" })).toThrow("Invalid amount");
  expect(() =>
    pqInvoice.makePayment({ amount: "foobar", description: "this is a description", reference: "referenceXYZ" }),
  ).toThrow("Invalid amount");
});

test("make the correct receipt URL", () => {
  expect(pqReceipt.makePayment({ amount: 24574 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=24574`);
  expect(pqReceipt.makePayment({ amount: 1254, reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&R=referenceXYZ`,
  );
  expect(pqReceipt.makePayment({ amount: 1254, description: "this is a description", reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&D=this+is+a+description&R=referenceXYZ`,
  );
  expect(pqReceipt.makePayment({ amount: "24574" })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=24574`);
  expect(pqReceipt.makePayment({ amount: "1254", reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&R=referenceXYZ`,
  );
  expect(
    pqReceipt.makePayment({ amount: "1254", description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1254&D=this+is+a+description&R=referenceXYZ`);
});
test("make the correct receipt QR-code URL", () => {
  expect(pqReceipt.makeQRcode({ amount: 24574 })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574`,
  );
  expect(pqReceipt.makeQRcode({ amount: 1254, reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ`,
  );
  expect(pqReceipt.makeQRcode({ amount: 1254, description: "this is a description", reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ`,
  );
  expect(pqReceipt.makeQRcode({ amount: "24574" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574`,
  );
  expect(pqReceipt.makeQRcode({ amount: "1254", reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ`,
  );
  expect(
    pqReceipt.makeQRcode({ amount: "1254", description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ`,
  );
});
test("make the correct receipt QR-code URL with options", () => {
  expect(pqReceipt.makeQRcode({ amount: 24574 }, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574&cl=black`,
  );
  expect(pqReceipt.makeQRcode({ amount: 1254, reference: "referenceXYZ" }, { color: "magenta", size: "S" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ&s=S&cl=magenta`,
  );
  expect(
    pqReceipt.makeQRcode(
      { amount: 1254, description: "this is a description", reference: "referenceXYZ" },
      { format: "PNG", size: "L" },
    ),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ&f=PNG&s=L`,
  );
  expect(pqReceipt.makeQRcode({ amount: "24574" }, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574&cl=black`,
  );
  expect(pqReceipt.makeQRcode({ amount: "1254", reference: "referenceXYZ" }, { color: "magenta", size: "S" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ&s=S&cl=magenta`,
  );
  expect(
    pqReceipt.makeQRcode(
      { amount: "1254", description: "this is a description", reference: "referenceXYZ" },
      { format: "PNG", size: "L" },
    ),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ&f=PNG&s=L`,
  );
});
test("fail on invalid receipt amount", () => {
  expect(() => pqReceipt.makePayment({ amount: "" })).toThrow("Invalid amount");
  expect(() => pqReceipt.makePayment({ amount: 0 })).toThrow("Invalid amount");
  expect(pqReceipt.makePayment({ amount: 1 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1`);
  expect(pqReceipt.makePayment({ amount: 999999 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=999999`);
  expect(() => pqReceipt.makePayment({ amount: 1000000, reference: "referenceXYZ" })).toThrow("Invalid amount");
  expect(() =>
    pqReceipt.makePayment({ amount: "foobar", description: "this is a description", reference: "referenceXYZ" }),
  ).toThrow("Invalid amount");
});

test("make the correct instore URL [EXT]", () => {
  expect(pqInstoreExt.makePayment()).toBe(`https://pay.bancontact.net/t/1/${paymentId}`);
});
test("make the correct POS QR-code URL [EXT]", () => {
  const posId = "testposid";
  expect(pqPredefinedExt.makeQRcode(posId)).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Fl%2F1%2F${paymentId}%2F${posId}`,
  );
});
test("make the correct POS QR-code URL with options [EXT]", () => {
  const posId = "testposid";
  expect(pqPredefinedExt.makeQRcode(posId, { format: "SVG" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Fl%2F1%2F${paymentId}%2F${posId}&f=SVG`,
  );
  expect(pqPredefinedExt.makeQRcode(posId, { size: "XL" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Fl%2F1%2F${paymentId}%2F${posId}&s=XL`,
  );
  expect(pqPredefinedExt.makeQRcode(posId, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Fl%2F1%2F${paymentId}%2F${posId}&cl=black`,
  );
});
test("fail on invalid posId [EXT]", () => {
  expect(() => pqPredefinedExt.makeQRcode("tooLongPOSIdtooLongPOSIdtooLongPOSIdd")).toThrow("Invalid posId");
  expect(() => pqPredefinedExt.makeQRcode("POSIdWithSpecialCharacter_")).toThrow("Invalid posId");
  expect(() => pqPredefinedExt.makeQRcode("Service Center")).toThrow("Invalid posId");
  expect(() => pqPredefinedExt.makeQRcode("Payconiq")).toThrow("Invalid posId");
});
test("don't fail on valid posId [EXT]", () => {
  expect(() => pqPredefinedExt.makeQRcode("servicecenter")).not.toThrow();
  expect(() => pqPredefinedExt.makeQRcode("POS00001")).not.toThrow();
  expect(() => pqPredefinedExt.makeQRcode("23455")).not.toThrow();
  expect(() => pqPredefinedExt.makeQRcode("PAYCONIQ")).not.toThrow();
  expect(() => pqPredefinedExt.makeQRcode("payconiq")).not.toThrow();
});

test("make the correct invoice URL [EXT]", () => {
  expect(pqInvoiceExt.makePayment({ amount: 24574 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=24574`);
  expect(pqInvoiceExt.makePayment({ amount: 1254, reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&R=referenceXYZ`,
  );
  expect(
    pqInvoiceExt.makePayment({ amount: 1254, description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1254&D=this+is+a+description&R=referenceXYZ`);
  expect(pqInvoiceExt.makePayment({ amount: "24574" })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=24574`);
  expect(pqInvoiceExt.makePayment({ amount: "1254", reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&R=referenceXYZ`,
  );
  expect(
    pqInvoiceExt.makePayment({ amount: "1254", description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1254&D=this+is+a+description&R=referenceXYZ`);
});
test("make the correct invoice QR-code URL [EXT]", () => {
  expect(pqInvoiceExt.makeQRcode({ amount: 24574 })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574`,
  );
  expect(pqInvoiceExt.makeQRcode({ amount: 1254, reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ`,
  );
  expect(
    pqInvoiceExt.makeQRcode({ amount: 1254, description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ`,
  );
  expect(pqInvoiceExt.makeQRcode({ amount: "24574" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574`,
  );
  expect(pqInvoiceExt.makeQRcode({ amount: "1254", reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ`,
  );
  expect(
    pqInvoiceExt.makeQRcode({ amount: "1254", description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ`,
  );
});
test("make the correct invoice QR-code URL with options [EXT]", () => {
  expect(pqInvoiceExt.makeQRcode({ amount: 24574 }, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574&cl=black`,
  );
  expect(pqInvoiceExt.makeQRcode({ amount: 1254, reference: "referenceXYZ" }, { color: "magenta", size: "S" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ&s=S&cl=magenta`,
  );
  expect(
    pqInvoiceExt.makeQRcode(
      { amount: 1254, description: "this is a description", reference: "referenceXYZ" },
      { format: "PNG", size: "L" },
    ),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ&f=PNG&s=L`,
  );
  expect(pqInvoiceExt.makeQRcode({ amount: "24574" }, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574&cl=black`,
  );
  expect(pqInvoiceExt.makeQRcode({ amount: "1254", reference: "referenceXYZ" }, { color: "magenta", size: "S" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ&s=S&cl=magenta`,
  );
  expect(
    pqInvoiceExt.makeQRcode(
      { amount: "1254", description: "this is a description", reference: "referenceXYZ" },
      { format: "PNG", size: "L" },
    ),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ&f=PNG&s=L`,
  );
});
test("fail on invalid invoice amount [EXT]", () => {
  expect(() => pqInvoiceExt.makePayment({ amount: "" })).toThrow("Invalid amount");
  expect(() => pqInvoiceExt.makePayment({ amount: 0 })).toThrow("Invalid amount");
  expect(pqInvoiceExt.makePayment({ amount: 1 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1`);
  expect(pqInvoiceExt.makePayment({ amount: 999999 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=999999`);
  expect(() => pqInvoiceExt.makePayment({ amount: 1000000, reference: "referenceXYZ" })).toThrow("Invalid amount");
  expect(() =>
    pqInvoiceExt.makePayment({ amount: "foobar", description: "this is a description", reference: "referenceXYZ" }),
  ).toThrow("Invalid amount");
});

test("make the correct receipt URL [EXT]", () => {
  expect(pqReceiptExt.makePayment({ amount: 24574 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=24574`);
  expect(pqReceiptExt.makePayment({ amount: 1254, reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&R=referenceXYZ`,
  );
  expect(
    pqReceiptExt.makePayment({ amount: 1254, description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1254&D=this+is+a+description&R=referenceXYZ`);
  expect(pqReceiptExt.makePayment({ amount: "24574" })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=24574`);
  expect(pqReceiptExt.makePayment({ amount: "1254", reference: "referenceXYZ" })).toBe(
    `https://pay.bancontact.net/t/1/${paymentId}?A=1254&R=referenceXYZ`,
  );
  expect(
    pqReceiptExt.makePayment({ amount: "1254", description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1254&D=this+is+a+description&R=referenceXYZ`);
});
test("make the correct receipt QR-code URL [EXT]", () => {
  expect(pqReceiptExt.makeQRcode({ amount: 24574 })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574`,
  );
  expect(pqReceiptExt.makeQRcode({ amount: 1254, reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ`,
  );
  expect(
    pqReceiptExt.makeQRcode({ amount: 1254, description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ`,
  );
  expect(pqReceiptExt.makeQRcode({ amount: "24574" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574`,
  );
  expect(pqReceiptExt.makeQRcode({ amount: "1254", reference: "referenceXYZ" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ`,
  );
  expect(
    pqReceiptExt.makeQRcode({ amount: "1254", description: "this is a description", reference: "referenceXYZ" }),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ`,
  );
});
test("make the correct receipt QR-code URL with options [EXT]", () => {
  expect(pqReceiptExt.makeQRcode({ amount: 24574 }, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574&cl=black`,
  );
  expect(pqReceiptExt.makeQRcode({ amount: 1254, reference: "referenceXYZ" }, { color: "magenta", size: "S" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ&s=S&cl=magenta`,
  );
  expect(
    pqReceiptExt.makeQRcode(
      { amount: 1254, description: "this is a description", reference: "referenceXYZ" },
      { format: "PNG", size: "L" },
    ),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ&f=PNG&s=L`,
  );
  expect(pqReceiptExt.makeQRcode({ amount: "24574" }, { color: "black" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D24574&cl=black`,
  );
  expect(pqReceiptExt.makeQRcode({ amount: "1254", reference: "referenceXYZ" }, { color: "magenta", size: "S" })).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26R%3DreferenceXYZ&s=S&cl=magenta`,
  );
  expect(
    pqReceiptExt.makeQRcode(
      { amount: "1254", description: "this is a description", reference: "referenceXYZ" },
      { format: "PNG", size: "L" },
    ),
  ).toBe(
    `https://qrcodegenerator.api.bancontact.net/qrcode?c=https%3A%2F%2Fpay.bancontact.net%2Ft%2F1%2F${paymentId}%3FA%3D1254%26D%3Dthis%2Bis%2Ba%2Bdescription%26R%3DreferenceXYZ&f=PNG&s=L`,
  );
});
test("fail on invalid receipt amount [EXT]", () => {
  expect(() => pqReceiptExt.makePayment({ amount: "" })).toThrow("Invalid amount");
  expect(() => pqReceiptExt.makePayment({ amount: 0 })).toThrow("Invalid amount");
  expect(pqReceiptExt.makePayment({ amount: 1 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=1`);
  expect(pqReceiptExt.makePayment({ amount: 999999 })).toBe(`https://pay.bancontact.net/t/1/${paymentId}?A=999999`);
  expect(() => pqReceiptExt.makePayment({ amount: 1000000, reference: "referenceXYZ" })).toThrow("Invalid amount");
  expect(() =>
    pqReceiptExt.makePayment({ amount: "foobar", description: "this is a description", reference: "referenceXYZ" }),
  ).toThrow("Invalid amount");
});

describe.each<PayconiqEnvironment>(["PROD", "EXT"])("callback verification [%s]", (environment) => {
  const HOUR = 3600 * 1000;
  const callbackURL = "https://example.com/callback";
  const body = JSON.stringify({ paymentId: "abc", amount: 100 });
  const { privateKey, publicKey } = generateKeyPairSync("ec", { namedCurve: "P-256" });
  const makeJWK = (kid: string) =>
    ({ ...publicKey.export({ format: "jwk" }), use: "sig", alg: "ES256", kid }) as unknown as PayconiqJWK;
  const originalFetch = globalThis.fetch;
  let servedKeys: PayconiqJWK[];
  let fetchCount: number;

  const makeSignature = ({
    kid = "es-1",
    path = callbackURL,
    iat = Date.now(),
    sub = paymentId,
    iss = "Payconiq",
  } = {}) => {
    const header = {
      typ: "jose+json",
      alg: "ES256",
      kid,
      crit: ["sub", "iss", "iat", "jti", "path"].map((name) => `https://payconiq.com/${name}`),
      "https://payconiq.com/sub": sub,
      "https://payconiq.com/iss": iss,
      "https://payconiq.com/iat": new Date(iat).toISOString(),
      "https://payconiq.com/jti": "jti",
      "https://payconiq.com/path": path,
    };
    const protectedHeader = Buffer.from(JSON.stringify(header)).toString("base64url");
    const signature = sign("sha256", Buffer.from(`${protectedHeader}.${Buffer.from(body).toString("base64url")}`), {
      key: privateKey,
      dsaEncoding: "ieee-p1363",
    });
    return `${protectedHeader}..${signature.toString("base64url")}`;
  };
  const makeProduct = (url?: string | null) =>
    new PayconiqInvoice(paymentId, apiKey, { environment, callbackURL: url });

  beforeEach(async () => {
    servedKeys = [makeJWK("es-1")];
    globalThis.fetch = (async () => {
      fetchCount++;
      return new Response(JSON.stringify({ keys: servedKeys }));
    }) as typeof fetch;
    // the cache is shared between instances, so start every test with an expired one
    await makeProduct().fetchJWKS({ JWKS: [], lastFetch: 0 });
    fetchCount = 0;
  });
  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  test("accept a valid callback and fetch the JWKS only once", async () => {
    const product = makeProduct(callbackURL);
    for (let i = 0; i < 3; i++) await expect(product.verify(makeSignature(), body)).resolves.toBe(true);
    expect(fetchCount).toBe(1);
  });
  test("use a preloaded JWKS without fetching", async () => {
    const product = makeProduct(callbackURL);
    await product.fetchJWKS({ JWKS: [makeJWK("es-1")] });
    await expect(product.verify(makeSignature(), body)).resolves.toBe(true);
    expect(fetchCount).toBe(0);
  });
  test("refetch when the JWKS is too old, forced or misses the key", async () => {
    const product = makeProduct(callbackURL);
    await product.fetchJWKS({ JWKS: [makeJWK("es-1")], lastFetch: Date.now() - 13 * HOUR });
    await product.verify(makeSignature(), body);
    expect(fetchCount).toBe(1);
    await product.fetchJWKS({ force: true });
    expect(fetchCount).toBe(2);
    servedKeys = [makeJWK("es-2")];
    await expect(product.verify(makeSignature({ kid: "es-2" }), body)).resolves.toBe(true);
    expect(fetchCount).toBe(3);
    await expect(product.verify(makeSignature({ kid: "es-3" }), body)).rejects.toThrow("Missing kid");
  });
  test("keep retrying after a failed JWKS fetch", async () => {
    const product = makeProduct(callbackURL);
    const workingFetch = globalThis.fetch;
    globalThis.fetch = (async () => {
      throw new Error("offline");
    }) as typeof fetch;
    await expect(product.fetchJWKS()).rejects.toThrow("offline");
    globalThis.fetch = workingFetch;
    await product.fetchJWKS();
    expect(fetchCount).toBe(1);
  });
  test("check the callbackURL unless null is given", async () => {
    const signature = makeSignature({ path: "https://example.com/other" });
    await expect(makeProduct(callbackURL).verify(signature, body)).rejects.toThrow("Invalid path");
    await expect(makeProduct().verify(signature, body)).rejects.toThrow("Missing callbackURL");
    await expect(makeProduct(null).verify(signature, body, { callbackURL })).rejects.toThrow("Invalid path");
    await expect(makeProduct(null).verify(signature, body)).resolves.toBe(true);
    await expect(makeProduct().verify(signature, body, { callbackURL: null })).resolves.toBe(true);
    await expect(makeProduct(callbackURL).verify(signature, body, { callbackURL: null })).resolves.toBe(true);
  });
  test("check the issuer case-insensitively", async () => {
    const product = makeProduct(callbackURL);
    await expect(product.verify(makeSignature({ iss: "payconiq" }), body)).resolves.toBe(true);
    await expect(product.verify(makeSignature({ iss: "other" }), body)).rejects.toThrow("Invalid issuer");
  });
  test("reject a tampered body or wrong subject", async () => {
    const product = makeProduct(callbackURL);
    await expect(product.verify(makeSignature(), body.replace("100", "999"))).rejects.toThrow("Failed verfication");
    await expect(product.verify(makeSignature({ sub: "other" }), body)).rejects.toThrow("Invalid subject");
  });
  test("accept retried callbacks for 24 hours, but not older or future ones", async () => {
    const product = makeProduct(callbackURL);
    const now = Date.now();
    const verifyAt = (iat: number, maxAgeMs?: number) =>
      product.verify(makeSignature({ iat }), body, { now, maxAgeMs });
    await expect(verifyAt(now - 24 * HOUR)).resolves.toBe(true);
    await expect(verifyAt(now - 26 * HOUR)).rejects.toThrow("Invalid issued at");
    await expect(verifyAt(now + 1000)).rejects.toThrow("Invalid issued at");
    await expect(verifyAt(now - HOUR, 5000)).rejects.toThrow("Invalid issued at");
  });
});

describe.each<[PayconiqEnvironment, string]>([
  ["PROD", "https://merchant.api.bancontact.net"],
  ["EXT", "https://merchant.api.preprod.bancontact.net"],
])("get payment [%s]", (environment, host) => {
  const id = "abcdefghijklmnopqrstuvw=";
  const originalFetch = globalThis.fetch;
  let requests: { url: string; init?: RequestInit }[];
  const respondWith = (status: number, json: unknown) => {
    globalThis.fetch = (async (url: string, init?: RequestInit) => {
      requests.push({ url, init });
      return new Response(JSON.stringify(json), { status });
    }) as typeof fetch;
  };

  beforeEach(() => {
    requests = [];
  });
  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  test("return the payment for every product", async () => {
    const payment = { paymentId: id, status: "SUCCEEDED", amount: 100 };
    respondWith(200, payment);
    for (const Product of [PayconiqInstore, PayconiqPredefined, PayconiqInvoice, PayconiqReceipt]) {
      await expect(new Product(paymentId, apiKey, { environment }).getPayment(id)).resolves.toEqual(payment);
    }
    expect(requests).toHaveLength(4);
    for (const { url, init } of requests) {
      expect(url).toBe(`${host}/v3/payments/abcdefghijklmnopqrstuvw%3D`);
      expect(init?.method ?? "GET").toBe("GET");
      expect(new Headers(init?.headers).get("Authorization")).toBe(`Bearer ${apiKey}`);
    }
  });
  test("throw on an error response", async () => {
    respondWith(404, { code: "PAYMENT_NOT_FOUND", message: "not found", traceId: "trace", spanId: "span" });
    await expect(new PayconiqInvoice(paymentId, apiKey, { environment }).getPayment(id)).rejects.toThrow(
      "Error 404 getting payment: not found (trace)",
    );
  });
  test("throw a readable error on a gateway or non-JSON response", async () => {
    const product = new PayconiqInvoice(paymentId, apiKey, { environment });
    respondWith(401, { status: 401, error: "Unauthorized", requestId: "request" });
    await expect(product.getPayment(id)).rejects.toThrow("Error 401 getting payment: Unauthorized (request)");
    globalThis.fetch = (async () => new Response("<html>", { status: 503 })) as typeof fetch;
    await expect(product.getPayment(id)).rejects.toThrow("Error 503 getting payment: unknown error (no trace id)");
  });
  test("fail on an invalid paymentId without a request", async () => {
    respondWith(200, {});
    await expect(new PayconiqInvoice(paymentId, apiKey, { environment }).getPayment("tooShort")).rejects.toThrow(
      "Invalid paymentId",
    );
    expect(requests).toHaveLength(0);
  });
});

describe("create and cancel payment", () => {
  const product = new PayconiqPredefined(paymentId, apiKey, { environment: "EXT" });
  const cancelLink = "https://merchant.api.preprod.bancontact.net/v3/payments/abc";
  const originalFetch = globalThis.fetch;
  const respondWith = (status: number, body: string | null) => {
    globalThis.fetch = (async () => new Response(body, { status })) as typeof fetch;
  };
  afterAll(() => {
    globalThis.fetch = originalFetch;
  });

  test("return on success", async () => {
    respondWith(201, JSON.stringify({ paymentId: "abc" }));
    await expect(product.makePayment("POS1", 100)).resolves.toEqual({ paymentId: "abc" });
    respondWith(204, null);
    await expect(product.cancelPayment(cancelLink)).resolves.toBe(true);
  });
  test.each([
    [422, JSON.stringify({ code: "X", message: "not possible", traceId: "trace" }), "not possible (trace)"],
    [401, JSON.stringify({ status: 401, error: "Unauthorized", requestId: "request" }), "Unauthorized (request)"],
    [503, "<html>", "unknown error (no trace id)"],
  ])("throw a readable error on a %i response", async (status, body, expected) => {
    respondWith(status, body);
    await expect(product.makePayment("POS1", 100)).rejects.toThrow(`Error ${status} creating payment: ${expected}`);
    await expect(product.cancelPayment(cancelLink)).rejects.toThrow(`Error ${status} deleting payment: ${expected}`);
  });
});
