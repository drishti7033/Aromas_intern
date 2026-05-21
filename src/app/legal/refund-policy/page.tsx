import React from 'react';

export default function RefundPolicy() {
    return (
        <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
            <h1 className="text-4xl font-black text-gray-900 tracking-tight mb-2">
                Cancellation & Refund Policy
            </h1>

            <p className="text-sm text-gray-400 font-medium mb-8">
                Last updated on 31-01-2026
            </p>

            <div className="prose prose-gray max-w-none text-gray-700 bg-white p-8 rounded-2xl shadow-sm border border-gray-100 space-y-6">

                <p>
                    H2 Canteen believes in helping its customers as far as possible,
                    and has therefore a liberal cancellation policy.
                    Under this policy:
                </p>

                <ul className="list-disc pl-6 space-y-4">

                    <li>
                        Cancellations will be considered only if the request is made
                        immediately after placing the order. However, the cancellation
                        request may not be entertained if the orders have been
                        communicated to the vendors/merchants and they have initiated
                        the process of shipping them.
                    </li>

                    <li>
                        H2 Canteen does not accept cancellation requests for
                        perishable items like flowers, eatables etc.
                        However, refund/replacement can be made if the customer
                        establishes that the quality of product delivered is not good.
                    </li>

                    <li>
                        In case of receipt of damaged or defective items please report
                        the same to our Customer Service team. The request will,
                        however, be entertained once the merchant has checked and
                        determined the same at his own end.
                        This should be reported within 7 Days days of receipt of the
                        products.
                    </li>

                    <li>
                        In case you feel that the product received is not as shown on
                        the site or as per your expectations, you must bring it to
                        the notice of our customer service within 7 Days days of
                        receiving the product. The Customer Service Team after looking
                        into your complaint will take an appropriate decision.
                    </li>

                    <li>
                        In case of complaints regarding products that come with a
                        warranty from manufacturers, please refer the issue to them.
                    </li>

                    <li>
                        In case of any Refunds approved by H2 Canteen, it’ll take
                        6-8 Days days for the refund to be processed to the end
                        customer.
                    </li>

                </ul>

                <div className="pt-6 border-t border-gray-100">
                    <h2 className="text-xl font-bold text-gray-900 mb-4">
                        Contact Us
                    </h2>

                    <p>
                        If you have any questions about our Cancellation & Refund
                        Policy, please contact us:
                    </p>

                    <ul className="list-disc pl-6 space-y-2 mt-3">
                        <li>
                            Contact Details:
                            {" "}
                            <a
                                href="tel:+919892820940"
                                className="text-gray-900 font-semibold hover:text-green-700 transition-colors"
                            >
                                +91-9702041318
                            </a>
                        </li>

                        <li>
                            Email:
                            {" "}
                            <a
                                href="mailto:a62966325@gmail.com"
                                className="text-green-700 hover:underline"
                            >
                                a62966325@gmail.com
                            </a>
                        </li>
                    </ul>
                </div>

            </div>
        </div>
    );
}