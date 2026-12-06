export type LegalBlock =
  | { type: 'p'; text: string }
  | { type: 'h3'; text: string }
  | { type: 'ul'; items: string[] }
  | { type: 'pLink'; before: string; linkText: string; to: string; after?: string }
  | {
      type: 'contact'
      lines: { label?: string; value: string; href?: string }[]
    }

export type LegalSection = {
  title: string
  blocks: LegalBlock[]
}

export const LEGAL_LAST_UPDATED = '4 December 2026'

export const LEGAL_ENTITY =
  'Omaru Farm Pty Ltd as trustee for Omaru Family Trust (ABN 14 425 178 796)'

/* ────────────────────────────────────────────────────────────
   PRIVACY POLICY
──────────────────────────────────────────────────────────── */
export const PRIVACY_SECTIONS: LegalSection[] = [
  {
    title: '1. Introduction',
    blocks: [
      {
        type: 'p',
        text: `${LEGAL_ENTITY}, trading as Omaru Farm (“Omaru Farm”, “we”, “us” or “our”), respects your privacy and is committed to protecting your personal information.`,
      },
      {
        type: 'p',
        text: 'This Privacy Policy explains how we collect, hold, use, disclose and protect personal information in connection with our website, www.omarufarms.com.au, and our business operations, including:',
      },
      {
        type: 'ul',
        items: [
          'Omaru Farm Store',
          'Café Omaru',
          'Omaru Farm Stay',
          'Holiday accommodation',
          'Online shopping and customer accounts',
          'Reservations, functions and special events',
        ],
      },
      {
        type: 'p',
        text: 'We are committed to responsible privacy practices consistent with the Privacy Act 1988 (Cth), the Australian Privacy Principles (APPs), the Spam Act 2003 (Cth) and other applicable Australian legislation.',
      },
    ],
  },
  {
    title: '2. Personal Information We Collect',
    blocks: [
      {
        type: 'p',
        text: 'Depending on your interactions with our business, we may collect and hold:',
      },
      {
        type: 'ul',
        items: [
          'Full name',
          'Email address and telephone number',
          'Billing and delivery addresses',
          'Customer account information',
          'Order and purchase history',
          'Accommodation and café reservation details',
          'Guest numbers and arrival and departure dates',
          'Payment and transaction records',
          'Dietary requirements and special requests',
          'Customer feedback, enquiries and correspondence',
          'IP addresses, device information and website usage information',
          'Marketing preferences and consent records',
        ],
      },
      {
        type: 'p',
        text: 'Where dietary requirements or other information constitute sensitive or health information, we will collect such information only where reasonably necessary and with your consent, unless otherwise permitted or required by law.',
      },
    ],
  },
  {
    title: '3. How We Collect Personal Information',
    blocks: [
      {
        type: 'p',
        text: 'We may collect personal information directly from you when you:',
      },
      {
        type: 'ul',
        items: [
          'Browse or use our website.',
          'Create a customer account.',
          'Purchase products from our online store.',
          'Make an accommodation or café reservation.',
          'Subscribe to newsletters or promotional communications.',
          'Contact us by telephone, email, social media or online forms.',
          'Attend functions, events or promotional activities.',
          'Provide feedback or make a complaint.',
        ],
      },
      {
        type: 'p',
        text: 'We may also receive information from third-party accommodation platforms, payment providers, reservation systems and other service providers involved in delivering our services.',
      },
    ],
  },
  {
    title: '4. Anonymous Enquiries',
    blocks: [
      {
        type: 'p',
        text: 'Where reasonably practicable, you may make general enquiries without identifying yourself or by using a pseudonym.',
      },
      {
        type: 'p',
        text: 'However, certain personal information is necessary to process orders, arrange deliveries, confirm reservations and provide particular services.',
      },
      {
        type: 'p',
        text: 'If you choose not to provide the required information, we may be unable to fulfil your order or provide the requested service.',
      },
    ],
  },
  {
    title: '5. How We Use Personal Information',
    blocks: [
      {
        type: 'p',
        text: 'We collect, hold and use personal information for purposes including:',
      },
      {
        type: 'ul',
        items: [
          'Processing online purchases and payments.',
          'Preparing and delivering customer orders.',
          'Managing accommodation and café reservations.',
          'Confirming bookings and communicating arrival instructions.',
          'Processing deposits, refunds and cancellations.',
          'Maintaining customer accounts.',
          'Providing customer service and responding to enquiries.',
          'Managing dietary requirements and special requests.',
          'Improving our website, products and services.',
          'Sending promotional communications with appropriate consent.',
          'Preventing fraud and protecting our business and customers.',
          'Managing complaints and resolving disputes.',
          'Complying with legal, accounting, taxation and regulatory obligations.',
        ],
      },
      {
        type: 'p',
        text: 'We will not use personal information for unrelated purposes unless permitted by law or with your consent where required.',
      },
    ],
  },
  {
    title: '6. Online Payments',
    blocks: [
      {
        type: 'p',
        text: 'Online payments may be processed through third-party payment service providers.',
      },
      {
        type: 'p',
        text: 'Payment information is handled in accordance with the relevant payment provider’s privacy and security arrangements.',
      },
      {
        type: 'p',
        text: 'We take reasonable precautions to protect payment and transaction information.',
      },
      {
        type: 'p',
        text: 'Customers should not provide full credit card or debit card details through ordinary email, text messages or unsecured communication channels.',
      },
    ],
  },
  {
    title: '7. Customer Accounts and Login Services',
    blocks: [
      {
        type: 'p',
        text: 'Our website may allow customers to create accounts to manage orders, reservations and personal details.',
      },
      {
        type: 'p',
        text: 'Customers are responsible for maintaining the confidentiality of their login credentials and notifying us of suspected unauthorised access.',
      },
      {
        type: 'p',
        text: 'Where third-party authentication services, including Google or Apple sign-in, are available, relevant information may also be processed under the respective provider’s privacy policy.',
      },
    ],
  },
  {
    title: '8. Disclosure of Personal Information',
    blocks: [
      { type: 'p', text: 'We do not sell or rent personal information.' },
      {
        type: 'p',
        text: 'We may disclose relevant personal information to service providers where necessary to operate our business and deliver our services, including:',
      },
      {
        type: 'ul',
        items: [
          'Payment processing providers',
          'Australia Post and other delivery companies',
          'Accommodation booking platforms',
          'Reservation and calendar management systems',
          'Website developers and hosting providers',
          'Information technology and security providers',
          'Email and SMS communication providers',
          'Website analytics and marketing service providers',
          'Accountants, insurers and legal advisers',
          'Government and regulatory authorities where authorised or required by law',
        ],
      },
      {
        type: 'p',
        text: 'We take reasonable steps to ensure that personal information disclosed to service providers is handled appropriately.',
      },
    ],
  },
  {
    title: '9. Accommodation and Café Reservations',
    blocks: [
      {
        type: 'p',
        text: 'Personal information provided when making a reservation may be used to manage your booking, confirm payments, communicate arrival instructions, accommodate special requirements and provide customer support.',
      },
      {
        type: 'p',
        text: 'Reservations made through external platforms, including Airbnb and Booking.com, may also be subject to the respective platform’s privacy policies.',
      },
      {
        type: 'p',
        text: 'Information about guests may be retained where reasonably necessary for business records, dispute resolution, safety and legal compliance.',
      },
    ],
  },
  {
    title: '10. Cookies and Website Analytics',
    blocks: [
      {
        type: 'p',
        text: 'Our website may use cookies and similar technologies to support website functionality and improve customer experience.',
      },
      { type: 'p', text: 'These technologies may be used to:' },
      {
        type: 'ul',
        items: [
          'Maintain shopping carts.',
          'Remember customer preferences.',
          'Support account login functionality.',
          'Analyse website traffic.',
          'Improve website performance.',
          'Measure advertising and promotional effectiveness.',
          'Support website security.',
        ],
      },
      {
        type: 'p',
        text: 'Customers may manage or disable cookies through their browser settings or available website privacy controls.',
      },
      {
        type: 'p',
        text: 'Disabling certain cookies may affect the functionality of our online store, customer accounts or reservation systems.',
      },
    ],
  },
  {
    title: '11. Marketing and Promotional Communications',
    blocks: [
      {
        type: 'p',
        text: 'In accordance with the Spam Act 2003, we will send commercial electronic communications only where we have the required consent or are otherwise permitted by law.',
      },
      { type: 'p', text: 'Marketing communications may include:' },
      {
        type: 'ul',
        items: [
          'Farm Store products and special offers',
          'Café Omaru promotions and menus',
          'Seasonal events and buffets',
          'Accommodation offers',
          'New products and services',
          'News and updates from Omaru Farm',
        ],
      },
      {
        type: 'p',
        text: 'Our marketing communications will identify the sender, provide appropriate contact information and include an accessible unsubscribe option.',
      },
      {
        type: 'p',
        text: 'You may withdraw your marketing consent at any time by using the unsubscribe facility or contacting us directly.',
      },
      {
        type: 'p',
        text: 'Unsubscribe requests will be actioned within five working days.',
      },
      {
        type: 'p',
        text: 'Unsubscribing from promotional communications will not prevent us from sending essential non-promotional messages concerning existing purchases, reservations or transactions.',
      },
    ],
  },
  {
    title: '12. Storage and Security of Personal Information',
    blocks: [
      {
        type: 'p',
        text: 'Personal information may be held in electronic systems, business records, email communications, reservation platforms and secure third-party systems.',
      },
      {
        type: 'p',
        text: 'We take reasonable technical, physical and administrative measures to protect personal information against:',
      },
      {
        type: 'ul',
        items: [
          'Unauthorised access',
          'Misuse and interference',
          'Loss or theft',
          'Unauthorised modification',
          'Unauthorised disclosure',
        ],
      },
      {
        type: 'p',
        text: 'Access to personal information is restricted to authorised persons and service providers who require it for legitimate business purposes.',
      },
      {
        type: 'p',
        text: 'Although reasonable precautions are taken, no electronic storage or internet transmission system can be guaranteed to be completely secure.',
      },
    ],
  },
  {
    title: '13. Retention and Disposal of Personal Information',
    blocks: [
      {
        type: 'p',
        text: 'We retain personal information for as long as reasonably necessary to provide our services, maintain business records, resolve disputes and meet legal, taxation and regulatory requirements.',
      },
      {
        type: 'p',
        text: 'When personal information is no longer required, we take reasonable steps to securely destroy or de-identify it, unless retention is required or authorised by law.',
      },
    ],
  },
  {
    title: '14. Overseas Disclosure and Data Storage',
    blocks: [
      {
        type: 'p',
        text: 'Some third-party technology, website hosting, payment processing, reservation and communication providers may operate or store information outside Australia.',
      },
      {
        type: 'p',
        text: 'Where personal information is disclosed to overseas recipients, we will take reasonable steps to protect that information in accordance with applicable Australian privacy requirements.',
      },
      {
        type: 'p',
        text: 'Customers may contact us for further information regarding overseas recipients and data storage arrangements.',
      },
    ],
  },
  {
    title: '15. Automated Systems',
    blocks: [
      {
        type: 'p',
        text: 'Our website may use automated systems to process orders, display accommodation availability, calculate prices, confirm reservations and send customer notifications.',
      },
      {
        type: 'p',
        text: 'Customers who have concerns about an automated transaction or booking outcome may contact us to request assistance or a manual review.',
      },
      {
        type: 'p',
        text: 'Where automated decision-making activities are subject to additional disclosure requirements under Australian privacy legislation, we will provide the required information in this Privacy Policy.',
      },
    ],
  },
  {
    title: '16. Accessing and Correcting Personal Information',
    blocks: [
      {
        type: 'p',
        text: 'You may contact us to request access to personal information we hold about you or request correction of inaccurate, incomplete or outdated information.',
      },
      { type: 'p', text: 'You may also request:' },
      {
        type: 'ul',
        items: [
          'Updates to your contact details.',
          'Closure of your customer account.',
          'Withdrawal of marketing consent.',
          'Deletion of information that is no longer reasonably required, subject to applicable legal obligations.',
        ],
      },
      {
        type: 'p',
        text: 'We may request reasonable identification to verify your identity before providing access or making changes.',
      },
      {
        type: 'p',
        text: 'We aim to respond to access and correction requests within 30 days.',
      },
      {
        type: 'p',
        text: 'Where access or correction is refused, we will provide reasons and information about available complaint options, where required by law.',
      },
    ],
  },
  {
    title: '17. Children’s Privacy',
    blocks: [
      {
        type: 'p',
        text: 'Our online purchasing and reservation services are intended primarily for adults.',
      },
      {
        type: 'p',
        text: 'We do not knowingly collect personal information directly from children without appropriate parental or guardian consent, except where permitted by law.',
      },
      {
        type: 'p',
        text: 'Parents and guardians may provide relevant information about children when making family accommodation bookings, café reservations or other arrangements.',
      },
    ],
  },
  {
    title: '18. Third-Party Websites',
    blocks: [
      {
        type: 'p',
        text: 'Our website may contain links to external websites, social media platforms, payment services and accommodation booking platforms.',
      },
      {
        type: 'p',
        text: 'These services operate under their own privacy policies.',
      },
      {
        type: 'p',
        text: 'We encourage customers to review the relevant third-party privacy policies before providing personal information.',
      },
    ],
  },
  {
    title: '19. Data Breaches',
    blocks: [
      {
        type: 'p',
        text: 'If we become aware of a suspected or confirmed data breach involving personal information, we will take reasonable steps to investigate, contain and address the incident.',
      },
      {
        type: 'p',
        text: 'Where required under the Privacy Act 1988 and the Notifiable Data Breaches Scheme, we will assess the breach and notify affected individuals and the Office of the Australian Information Commissioner.',
      },
    ],
  },
  {
    title: '20. Privacy Enquiries and Complaints',
    blocks: [
      {
        type: 'p',
        text: 'If you believe your personal information has been mishandled or that we have breached applicable privacy legislation or the Australian Privacy Principles, please contact us using the details below.',
      },
      { type: 'p', text: 'We will:' },
      {
        type: 'ul',
        items: [
          'Acknowledge your complaint.',
          'Investigate the circumstances.',
          'Request further information where necessary.',
          'Take appropriate corrective action where required.',
          'Aim to provide a response within 30 days.',
        ],
      },
      {
        type: 'p',
        text: 'If you are dissatisfied with our response, you may contact the Office of the Australian Information Commissioner, where the matter falls within its jurisdiction.',
      },
      {
        type: 'contact',
        lines: [
          { value: 'Office of the Australian Information Commissioner (OAIC)' },
          { label: 'Website', value: 'www.oaic.gov.au', href: 'https://www.oaic.gov.au' },
          { label: 'Telephone', value: '1300 363 992', href: 'tel:1300363992' },
        ],
      },
    ],
  },
  {
    title: '21. Changes to This Privacy Policy',
    blocks: [
      {
        type: 'p',
        text: 'We may update this Privacy Policy from time to time to reflect changes in our business operations, website functionality, service providers or legal requirements.',
      },
      {
        type: 'p',
        text: 'The latest version will be available on our website, together with the date of revision.',
      },
      {
        type: 'p',
        text: 'A copy of this Privacy Policy is available free of charge upon request.',
      },
    ],
  },
  {
    title: '22. Contact Us',
    blocks: [
      {
        type: 'p',
        text: 'For privacy enquiries, access requests, corrections, marketing preferences or complaints, please contact:',
      },
      {
        type: 'contact',
        lines: [
          { value: 'Omaru Farm Pty Ltd as trustee for Omaru Family Trust' },
          { label: 'ABN', value: '14 425 178 796' },
          { label: 'Address', value: '776 Ventnor Road, Phillip Island, Victoria, Australia' },
          { label: 'Telephone', value: '0427 558 536', href: 'tel:+61427558536' },
          { label: 'Email', value: 'omarufarmcafe@gmail.com', href: 'mailto:omarufarmcafe@gmail.com' },
          { label: 'Website', value: 'www.omarufarms.com.au', href: 'https://www.omarufarms.com.au' },
        ],
      },
      {
        type: 'p',
        text: 'Omaru Farm values your trust and is committed to protecting your personal information and respecting your privacy.',
      },
    ],
  },
]

/* ────────────────────────────────────────────────────────────
   TERMS OF USE & CONDITIONS
──────────────────────────────────────────────────────────── */
export const TERMS_SECTIONS: LegalSection[] = [
  {
    title: '1. Introduction',
    blocks: [
      {
        type: 'p',
        text: 'Welcome to Omaru Farm. These Terms of Use and Conditions govern your use of www.omarufarms.com.au, including online purchases, accommodation reservations, café bookings and other services offered through our website.',
      },
      {
        type: 'p',
        text: `Throughout these terms, “Omaru Farm”, “we”, “us” and “our” refer to ${LEGAL_ENTITY}, trading as Omaru Farm, operating Omaru Farm Store, Café Omaru, Farm Stay and associated holiday accommodation.`,
      },
      {
        type: 'p',
        text: 'By using our website, placing an order or making a reservation, you agree to the applicable terms and conditions.',
      },
    ],
  },
  {
    title: '2. Use of Our Website',
    blocks: [
      { type: 'p', text: 'By using our website, you agree to:' },
      {
        type: 'ul',
        items: [
          'Provide accurate and complete personal, contact and booking information.',
          'Use the website only for lawful purposes.',
          'Not engage in fraudulent or unauthorised transactions.',
          'Not interfere with the operation or security of the website.',
          'Not reproduce or misuse our website content without permission.',
        ],
      },
      {
        type: 'p',
        text: 'We may restrict access to the website where there is reasonable evidence of fraudulent activity, misuse or a serious breach of these terms.',
      },
    ],
  },
  {
    title: '3. Products and Availability',
    blocks: [
      {
        type: 'p',
        text: 'All products offered through the Omaru Farm Store are subject to availability.',
      },
      {
        type: 'p',
        text: 'As many of our products are farm-grown, handmade or produced in small batches, slight variations in colour, appearance, texture and taste may occur.',
      },
      {
        type: 'p',
        text: 'Product photographs are provided for illustrative purposes. Packaging and presentation may vary without materially changing the product purchased.',
      },
      {
        type: 'p',
        text: 'If an ordered product becomes unavailable, we will contact you to arrange a suitable replacement with your consent or provide a refund for the unavailable item.',
      },
    ],
  },
  {
    title: '4. Pricing and Payments',
    blocks: [
      {
        type: 'ul',
        items: [
          'All prices are displayed in Australian Dollars (AUD) and include GST where applicable.',
          'Prices may change without notice for future purchases and reservations.',
          'Applicable fees and the total amount payable will be displayed before checkout.',
          'Orders and reservations are subject to confirmation and applicable payment requirements.',
          'Promotional offers are subject to their advertised conditions and availability.',
        ],
      },
      {
        type: 'p',
        text: 'Payments must be made using the payment methods available on our website.',
      },
    ],
  },
  {
    title: '5. Shipping and Delivery',
    blocks: [
      {
        type: 'p',
        text: 'Omaru Farm offers free shipping on eligible online orders, subject to the delivery conditions displayed at checkout.',
      },
      {
        type: 'ul',
        items: [
          'Orders are dispatched using Australia Post or another suitable delivery provider.',
          'Delivery timeframes are estimates and may vary depending on location, public holidays and courier operations.',
          'Customers are responsible for providing accurate delivery information.',
          'Certain products may be unavailable for delivery to particular locations due to perishability or interstate biosecurity restrictions.',
          'Local pickup may be available.',
        ],
      },
      {
        type: 'p',
        text: 'If your order is delayed, lost or damaged during transit, please contact us so we can investigate and arrange an appropriate resolution.',
      },
    ],
  },
  {
    title: '6. Returns, Refunds and Exchanges',
    blocks: [
      {
        type: 'p',
        text: 'Due to the nature of our food products, we generally do not accept returns or offer refunds for change-of-mind purchases.',
      },
      {
        type: 'p',
        text: 'If you receive an incorrect, damaged, faulty or unsafe product, please contact us as soon as reasonably possible with your order details and, where available, photographs of the product.',
      },
      {
        type: 'p',
        text: 'We will assess the matter and provide an appropriate remedy in accordance with Australian Consumer Law.',
      },
      {
        type: 'p',
        text: 'Nothing in this policy excludes or restricts your statutory consumer rights.',
      },
    ],
  },
  {
    title: '7. Farm Stay and Holiday Accommodation Bookings',
    blocks: [
      {
        type: 'p',
        text: 'All accommodation reservations are subject to availability and confirmation.',
      },
      { type: 'h3', text: 'Booking and Payment' },
      {
        type: 'ul',
        items: [
          'A deposit may be required to secure your reservation.',
          'The remaining balance must be paid by the due date specified in your booking confirmation.',
          'Minimum-night stay requirements may apply, particularly during peak seasons, public holidays and major Phillip Island events.',
          'Accommodation rates may vary depending on dates, property, guest numbers and seasonal demand.',
          'Cleaning fees and other applicable charges will be disclosed before booking confirmation.',
        ],
      },
      { type: 'h3', text: 'Guest Responsibilities' },
      { type: 'p', text: 'Guests are required to:' },
      {
        type: 'ul',
        items: [
          'Comply with the maximum occupancy of the booked property.',
          'Respect the property, neighbouring residents, farm animals and other guests.',
          'Maintain reasonable cleanliness throughout their stay.',
          'Avoid excessive noise, unauthorised parties and disruptive behaviour.',
          'Obtain prior approval for additional overnight guests.',
          'Refrain from smoking inside accommodation.',
          'Follow all property-specific instructions and house rules.',
        ],
      },
      { type: 'h3', text: 'Check-Out Requirements' },
      { type: 'p', text: 'Before departure, guests are requested to:' },
      {
        type: 'ul',
        items: [
          'Switch off lights, heating and air conditioning.',
          'Dispose of rubbish in the designated bins.',
          'Wash used dishes or load and operate the dishwasher.',
          'Return any moved furniture to its original position.',
          'Secure the property and return keys as instructed.',
        ],
      },
      { type: 'h3', text: 'Damage and Additional Cleaning' },
      {
        type: 'p',
        text: 'Guests may be held responsible for reasonable and substantiated costs arising from damage, missing items, excessive cleaning or breaches of the agreed house rules caused by them or their visitors.',
      },
      {
        type: 'p',
        text: 'Normal wear and tear is excluded. Guests will be informed of any additional charges and given an opportunity to respond.',
      },
    ],
  },
  {
    title: '8. Accommodation Cancellations and Refunds',
    blocks: [
      {
        type: 'p',
        text: 'Cancellation, amendment and refund conditions will be provided at the time of booking.',
      },
      {
        type: 'p',
        text: 'Different conditions may apply during peak seasons, public holidays, major events and special promotional periods.',
      },
      {
        type: 'p',
        text: 'Where a guest cancels or fails to arrive, reasonable cancellation charges may apply in accordance with the agreed booking conditions and applicable law.',
      },
      {
        type: 'p',
        text: 'Reservations made through third-party booking platforms, including Airbnb and Booking.com, may also be subject to the applicable platform’s cancellation and payment policies.',
      },
      {
        type: 'p',
        text: 'If Omaru Farm is unable to provide confirmed accommodation, we will contact the guest and arrange an appropriate alternative or refund, as required by law.',
      },
      {
        type: 'p',
        text: 'We recommend that guests obtain suitable travel insurance.',
      },
    ],
  },
  {
    title: '9. Café Omaru Reservations',
    blocks: [
      {
        type: 'p',
        text: 'Café reservations are subject to availability and confirmation.',
      },
      {
        type: 'ul',
        items: [
          'Customers must provide accurate guest numbers, reservation dates and arrival times.',
          'Please notify us as early as possible if you are running late, wish to cancel or need to amend your reservation.',
          'Group bookings, private functions and special events may require a deposit or advance payment.',
          'Special menus, buffet events and promotional offers may have separate booking conditions.',
          'Menu items and prices may change depending on seasonal availability.',
          'Outside food and beverages are not permitted unless prior approval has been obtained.',
        ],
      },
      {
        type: 'p',
        text: 'Opening hours may vary due to seasonal changes, private functions, public holidays or operational requirements.',
      },
    ],
  },
  {
    title: '10. Food Allergies and Dietary Requirements',
    blocks: [
      {
        type: 'p',
        text: 'Customers must inform our staff of any food allergies, intolerances or special dietary requirements before placing an order.',
      },
      {
        type: 'p',
        text: 'While we take reasonable precautions when preparing food, our kitchen and production facilities handle a variety of allergens, and we cannot guarantee an entirely allergen-free environment.',
      },
      {
        type: 'p',
        text: 'Customers with severe allergies should discuss their requirements directly with our staff before purchasing or consuming food.',
      },
    ],
  },
  {
    title: '11. Responsible Service of Alcohol',
    blocks: [
      { type: 'p', text: 'Café Omaru is a licensed venue.' },
      {
        type: 'p',
        text: 'Alcohol will only be supplied to persons aged 18 years or older in accordance with Victorian liquor licensing laws.',
      },
      {
        type: 'p',
        text: 'Proof of age may be requested. We reserve the right to refuse alcohol service where required by law, including to intoxicated persons or minors.',
      },
    ],
  },
  {
    title: '12. Farm Safety and Visitor Responsibilities',
    blocks: [
      {
        type: 'p',
        text: 'Omaru Farm is an operating farm with livestock, machinery, uneven ground, agricultural activities and natural surroundings.',
      },
      {
        type: 'p',
        text: 'Visitors and accommodation guests must:',
      },
      {
        type: 'ul',
        items: [
          'Follow all safety signs and staff instructions.',
          'Supervise children at all times.',
          'Remain within designated visitor areas.',
          'Not enter restricted paddocks, sheds or agricultural areas without permission.',
          'Not approach, disturb or feed farm animals without approval.',
          'Use playground equipment responsibly and comply with applicable age restrictions.',
          'Keep pets under effective control in designated pet-friendly areas.',
          'Respect the natural environment and farm property.',
        ],
      },
      {
        type: 'p',
        text: 'Visitors are expected to exercise reasonable care for their own safety and the safety of others.',
      },
      {
        type: 'p',
        text: 'Nothing in these terms excludes liability that cannot lawfully be excluded.',
      },
    ],
  },
  {
    title: '13. Gift Vouchers and Promotional Offers',
    blocks: [
      {
        type: 'p',
        text: 'Gift vouchers, discounts and promotional offers are subject to their advertised conditions and applicable Australian laws.',
      },
      {
        type: 'p',
        text: 'Gift vouchers cannot be exchanged for cash unless required by law.',
      },
      {
        type: 'p',
        text: 'Promotional offers may be limited to specific dates, products, services or availability.',
      },
    ],
  },
  {
    title: '14. Intellectual Property',
    blocks: [
      {
        type: 'p',
        text: 'Website content, including logos, branding, photographs, product descriptions, graphics, menus and written material, is owned by or licensed to Omaru Farm.',
      },
      {
        type: 'p',
        text: 'Website content must not be copied, reproduced, distributed or used for commercial purposes without prior written permission, except as permitted by law.',
      },
    ],
  },
  {
    title: '15. Privacy and Personal Information',
    blocks: [
      {
        type: 'p',
        text: 'We collect personal information where necessary to process orders, manage reservations, arrange deliveries, respond to enquiries and provide our services.',
      },
      {
        type: 'p',
        text: 'Personal information may be shared with relevant service providers, such as payment processors, delivery companies and reservation systems, where necessary to fulfil these purposes.',
      },
      {
        type: 'pLink',
        before:
          'Further information regarding the collection, storage and use of personal information is provided in our ',
        linkText: 'Privacy Policy',
        to: '/privacy',
        after: '.',
      },
    ],
  },
  {
    title: '16. Third-Party Websites and Services',
    blocks: [
      {
        type: 'p',
        text: 'Our website may contain links to external websites, payment providers, accommodation platforms and other third-party services.',
      },
      {
        type: 'p',
        text: 'These services may operate under their own terms and privacy policies. Omaru Farm is not responsible for matters outside its reasonable control arising from independent third-party websites.',
      },
      {
        type: 'p',
        text: 'This does not affect our obligations under Australian Consumer Law.',
      },
    ],
  },
  {
    title: '17. Website Availability and Limitation of Liability',
    blocks: [
      {
        type: 'p',
        text: 'We take reasonable care to maintain accurate website information and reliable website functionality. However, temporary interruptions, technical issues, booking system errors or inaccuracies may occasionally occur.',
      },
      {
        type: 'p',
        text: 'Where an issue affects an existing order or confirmed reservation, we will take reasonable steps to resolve the matter and meet our legal obligations.',
      },
      {
        type: 'p',
        text: 'To the extent permitted by law, Omaru Farm is not responsible for losses caused by circumstances outside its reasonable control.',
      },
      {
        type: 'p',
        text: 'Nothing in these terms excludes, restricts or modifies any consumer guarantee, statutory right, remedy or liability that cannot lawfully be excluded under Australian Consumer Law.',
      },
    ],
  },
  {
    title: '18. Circumstances Beyond Our Control',
    blocks: [
      {
        type: 'p',
        text: 'Our operations may occasionally be affected by severe weather, natural disasters, power outages, government restrictions, emergencies or other circumstances beyond our reasonable control.',
      },
      {
        type: 'p',
        text: 'Where such circumstances affect a confirmed order, reservation or service, we will notify affected customers where reasonably possible and arrange an appropriate resolution in accordance with applicable law and agreed booking conditions.',
      },
    ],
  },
  {
    title: '19. Changes to These Terms',
    blocks: [
      {
        type: 'p',
        text: 'Omaru Farm may update these Terms of Use and Conditions from time to time.',
      },
      {
        type: 'p',
        text: 'Updated terms will be published on our website. Changes will apply prospectively and will not retrospectively alter existing confirmed purchases or reservations without agreement or lawful justification.',
      },
    ],
  },
  {
    title: '20. Governing Law',
    blocks: [
      {
        type: 'p',
        text: 'These Terms of Use and Conditions are governed by the laws of Victoria, Australia, and applicable Commonwealth legislation, including Australian Consumer Law.',
      },
    ],
  },
  {
    title: '21. Contact Us',
    blocks: [
      {
        type: 'p',
        text: 'For enquiries regarding these terms, online orders, accommodation reservations, café bookings or our services, please contact us.',
      },
      {
        type: 'contact',
        lines: [
          { value: 'Omaru Farm Pty Ltd as trustee for Omaru Family Trust' },
          { label: 'ABN', value: '14 425 178 796' },
          { value: 'Farm Store | Café | Farm Stay | Holiday Accommodation' },
          { label: 'Address', value: '776 Ventnor Road, Phillip Island, Victoria, Australia' },
          { label: 'Phone', value: '0427 558 536', href: 'tel:+61427558536' },
          { label: 'Email', value: 'omarufarmcafe@gmail.com', href: 'mailto:omarufarmcafe@gmail.com' },
          { label: 'Website', value: 'www.omarufarms.com.au', href: 'https://www.omarufarms.com.au' },
        ],
      },
      {
        type: 'p',
        text: 'We thank you for supporting our family business and look forward to welcoming you to Omaru Farm.',
      },
    ],
  },
]
