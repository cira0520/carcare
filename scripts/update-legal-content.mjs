#!/usr/bin/env node
/**
 * Rewrites the legal/company page copy in src/messages/*.json.
 *
 * Kept as a script so the long-form policy text stays reviewable in one place
 * and can be regenerated after wording changes without hand-editing three
 * large translation files.
 */
import fs from "node:fs";
import path from "node:path";

const UPDATED = {
  en: "Last updated: 5 August 2026",
  sr: "Poslednja izmena: 5. avgust 2026.",
  de: "Zuletzt aktualisiert: 5. August 2026",
};

const EMAIL = "office@carcaredigital.com";

const en = {
  about: {
    eyebrow: "Company",
    title: "About CarCare Digital",
    metaDescription:
      "CarCare Digital builds the verified digital service book and vehicle passport — maintenance history that stays with the car and can be proven at resale.",
    paragraphs: [
      "CarCare Digital exists to make vehicle history provable. A car is one of the largest purchases most people make, yet its maintenance record usually lives in a glovebox folder, a workshop's local software, or nowhere at all.",
      "We turn that scattered paper trail into a structured digital service book and a shareable vehicle passport — so the value of good maintenance is visible to insurers, workshops, and the next owner.",
    ],
    sections: [
      {
        title: "The problem we work on",
        body: "Stamped service books get lost, forged, or filled in years later from memory. Buyers cannot tell a genuinely maintained car from a neglected one, so they price for the worst case. Owners who serviced everything on time have no way to prove it.\n\nThe result is a used-car market where honest sellers lose money and hidden problems keep moving between owners.",
      },
      {
        title: "How the trust chain works",
        body: "Records in CarCare Digital carry their origin.\n\n• Self-entered — the owner logs the work, with receipts and photos attached.\n• Workshop-confirmed — a registered workshop publishes the record to the owner's vehicle, so the entry is backed by the business that performed the work.\n• Passport — the owner decides what becomes shareable, and generates a QR link that anyone can open without an account.\n\nThat separation is deliberate. A buyer should be able to see not just what was done, but who stands behind the claim.",
      },
      {
        title: "For drivers",
        body: "Every vehicle gets a complete file: service history with attachments, expenses and fuel consumption, documents such as insurance and registration, and maintenance reminders by email, WhatsApp, or Viber.\n\nThe AI assistant answers questions using your own records and mileage — including fault-code lookups — instead of generic advice. Plus and Pro plans export a PDF report you can hand to a buyer or an insurer.",
      },
      {
        title: "For workshops, dealers, and fleets",
        body: "Business accounts get customer and vehicle files, work orders, a calendar, communication templates across email and messaging channels, team seats, and a public workshop page.\n\nWhen a workshop confirms a service record on a customer's vehicle, both sides benefit: the customer gains a verifiable history, and the workshop's craftsmanship stays attached to the car after handover.",
      },
      {
        title: "A marketplace built on proof",
        body: "Our marketplace ranks listings by evidence, not by ad spend. Basic listings behave like any classified ad. Verified listings add VIN checks, service history, and a vehicle score. Certified listings add a full diagnostic and service review.\n\nThe aim is simple: a buyer should know what they are buying, and a well-documented car should sell for what it is worth.",
      },
      {
        title: "How we operate",
        body: "• Your records are yours. You can export them and delete them.\n• We do not sell personal data, and we do not run advertising trackers.\n• Public passport pages show only what you explicitly publish, and can be unpublished at any time.\n• Private documents are served through authenticated links, not public storage URLs.\n• We use privacy-friendly, self-hosted analytics rather than third-party ad networks.",
      },
      {
        title: "Where we are today",
        body: "We prefer to describe the product accurately rather than optimistically.\n\nLive today: web application, digital service book, vehicle passport with QR sharing, expenses, fuel log, reminders, AI assistant, PDF reports, workshop tools, and the marketplace.\n\nIn progress: native mobile applications, deeper VIN and valuation data, and receipt scanning. Features still in development are labelled as such in the product and in our plan documentation.",
      },
      {
        title: "Talk to us",
        body: `Product questions, workshop onboarding, partnerships, and press: ${EMAIL}.\n\nWe read every message and usually reply within one to two business days.`,
      },
    ],
  },

  contact: {
    eyebrow: "Support",
    title: "Contact",
    metaDescription:
      "Contact CarCare Digital for account support, workshop onboarding, billing questions, partnerships, and privacy requests.",
    paragraphs: [
      "We handle support by email so every request keeps a written trail you can refer back to. Most questions are answered within one to two business days.",
      "To help us resolve things on the first reply, include the email address on your account and, where relevant, the vehicle or invoice the request concerns.",
    ],
    sections: [
      {
        title: "What to write about",
        body: "• Account and login problems\n• Vehicles, service records, documents, and passport sharing\n• Billing, invoices, plan changes, and refund requests\n• Workshop, dealer, and fleet onboarding\n• Marketplace listings and verification\n• Security reports, partnerships, and press",
      },
      {
        title: "Subject lines that route faster",
        body: '• "Billing" — invoices, plan changes, payment problems\n• "Refund request" — see our Refund & Cancellation Policy\n• "Privacy" — access, correction, deletion, or export of your data\n• "Security" — suspected vulnerability or account compromise\n• "Business" — workshop, dealer, rental, or fleet enquiries',
      },
      {
        title: "Security disclosure",
        body: "If you believe you have found a vulnerability, email us with the subject \"Security\" and a description of the issue and how to reproduce it. Please do not test against other people's accounts or data. We will confirm receipt and keep you informed while we investigate.",
      },
    ],
    emailLabel: "Email",
    email: EMAIL,
    note: "For privacy or data requests, include “Privacy” in the subject line so we can process it within statutory deadlines.",
  },

  privacy: {
    eyebrow: "Legal",
    title: "Privacy Policy",
    metaDescription:
      "How CarCare Digital collects, uses, shares, and protects personal data — including your rights under the GDPR.",
    updated: UPDATED.en,
    paragraphs: [
      "This Privacy Policy explains what personal data CarCare Digital processes when you use carcaredigital.com and our applications, why we process it, who we share it with, and the rights you can exercise.",
      "We aim to keep this document readable. Where we make a legal statement, we also try to explain what it means in practice.",
    ],
    sections: [
      {
        title: "1. Who is responsible",
        body: `CarCare Digital operates the carcaredigital.com platform and acts as the data controller for personal data processed through it.\n\nFor any privacy matter, including requests to exercise your rights, contact ${EMAIL} with “Privacy” in the subject line.\n\nWhen a workshop, dealer, or fleet uses the platform to manage its own customers, that business is the controller of its customer records and we act as a processor on its behalf under our business terms.`,
      },
      {
        title: "2. Data we collect",
        body: "Account data — email address, password hash, name, interface language, country, phone number when you provide one, notification preferences, and plan status.\n\nVehicle and maintenance data — vehicles, mileage, VIN when you enter it, service records, parts, workshops, expenses, fuel entries, reminders, fault codes, and uploaded documents and photos.\n\nAI assistant data — the questions you submit and the answers returned, together with the vehicle context used to generate them, so the assistant can keep conversation history and enforce plan quotas.\n\nBilling data — plan, billing period, subscription status, and payment identifiers received from our payment processor. We do not store full card numbers; card data is handled by the processor.\n\nMarketplace data — listings you publish, photos, vehicle score inputs, and messages exchanged with buyers or sellers.\n\nTechnical and security data — IP address, device and browser information, timestamps, authentication and administrative events, rate-limit counters, and error diagnostics.\n\nAnalytics data — aggregated, privacy-friendly usage statistics collected through our self-hosted analytics instance. We do not use third-party advertising trackers or cross-site profiling.",
      },
      {
        title: "3. Why we process it, and on what legal basis",
        body: "Performance of a contract — creating and maintaining your account, storing your vehicle records, generating passports and reports, sending the reminders you configured, providing the assistant, and operating paid plans.\n\nLegitimate interests — keeping the service secure and available, preventing abuse and fraud, rate-limiting, diagnosing faults, and improving the product using aggregated usage data.\n\nConsent — optional notification channels such as WhatsApp or Viber, optional marketing messages, and any processing where we explicitly ask for permission. You can withdraw consent at any time.\n\nLegal obligation — accounting and tax records, and responding to lawful requests from competent authorities.",
      },
      {
        title: "4. Public passport sharing",
        body: "A vehicle passport is private by default. Publishing one creates a link that anyone holding it can open without an account, showing only the categories of information you enabled.\n\nYou can unpublish a passport at any time, which invalidates the public link. Treat a published link as public information: anyone you share it with can pass it on.",
      },
      {
        title: "5. Service providers we use",
        body: "We share data with a limited number of processors, only to the extent needed to run the service, and under contractual confidentiality and security obligations:\n\n• Hosting and infrastructure — servers, database, and object storage for your account and files.\n• Payment processing — Lemon Squeezy, for subscriptions, invoices, and card handling.\n• Transactional email — our email provider, for account, reminder, and billing messages.\n• Messaging channels — WhatsApp Business and Viber Business, only when you enable those reminder channels.\n• AI processing — the configured assistant provider, which receives the question and the vehicle context needed to answer it.\n• Error monitoring and analytics — for reliability diagnostics and aggregated usage statistics.\n\nWe do not sell personal data, and we do not share it for third-party advertising.",
      },
      {
        title: "6. International transfers",
        body: "Our production infrastructure is operated in Europe. Some processors may process data outside the European Economic Area. Where that happens, we rely on an adequacy decision or on Standard Contractual Clauses together with appropriate safeguards.\n\nYou can ask us which processors are involved in a specific feature and what transfer mechanism applies.",
      },
      {
        title: "7. How long we keep data",
        body: "Account and vehicle data — for as long as your account exists. Deleting a vehicle, document, or record removes it from the product, and backups age out on our normal retention cycle.\n\nAccount deletion — on request, we delete or irreversibly anonymise your personal data, except where retention is legally required.\n\nBilling records — retained for the statutory accounting period, typically several years, even after account closure.\n\nSecurity logs — retained for a limited period proportionate to abuse detection and incident investigation.",
      },
      {
        title: "8. Security",
        body: "We apply technical and organisational measures appropriate to the risk, including encrypted transport (HTTPS), hashed passwords, session cookies restricted to the site, optional two-factor authentication for administrators, role-based access to administrative functions, authenticated access to private documents rather than public file URLs, upload validation, rate limiting on sensitive endpoints, and audit logging of administrative actions.\n\nNo system is absolutely secure. If a breach affects your rights, we will notify you and the competent supervisory authority as required by law.",
      },
      {
        title: "9. Your rights",
        body: `Subject to applicable law, and in particular under the GDPR, you may request:\n\n• access to your personal data\n• correction of inaccurate data\n• deletion of your data\n• restriction of processing\n• portability of data you provided\n• objection to processing based on legitimate interests\n• withdrawal of consent, without affecting processing already carried out\n\nWrite to ${EMAIL} with “Privacy” in the subject line. We respond within one month and may ask you to confirm your identity before acting on a request.\n\nIf you believe we have not handled your request properly, you may lodge a complaint with the data protection authority in your country of residence.`,
      },
      {
        title: "10. Cookies and similar technologies",
        body: "We use strictly necessary cookies for authentication, session management, security, and remembering interface preferences such as language. These are required for the service to function and are not used for advertising.\n\nOur analytics are self-hosted and configured to avoid cross-site tracking and advertising profiles.",
      },
      {
        title: "11. Children",
        body: "The service is intended for adults who can enter into a binding contract. We do not knowingly collect personal data from children. If you believe a child has provided us with personal data, contact us and we will delete it.",
      },
      {
        title: "12. Changes to this policy",
        body: "We may update this policy as the product and legal requirements evolve. The date at the top always reflects the current version. For material changes affecting how we use your data, we will notify you in the product or by email before the change takes effect.",
      },
      {
        title: "13. Contact",
        body: `Privacy and data protection requests: ${EMAIL}`,
      },
    ],
  },

  terms: {
    eyebrow: "Legal",
    title: "Terms of Service",
    metaDescription:
      "The terms governing use of CarCare Digital — accounts, subscriptions, acceptable use, content ownership, and liability.",
    updated: UPDATED.en,
    paragraphs: [
      "These Terms of Service form the agreement between you and CarCare Digital for the use of carcaredigital.com and our applications. By creating an account or using the service, you accept them.",
      "If you use the service on behalf of a workshop, dealer, rental company, or fleet, you confirm that you are authorised to accept these Terms for that organisation.",
    ],
    sections: [
      {
        title: "1. The service",
        body: "CarCare Digital provides a digital vehicle service book and vehicle passport, expense and fuel tracking, maintenance reminders, an AI assistant, PDF reporting, business tools for workshops and fleets, and a vehicle marketplace.\n\nWe develop the product continuously. Features may be added, changed, or withdrawn. Where a feature is experimental or incomplete, we label it in the product rather than presenting it as finished.",
      },
      {
        title: "2. Eligibility and your account",
        body: "You must be able to enter into a binding contract in your jurisdiction. You agree to provide accurate registration details and to keep them current.\n\nYou are responsible for your credentials and for activity under your account. Administrators are strongly encouraged to enable two-factor authentication. Tell us promptly if you suspect unauthorised access.\n\nWe may suspend or close accounts that are inactive for an extended period, that were created with false details, or that breach these Terms.",
      },
      {
        title: "3. Plans, pricing, and billing",
        body: "We offer a Free plan and paid plans: Plus and Pro for private drivers, and Business for workshops, dealers, rental companies, and fleets. Plan limits — such as vehicle count, AI usage, storage, and PDF export — are shown on the pricing page and enforced in the product.\n\nPaid plans are billed in advance for each billing period through our payment processor. Prices are stated in euro and may be shown excluding or including tax depending on your location and the processor's rules.\n\nSubscriptions renew automatically for the same period until cancelled. Where we offer manual or crypto activation, access is granted for a fixed term and does not renew automatically; when it expires the account returns to Free.\n\nWe may change prices for future billing periods. We will give you reasonable advance notice, and you may cancel before the change takes effect.",
      },
      {
        title: "4. Cancellation and withdrawal",
        body: "You may cancel renewal at any time from Billing in your account, including through the payment processor's customer portal. Cancellation stops future charges; access to paid features continues until the end of the period you have already paid for.\n\nConsumers in the EU and EEA have a statutory right of withdrawal for distance contracts. Because paid features are made available immediately, that right may be limited once performance has begun with your express consent.\n\nRefunds, prorating, and the exact withdrawal process are described in our Refund & Cancellation Policy, which forms part of these Terms.",
      },
      {
        title: "5. Acceptable use",
        body: "You agree not to:\n\n• upload unlawful, infringing, or deliberately false content\n• enter service records or listings you know to be inaccurate, or misrepresent a vehicle's history\n• attempt unauthorised access, probe or disrupt the platform, or circumvent quotas, rate limits, or plan restrictions\n• scrape, resell, or systematically extract data from the service without written permission\n• use messaging or communication features to send unsolicited bulk messages\n• impersonate another person, workshop, or business\n\nWe may suspend or terminate access for conduct that harms the platform, other users, or the integrity of vehicle records.",
      },
      {
        title: "6. Your content and the licence you grant us",
        body: "You keep all rights to the data, documents, and images you upload. You grant us a non-exclusive, worldwide, royalty-free licence to host, store, reproduce, and process that content solely to operate and improve the service for you — for example generating passports, reports, reminders, and assistant answers.\n\nYou confirm that you have the rights necessary to upload the content and to share it through the features you enable. You control publication of a vehicle passport and can unpublish it at any time.",
      },
      {
        title: "7. Workshop-confirmed records and the marketplace",
        body: "Workshops publishing records to a customer's vehicle warrant that the work described was actually performed and that the details are accurate. Linking a workshop record to an owner's vehicle requires the owner's consent.\n\nMarketplace trust tiers describe the evidence attached to a listing, not a guarantee of a vehicle's condition. A verified or certified label means specific checks were recorded, not that the vehicle is defect-free.\n\nTransactions between buyers and sellers are concluded directly between them. We are not a party to the sale, do not act as an agent or escrow, and do not warrant the accuracy of user-submitted listing content.",
      },
      {
        title: "8. AI assistant",
        body: "The assistant produces informational guidance based on your records and general automotive knowledge. It can be incomplete or wrong.\n\nIt is not a substitute for inspection or advice by a qualified mechanic, and it must not be relied on for safety-critical decisions. Always have suspected faults examined professionally. AI usage is subject to the quotas of your plan.",
      },
      {
        title: "9. Availability and support",
        body: "We work to keep the service available and to keep your data safe, and we operate regular backups. We do not, however, guarantee uninterrupted or error-free operation on the Free plan or in the absence of a separate service-level agreement.\n\nMaintenance, third-party outages, and factors outside our control may cause interruptions. Support is provided by email, normally with a response within one to two business days.",
      },
      {
        title: "10. Third-party services",
        body: "The service integrates third-party providers, including payment processing, email delivery, messaging channels, AI providers, and infrastructure. Your use of those features is also subject to the relevant provider's terms.\n\nWe are not responsible for the acts, omissions, or outages of third-party providers beyond our reasonable control.",
      },
      {
        title: "11. Intellectual property",
        body: "The platform, including its software, design, brand, and documentation, belongs to CarCare Digital and its licensors. These Terms grant you a limited, revocable, non-transferable right to use the service, and no rights to our source code, trade marks, or design beyond that use.",
      },
      {
        title: "12. Disclaimers and limitation of liability",
        body: "To the maximum extent permitted by law, the service is provided “as is” and “as available”, without implied warranties of merchantability or fitness for a particular purpose.\n\nWe are not liable for indirect or consequential loss, lost profits, lost sale value, or loss of data beyond our statutory responsibility. Where liability cannot be excluded, it is limited to the amount you paid us for the service in the twelve months before the event giving rise to the claim.\n\nNothing in these Terms limits liability for intent, gross negligence, personal injury, or any liability that cannot be limited under applicable law. Mandatory consumer rights are unaffected.",
      },
      {
        title: "13. Suspension and termination",
        body: "You may stop using the service and request account deletion at any time. We may suspend or terminate access if you materially breach these Terms, if required by law, or if your use threatens the security or integrity of the platform.\n\nOn termination, paid access ends and we handle your data as described in the Privacy Policy. We recommend exporting your records before requesting deletion.",
      },
      {
        title: "14. Changes to these Terms",
        body: "We may update these Terms as the product and legal requirements change. The date at the top reflects the current version. For material changes we will provide reasonable notice in the product or by email. Continued use after the effective date constitutes acceptance.",
      },
      {
        title: "15. Governing law and disputes",
        body: "These Terms are governed by the law of our place of establishment, without prejudice to mandatory consumer protection rules of your country of residence, which continue to apply to you as a consumer.\n\nBefore starting formal proceedings, please contact us so we can try to resolve the matter directly. Most disputes are billing or account issues that we can settle by email.",
      },
      {
        title: "16. Contact",
        body: `Questions about these Terms: ${EMAIL}`,
      },
    ],
  },

  refund: {
    eyebrow: "Legal",
    title: "Refund & Cancellation Policy",
    metaDescription:
      "How cancellation, withdrawal, and refunds work for CarCare Digital subscriptions, including EU consumer rights.",
    updated: UPDATED.en,
    paragraphs: [
      "This policy explains how to cancel a CarCare Digital subscription, when we issue refunds, and how statutory consumer rights apply. It forms part of our Terms of Service.",
      "Where the consumer law of your country gives you stronger rights than this policy, those rights prevail.",
    ],
    sections: [
      {
        title: "1. Scope",
        body: "This policy covers paid CarCare Digital plans: Plus and Pro for private drivers, and Business for workshops, dealers, rental companies, and fleets. It applies to card payments made through our payment processor and, where offered, to manual or crypto activations.\n\nThe Free plan carries no charge, so nothing is refundable for Free usage itself.",
      },
      {
        title: "2. How billing works",
        body: "Paid plans are billed in advance for each billing period — monthly or annual, as selected at checkout. Card payments are processed by Lemon Squeezy. Taxes may be added depending on your location and the processor's rules.\n\nSubscriptions renew automatically at the end of each period until you cancel renewal. Manual or crypto activations run for a fixed term and simply expire, returning the account to Free.",
      },
      {
        title: "3. How to cancel",
        body: "You can cancel renewal yourself at any time:\n\n1. Open Billing in your account.\n2. Open the customer portal and cancel the subscription.\n\nCancelling online is as simple as subscribing — you do not need to contact support first. If you cannot reach the portal, email us and we will cancel renewal for you and confirm in writing.\n\nAfter cancellation you keep paid features until the end of the period you already paid for, then the plan returns to Free. Cancelling a subscription does not delete your account, vehicles, or documents.",
      },
      {
        title: "4. Right of withdrawal for EU and EEA consumers",
        body: `If you are a consumer in the EU or EEA, you have 14 days from concluding the contract to withdraw without giving a reason.\n\nBecause paid features are unlocked immediately, we ask for your express consent to begin performance at once and for your acknowledgement that you lose the withdrawal right once the service has been fully performed. Where performance has only partly taken place, you may owe a proportionate amount for the period used.\n\nTo withdraw, use the cancellation function in Billing or send an unambiguous statement to ${EMAIL} with the subject “Withdrawal”. Include your account email and the date of purchase. We confirm receipt with a timestamp and reimburse any amount due within 14 days of that confirmation, using the original payment method.`,
      },
      {
        title: "5. Refunds — general rule",
        body: "CarCare Digital is a digital subscription delivered immediately after purchase. Outside the statutory withdrawal period and the cases listed below, fees for a period already started are generally non-refundable, and we do not refund unused time within a monthly period.",
      },
      {
        title: "6. When we do refund",
        body: "We refund in full or in part, at our discretion or where the law requires it, for example:\n\n• Duplicate charges or a billing error on our side.\n• A charge taken after a cancellation that should have prevented it.\n• A prolonged outage attributable to us, where a credit or partial refund is the fair outcome.\n• Annual plans cancelled within 14 days of the first payment, where the statutory withdrawal right applies.\n• A paid feature that did not work as described and that we could not fix within a reasonable time.\n\nFor annual plans cancelled after the withdrawal period, we may offer a pro-rata credit for whole unused months as a goodwill measure. This is not an entitlement.",
      },
      {
        title: "7. What we do not refund",
        body: "• Periods already elapsed, and partial months on monthly plans.\n• Charges where the account was suspended or terminated for breach of our Terms.\n• Crypto or manual activations after the term has started, except where required by law — exchange-rate and network fees are never recoverable.\n• Third-party costs you incurred separately, such as bank or provider fees.\n• Dissatisfaction with results of the AI assistant, which is informational by nature.",
      },
      {
        title: "8. How to request a refund",
        body: `Email ${EMAIL} with the subject “Refund request” and include:\n\n• the email address on your account\n• the payment date and amount\n• the plan name (Plus, Pro, or Business)\n• the invoice or receipt reference, if you have it\n• a short description of the reason\n\nWe acknowledge requests within 2 business days and decide within 5 business days, asking for clarification only when necessary. Approved refunds are returned to the original payment method through the payment processor; your bank may need several additional business days to post the funds.`,
      },
      {
        title: "9. Business, workshop, and fleet subscriptions",
        body: "Business plans are commercial contracts. Statutory consumer withdrawal rights do not apply to purchases made in a business capacity.\n\nCancellation stops renewal at the end of the current term, and fees for the current term remain payable. Where we agree custom terms, a longer commitment, or invoiced billing in writing, those terms take precedence over this section.",
      },
      {
        title: "10. Chargebacks",
        body: "Please contact us before disputing a charge with your bank. We can usually resolve billing problems faster than a chargeback, and a dispute freezes the payment while it is investigated.\n\nUnfounded chargebacks may lead to suspension of paid features while we review the case. We will always provide the transaction records needed to resolve a legitimate dispute.",
      },
      {
        title: "11. Your statutory rights",
        body: "Nothing in this policy limits mandatory consumer rights under applicable law, including rights relating to services that are not supplied as described. If a provision of this policy conflicts with those rights, the law applies.",
      },
      {
        title: "12. Contact",
        body: `Billing, cancellation, and refunds: ${EMAIL}`,
      },
    ],
  },
};

const sr = {
  about: {
    eyebrow: "Kompanija",
    title: "O CarCare Digital",
    metaDescription:
      "CarCare Digital gradi verifikovanu digitalnu servisnu knjižicu i pasoš vozila — istoriju održavanja koja ostaje sa vozilom i može se dokazati pri prodaji.",
    paragraphs: [
      "CarCare Digital postoji da bi istorija vozila bila dokaziva. Automobil je jedna od najvećih kupovina u životu, a evidencija održavanja obično stoji u fascikli u pretincu, u lokalnom programu servisa ili nigde.",
      "Taj rasuti papirni trag prevodimo u strukturiranu digitalnu servisnu knjižicu i pasoš vozila koji se može podeliti — da vrednost redovnog održavanja bude vidljiva osiguravaču, servisu i sledećem vlasniku.",
    ],
    sections: [
      {
        title: "Problem koji rešavamo",
        body: "Pečatirane servisne knjižice se gube, falsifikuju ili se popunjavaju godinama kasnije po sećanju. Kupac ne može da razlikuje istinski održavan automobil od zapuštenog, pa cenu formira po najgorem scenariju. Vlasnik koji je sve radio na vreme nema čime to da dokaže.\n\nRezultat je tržište polovnih vozila na kojem pošteni prodavci gube novac, a skriveni problemi nastavljaju da putuju od vlasnika do vlasnika.",
      },
      {
        title: "Kako funkcioniše lanac poverenja",
        body: "Zapisi u CarCare Digital nose svoje poreklo.\n\n• Uneto od vlasnika — vlasnik evidentira radove, uz račune i fotografije.\n• Potvrđeno od servisa — registrovani servis objavljuje zapis na vozilo vlasnika, pa za unos stoji firma koja je posao izvela.\n• Pasoš — vlasnik odlučuje šta postaje javno i generiše QR link koji svako može otvoriti bez naloga.\n\nTa razlika je namerna. Kupac treba da vidi ne samo šta je urađeno, nego i ko za to garantuje.",
      },
      {
        title: "Za vozače",
        body: "Svako vozilo dobija kompletan dosije: servisnu istoriju sa prilozima, troškove i potrošnju goriva, dokumente kao što su osiguranje i registracija, i podsetnike za održavanje putem email-a, WhatsApp-a ili Viber-a.\n\nAI asistent odgovara na osnovu vaših zapisa i kilometraže — uključujući tumačenje kodova greške — a ne opštim savetima. Plus i Pro paketi izvoze PDF izveštaj koji možete dati kupcu ili osiguravaču.",
      },
      {
        title: "Za servise, prodavce i flote",
        body: "Business nalozi dobijaju dosijee klijenata i vozila, radne naloge, kalendar, šablone za komunikaciju preko email-a i messaging kanala, mesta za tim i javnu stranicu servisa.\n\nKada servis potvrdi zapis na vozilu klijenta, koriste oba: klijent dobija proverljivu istoriju, a kvalitet rada servisa ostaje vezan za vozilo i posle predaje.",
      },
      {
        title: "Marketplace zasnovan na dokazima",
        body: "Naš marketplace rangira oglase po dokazima, ne po budžetu za reklamu. Basic oglasi funkcionišu kao svaki mali oglas. Verified dodaje VIN proveru, servisnu istoriju i ocenu vozila. Certified dodaje kompletnu dijagnostiku i pregled servisne istorije.\n\nCilj je jednostavan: kupac treba da zna šta kupuje, a dobro dokumentovan automobil treba da se prodaje po svojoj realnoj vrednosti.",
      },
      {
        title: "Kako radimo",
        body: "• Vaši zapisi su vaši. Možete ih izvesti i obrisati.\n• Ne prodajemo lične podatke i ne koristimo reklamne trackere.\n• Javna stranica pasoša prikazuje samo ono što izričito objavite i može se ukinuti u svakom trenutku.\n• Privatni dokumenti se serviraju kroz autentifikovane linkove, ne preko javnih URL-ova skladišta.\n• Koristimo analitiku koja čuva privatnost i radi na našoj infrastrukturi, umesto reklamnih mreža.",
      },
      {
        title: "Gde smo danas",
        body: "Radije opisujemo proizvod precizno nego optimistično.\n\nDostupno danas: web aplikacija, digitalna servisna knjižica, pasoš vozila sa QR deljenjem, troškovi, dnevnik goriva, podsetnici, AI asistent, PDF izveštaji, alati za servise i marketplace.\n\nU izradi: native mobilne aplikacije, dublji VIN podaci i procena vrednosti, i skeniranje računa. Funkcije koje su još u razvoju označene su kao takve u proizvodu i u našoj dokumentaciji paketa.",
      },
      {
        title: "Kontaktirajte nas",
        body: `Pitanja o proizvodu, onboarding servisa, partnerstva i mediji: ${EMAIL}.\n\nČitamo svaku poruku i obično odgovaramo u roku od jednog do dva radna dana.`,
      },
    ],
  },

  contact: {
    eyebrow: "Podrška",
    title: "Kontakt",
    metaDescription:
      "Kontaktirajte CarCare Digital za podršku, onboarding servisa, pitanja o naplati, partnerstva i zahteve u vezi sa privatnošću.",
    paragraphs: [
      "Podršku vodimo preko email-a kako bi svaki zahtev imao pisani trag na koji možete da se vratite. Većina pitanja se rešava u roku od jednog do dva radna dana.",
      "Da bismo rešili stvar u prvom odgovoru, navedite email adresu naloga i, kada je relevantno, vozilo ili račun na koji se zahtev odnosi.",
    ],
    sections: [
      {
        title: "O čemu možete pisati",
        body: "• Problemi sa nalogom i prijavom\n• Vozila, servisni zapisi, dokumenti i deljenje pasoša\n• Naplata, računi, promena paketa i zahtevi za refundaciju\n• Onboarding servisa, prodavaca i flota\n• Marketplace oglasi i verifikacija\n• Bezbednosne prijave, partnerstva i mediji",
      },
      {
        title: "Naslovi koji ubrzavaju obradu",
        body: '• „Billing“ — računi, promena paketa, problemi sa plaćanjem\n• „Refund request“ — vidite Politiku refundacije i otkazivanja\n• „Privacy“ — pristup, ispravka, brisanje ili izvoz podataka\n• „Security“ — sumnja na ranjivost ili kompromitovan nalog\n• „Business“ — servisi, prodavci, rent-a-car i flote',
      },
      {
        title: "Prijava bezbednosnih problema",
        body: "Ako mislite da ste pronašli ranjivost, pišite nam sa naslovom „Security“, opisom problema i koracima za reprodukciju. Molimo vas da ne testirate na tuđim nalozima i podacima. Potvrdićemo prijem i obaveštavati vas tokom analize.",
      },
    ],
    emailLabel: "Email",
    email: EMAIL,
    note: "Za zahteve u vezi sa privatnošću i podacima, dodajte „Privacy“ u naslov da bismo ih obradili u zakonskim rokovima.",
  },

  privacy: {
    eyebrow: "Pravno",
    title: "Politika privatnosti",
    metaDescription:
      "Kako CarCare Digital prikuplja, koristi, deli i štiti lične podatke — uključujući vaša prava po GDPR-u.",
    updated: UPDATED.sr,
    paragraphs: [
      "Ova Politika privatnosti objašnjava koje lične podatke CarCare Digital obrađuje kada koristite carcaredigital.com i naše aplikacije, zašto ih obrađujemo, sa kim ih delimo i koja prava možete da ostvarite.",
      "Trudimo se da dokument bude čitljiv. Gde navodimo pravnu tvrdnju, pokušavamo da objasnimo i šta ona znači u praksi.",
    ],
    sections: [
      {
        title: "1. Ko je odgovoran",
        body: `CarCare Digital upravlja platformom carcaredigital.com i nastupa kao rukovalac podacima za lične podatke koji se kroz nju obrađuju.\n\nZa svako pitanje privatnosti, uključujući ostvarivanje prava, pišite na ${EMAIL} sa „Privacy“ u naslovu.\n\nKada servis, prodavac ili flota koristi platformu za vođenje svojih klijenata, ta firma je rukovalac svojih podataka o klijentima, a mi nastupamo kao obrađivač u njeno ime po našim poslovnim uslovima.`,
      },
      {
        title: "2. Podaci koje prikupljamo",
        body: "Podaci o nalogu — email adresa, heš lozinke, ime, jezik interfejsa, država, broj telefona kada ga unesete, podešavanja obaveštenja i status paketa.\n\nPodaci o vozilu i održavanju — vozila, kilometraža, VIN kada ga unesete, servisni zapisi, delovi, servisi, troškovi, unosi goriva, podsetnici, kodovi greške, kao i otpremljeni dokumenti i fotografije.\n\nPodaci AI asistenta — pitanja koja postavite i odgovori koje dobijete, sa kontekstom vozila korišćenim za odgovor, da bi asistent mogao da vodi istoriju razgovora i primenjuje ograničenja paketa.\n\nPodaci o naplati — paket, period naplate, status pretplate i identifikatori plaćanja dobijeni od procesora plaćanja. Ne čuvamo kompletne brojeve kartica; podatke o kartici obrađuje procesor.\n\nMarketplace podaci — oglasi koje objavite, fotografije, ulazni podaci za ocenu vozila i poruke sa kupcima ili prodavcima.\n\nTehnički i bezbednosni podaci — IP adresa, informacije o uređaju i pregledaču, vremenske oznake, događaji autentifikacije i administracije, brojači ograničenja zahteva i dijagnostika grešaka.\n\nAnalitički podaci — agregirana statistika korišćenja prikupljena kroz našu instancu analitike koja čuva privatnost. Ne koristimo reklamne trackere trećih strana niti profilisanje između sajtova.",
      },
      {
        title: "3. Zašto obrađujemo podatke i na kom pravnom osnovu",
        body: "Izvršenje ugovora — kreiranje i vođenje naloga, čuvanje zapisa o vozilima, generisanje pasoša i izveštaja, slanje podsetnika koje ste podesili, rad asistenta i naplata paketa.\n\nLegitimni interes — održavanje bezbednosti i dostupnosti servisa, sprečavanje zloupotreba i prevara, ograničavanje zahteva, dijagnostika grešaka i unapređenje proizvoda na osnovu agregiranih podataka.\n\nSaglasnost — opcioni kanali obaveštenja kao WhatsApp ili Viber, opcione marketinške poruke i svaka obrada za koju izričito tražimo dozvolu. Saglasnost možete povući u svakom trenutku.\n\nZakonska obaveza — računovodstvena i poreska evidencija i odgovaranje na zakonite zahteve nadležnih organa.",
      },
      {
        title: "4. Javno deljenje pasoša",
        body: "Pasoš vozila je podrazumevano privatan. Objavljivanje kreira link koji svako sa njim može otvoriti bez naloga, i prikazuje samo kategorije podataka koje ste omogućili.\n\nPasoš možete ukinuti u svakom trenutku, čime javni link prestaje da radi. Objavljen link tretirajte kao javnu informaciju: svako sa kim ga podelite može ga preneti dalje.",
      },
      {
        title: "5. Pružaoci usluga koje koristimo",
        body: "Podatke delimo sa ograničenim brojem obrađivača, samo u meri potrebnoj za rad servisa i uz ugovorne obaveze poverljivosti i bezbednosti:\n\n• Hosting i infrastruktura — serveri, baza podataka i skladište datoteka.\n• Obrada plaćanja — Lemon Squeezy, za pretplate, račune i rad sa karticama.\n• Transakcioni email — naš email provajder, za poruke o nalogu, podsetnicima i naplati.\n• Messaging kanali — WhatsApp Business i Viber Business, samo kada uključite te kanale.\n• AI obrada — konfigurisani provajder asistenta, koji prima pitanje i kontekst vozila potreban za odgovor.\n• Nadzor grešaka i analitika — za dijagnostiku stabilnosti i agregiranu statistiku.\n\nNe prodajemo lične podatke i ne delimo ih za reklamiranje trećih strana.",
      },
      {
        title: "6. Međunarodni prenosi",
        body: "Naša produkciona infrastruktura je u Evropi. Pojedini obrađivači mogu obrađivati podatke izvan Evropskog ekonomskog prostora. U tim slučajevima se oslanjamo na odluku o adekvatnosti ili na Standardne ugovorne klauzule sa odgovarajućim zaštitnim merama.\n\nMožete nas pitati koji obrađivači učestvuju u određenoj funkciji i koji mehanizam prenosa se primenjuje.",
      },
      {
        title: "7. Koliko dugo čuvamo podatke",
        body: "Podaci o nalogu i vozilima — dok postoji vaš nalog. Brisanje vozila, dokumenta ili zapisa ga uklanja iz proizvoda, a rezervne kopije ističu po našem redovnom ciklusu.\n\nBrisanje naloga — na zahtev brišemo ili nepovratno anonimizujemo vaše lične podatke, osim gde je čuvanje zakonski obavezno.\n\nEvidencija naplate — čuva se zakonski propisani računovodstveni rok, obično nekoliko godina, i posle zatvaranja naloga.\n\nBezbednosni logovi — čuvaju se ograničeno vreme, proporcionalno otkrivanju zloupotreba i istrazi incidenata.",
      },
      {
        title: "8. Bezbednost",
        body: "Primenjujemo tehničke i organizacione mere primerene riziku: šifrovani prenos (HTTPS), heširane lozinke, kolačiće sesije ograničene na sajt, opcionu dvofaktorsku autentifikaciju za administratore, pristup administrativnim funkcijama po ulogama, autentifikovan pristup privatnim dokumentima umesto javnih URL-ova, validaciju otpremanja, ograničavanje zahteva na osetljivim rutama i audit evidenciju administrativnih radnji.\n\nNijedan sistem nije apsolutno bezbedan. Ako povreda podataka utiče na vaša prava, obavestićemo vas i nadležni nadzorni organ u skladu sa zakonom.",
      },
      {
        title: "9. Vaša prava",
        body: `U skladu sa važećim pravom, a posebno po GDPR-u, možete zahtevati:\n\n• pristup svojim ličnim podacima\n• ispravku netačnih podataka\n• brisanje podataka\n• ograničenje obrade\n• prenosivost podataka koje ste dali\n• prigovor na obradu zasnovanu na legitimnom interesu\n• povlačenje saglasnosti, bez uticaja na obradu koja je već izvršena\n\nPišite na ${EMAIL} sa „Privacy“ u naslovu. Odgovaramo u roku od jednog meseca i možemo zatražiti potvrdu identiteta pre postupanja.\n\nAko smatrate da vaš zahtev nije obrađen ispravno, možete podneti pritužbu organu za zaštitu podataka u zemlji svog prebivališta.`,
      },
      {
        title: "10. Kolačići i slične tehnologije",
        body: "Koristimo strogo neophodne kolačiće za autentifikaciju, upravljanje sesijom, bezbednost i pamćenje podešavanja interfejsa kao što je jezik. Oni su potrebni za rad servisa i ne koriste se za reklamiranje.\n\nNaša analitika radi na sopstvenoj infrastrukturi i konfigurisana je tako da izbegava praćenje između sajtova i reklamne profile.",
      },
      {
        title: "11. Deca",
        body: "Servis je namenjen odraslim osobama sposobnim da zaključe obavezujući ugovor. Ne prikupljamo svesno lične podatke dece. Ako mislite da nam je dete dostavilo lične podatke, kontaktirajte nas i obrisaćemo ih.",
      },
      {
        title: "12. Izmene ove politike",
        body: "Politiku možemo ažurirati u skladu sa razvojem proizvoda i pravnim zahtevima. Datum na vrhu uvek označava aktuelnu verziju. O bitnim izmenama načina korišćenja vaših podataka obavestićemo vas u proizvodu ili email-om pre nego što izmena stupi na snagu.",
      },
      {
        title: "13. Kontakt",
        body: `Zahtevi u vezi sa privatnošću i zaštitom podataka: ${EMAIL}`,
      },
    ],
  },

  terms: {
    eyebrow: "Pravno",
    title: "Uslovi korišćenja",
    metaDescription:
      "Uslovi korišćenja CarCare Digital — nalozi, pretplate, dozvoljena upotreba, vlasništvo nad sadržajem i odgovornost.",
    updated: UPDATED.sr,
    paragraphs: [
      "Ovi Uslovi korišćenja predstavljaju ugovor između vas i CarCare Digital za korišćenje carcaredigital.com i naših aplikacija. Kreiranjem naloga ili korišćenjem servisa prihvatate ih.",
      "Ako servis koristite u ime servisa, prodavca, rent-a-car firme ili flote, potvrđujete da ste ovlašćeni da prihvatite ove Uslove za tu organizaciju.",
    ],
    sections: [
      {
        title: "1. Servis",
        body: "CarCare Digital pruža digitalnu servisnu knjižicu i pasoš vozila, evidenciju troškova i goriva, podsetnike za održavanje, AI asistenta, PDF izveštaje, poslovne alate za servise i flote i marketplace vozila.\n\nProizvod razvijamo kontinuirano. Funkcije se mogu dodavati, menjati ili ukidati. Kada je funkcija eksperimentalna ili nedovršena, označavamo je u proizvodu, umesto da je predstavljamo kao završenu.",
      },
      {
        title: "2. Uslovi za korišćenje i vaš nalog",
        body: "Morate biti sposobni da zaključite obavezujući ugovor u svojoj jurisdikciji. Obavezujete se da date tačne podatke pri registraciji i da ih održavate ažurnim.\n\nOdgovorni ste za svoje pristupne podatke i za aktivnosti na svom nalogu. Administratorima izričito preporučujemo dvofaktorsku autentifikaciju. Obavestite nas bez odlaganja ako sumnjate na neovlašćen pristup.\n\nMožemo suspendovati ili zatvoriti naloge koji su duže vreme neaktivni, koji su otvoreni sa netačnim podacima ili koji krše ove Uslove.",
      },
      {
        title: "3. Paketi, cene i naplata",
        body: "Nudimo Free paket i plaćene pakete: Plus i Pro za privatne vozače, i Business za servise, prodavce, rent-a-car firme i flote. Ograničenja paketa — broj vozila, AI upotreba, prostor za dokumente i PDF izvoz — prikazana su na stranici cena i primenjuju se u proizvodu.\n\nPlaćeni paketi se naplaćuju unapred za svaki period preko procesora plaćanja. Cene su izražene u evrima i mogu biti prikazane sa ili bez poreza, u zavisnosti od vaše lokacije i pravila procesora.\n\nPretplate se automatski obnavljaju za isti period do otkazivanja. Kada nudimo ručnu ili crypto aktivaciju, pristup se dodeljuje za određeni rok i ne obnavlja se automatski; po isteku nalog se vraća na Free.\n\nCene možemo menjati za buduće periode naplate. Obavestićemo vas razumno unapred, a možete otkazati pre stupanja izmene na snagu.",
      },
      {
        title: "4. Otkazivanje i odustajanje",
        body: "Obnavljanje možete otkazati u svakom trenutku iz sekcije Naplata u nalogu, uključujući i korisnički portal procesora plaćanja. Otkazivanje zaustavlja buduće naplate; pristup plaćenim funkcijama traje do kraja perioda koji je već plaćen.\n\nPotrošači u EU i EEA imaju zakonsko pravo na odustajanje od ugovora na daljinu. Pošto se plaćene funkcije stavljaju na raspolaganje odmah, to pravo može biti ograničeno kada izvršenje počne uz vašu izričitu saglasnost.\n\nRefundacije, proporcionalni obračun i tačan postupak odustajanja opisani su u našoj Politici refundacije i otkazivanja, koja je deo ovih Uslova.",
      },
      {
        title: "5. Dozvoljena upotreba",
        body: "Obavezujete se da nećete:\n\n• otpremati nezakonit sadržaj, sadržaj koji krši prava ili namerno netačne podatke\n• unositi servisne zapise ili oglase za koje znate da su netačni, niti lažno predstavljati istoriju vozila\n• pokušavati neovlašćen pristup, ispitivati ili narušavati rad platforme, niti izbegavati kvote, ograničenja zahteva i ograničenja paketa\n• skrejpovati, preprodavati ili sistematski izvlačiti podatke bez pisane dozvole\n• koristiti funkcije komunikacije za neželjene masovne poruke\n• lažno se predstavljati kao druga osoba, servis ili firma\n\nMožemo suspendovati ili ukinuti pristup zbog postupanja koje šteti platformi, drugim korisnicima ili integritetu zapisa o vozilima.",
      },
      {
        title: "6. Vaš sadržaj i licenca koju nam dajete",
        body: "Zadržavate sva prava na podatke, dokumente i slike koje otpremate. Dajete nam neekskluzivnu, svetsku licencu bez naknade da taj sadržaj hostujemo, čuvamo, umnožavamo i obrađujemo isključivo radi pružanja i unapređenja servisa za vas — na primer za generisanje pasoša, izveštaja, podsetnika i odgovora asistenta.\n\nPotvrđujete da imate prava potrebna za otpremanje sadržaja i za njegovo deljenje kroz funkcije koje uključite. Vi kontrolišete objavljivanje pasoša vozila i možete ga ukinuti u svakom trenutku.",
      },
      {
        title: "7. Zapisi potvrđeni od servisa i marketplace",
        body: "Servisi koji objavljuju zapise na vozilo klijenta garantuju da su opisani radovi zaista izvedeni i da su podaci tačni. Povezivanje zapisa servisa sa vozilom vlasnika zahteva saglasnost vlasnika.\n\nNivoi poverenja na marketplace-u opisuju dokaze priložene oglasu, a ne garanciju stanja vozila. Oznaka Verified ili Certified znači da su određene provere evidentirane, ne da je vozilo bez nedostataka.\n\nTransakcije između kupca i prodavca zaključuju se direktno između njih. Nismo strana u prodaji, ne nastupamo kao agent ni escrow i ne garantujemo tačnost sadržaja oglasa koji su korisnici uneli.",
      },
      {
        title: "8. AI asistent",
        body: "Asistent daje informativne savete na osnovu vaših zapisa i opšteg znanja o vozilima. Može biti nepotpun ili pogrešan.\n\nNije zamena za pregled ili savet kvalifikovanog automehaničara i ne sme se koristiti za odluke koje utiču na bezbednost. Sumnju na neispravnost uvek dajte na stručnu proveru. Upotreba AI podleže kvotama vašeg paketa.",
      },
      {
        title: "9. Dostupnost i podrška",
        body: "Radimo na tome da servis bude dostupan i da vaši podaci budu bezbedni, i redovno pravimo rezervne kopije. Međutim, ne garantujemo neprekidan rad bez grešaka na Free paketu ni bez posebnog ugovora o nivou usluge.\n\nOdržavanje, prekidi kod trećih strana i faktori van naše kontrole mogu izazvati prekide. Podršku pružamo email-om, obično sa odgovorom u roku od jednog do dva radna dana.",
      },
      {
        title: "10. Usluge trećih strana",
        body: "Servis integriše treće strane, uključujući obradu plaćanja, dostavu email-a, messaging kanale, AI provajdere i infrastrukturu. Korišćenje tih funkcija podleže i uslovima odgovarajućeg provajdera.\n\nNe odgovaramo za postupke, propuste ili prekide trećih strana koji su van naše razumne kontrole.",
      },
      {
        title: "11. Intelektualna svojina",
        body: "Platforma, uključujući softver, dizajn, brend i dokumentaciju, pripada CarCare Digital i njegovim licencodavcima. Ovi Uslovi vam daju ograničeno, opozivo i neprenosivo pravo korišćenja servisa, i nikakva prava na naš izvorni kod, zaštitne znake ili dizajn izvan te upotrebe.",
      },
      {
        title: "12. Ograničenje odgovornosti",
        body: "U najvećoj meri dozvoljenoj zakonom, servis se pruža „takav kakav je“ i „prema dostupnosti“, bez podrazumevanih garancija podobnosti za određenu namenu.\n\nNe odgovaramo za indirektnu ili poslednu štetu, izgubljenu zaradu, izgubljenu prodajnu vrednost ili gubitak podataka izvan naše zakonske odgovornosti. Gde se odgovornost ne može isključiti, ograničena je na iznos koji ste nam platili za servis u dvanaest meseci pre nastanka događaja.\n\nNijedna odredba ne ograničava odgovornost za nameru, grubu nepažnju, telesnu povredu ili odgovornost koja se po zakonu ne može ograničiti. Obavezna prava potrošača ostaju nedirnuta.",
      },
      {
        title: "13. Suspenzija i prekid",
        body: "Možete prestati da koristite servis i zahtevati brisanje naloga u svakom trenutku. Možemo suspendovati ili ukinuti pristup ako bitno prekršite ove Uslove, ako to zakon zahteva ili ako vaše korišćenje ugrožava bezbednost i integritet platforme.\n\nPrekidom se plaćeni pristup završava, a sa vašim podacima postupamo kako je opisano u Politici privatnosti. Preporučujemo da izvezete zapise pre zahteva za brisanje.",
      },
      {
        title: "14. Izmene Uslova",
        body: "Uslove možemo ažurirati u skladu sa razvojem proizvoda i pravnim zahtevima. Datum na vrhu označava aktuelnu verziju. O bitnim izmenama obaveštavamo razumno unapred u proizvodu ili email-om. Nastavak korišćenja posle stupanja na snagu znači prihvatanje.",
      },
      {
        title: "15. Merodavno pravo i sporovi",
        body: "Na ove Uslove primenjuje se pravo mesta našeg poslovanja, bez uticaja na obavezne odredbe o zaštiti potrošača zemlje vašeg prebivališta, koje se na vas kao potrošača i dalje primenjuju.\n\nPre pokretanja formalnog postupka kontaktirajte nas da probamo da rešimo stvar direktno. Većina sporova su pitanja naplate ili naloga koja rešavamo email-om.",
      },
      {
        title: "16. Kontakt",
        body: `Pitanja o ovim Uslovima: ${EMAIL}`,
      },
    ],
  },

  refund: {
    eyebrow: "Pravno",
    title: "Politika refundacije i otkazivanja",
    metaDescription:
      "Kako funkcionišu otkazivanje, odustajanje i refundacija za CarCare Digital pretplate, uključujući prava potrošača u EU.",
    updated: UPDATED.sr,
    paragraphs: [
      "Ova politika objašnjava kako da otkažete CarCare Digital pretplatu, kada vraćamo novac i kako se primenjuju zakonska prava potrošača. Deo je naših Uslova korišćenja.",
      "Ako vam potrošačko pravo vaše zemlje daje jača prava od ove politike, primenjuju se ta prava.",
    ],
    sections: [
      {
        title: "1. Obim primene",
        body: "Politika pokriva plaćene CarCare Digital pakete: Plus i Pro za privatne vozače, i Business za servise, prodavce, rent-a-car firme i flote. Primenjuje se na plaćanja karticom kroz našeg procesora plaćanja i, gde je dostupno, na ručne ili crypto aktivacije.\n\nFree paket se ne naplaćuje, pa za samu Free upotrebu nema šta da se refundira.",
      },
      {
        title: "2. Kako funkcioniše naplata",
        body: "Plaćeni paketi se naplaćuju unapred za svaki period — mesečno ili godišnje, prema izboru na plaćanju. Plaćanja karticom obrađuje Lemon Squeezy. Porez se može dodati u zavisnosti od vaše lokacije i pravila procesora.\n\nPretplate se automatski obnavljaju na kraju svakog perioda dok ne otkažete obnavljanje. Ručne ili crypto aktivacije važe određeni rok i jednostavno isteknu, a nalog se vraća na Free.",
      },
      {
        title: "3. Kako da otkažete",
        body: "Obnavljanje možete otkazati sami u svakom trenutku:\n\n1. Otvorite Naplatu u svom nalogu.\n2. Otvorite korisnički portal i otkažite pretplatu.\n\nOtkazivanje onlajn je jednostavno kao i pretplata — ne morate prvo da kontaktirate podršku. Ako ne možete da otvorite portal, pišite nam i mi ćemo otkazati obnavljanje i potvrditi pisanim putem.\n\nPosle otkazivanja zadržavate plaćene funkcije do kraja već plaćenog perioda, a zatim se paket vraća na Free. Otkazivanje pretplate ne briše nalog, vozila ni dokumente.",
      },
      {
        title: "4. Pravo na odustajanje za potrošače u EU i EEA",
        body: `Ako ste potrošač u EU ili EEA, imate 14 dana od zaključenja ugovora da odustanete bez navođenja razloga.\n\nPošto se plaćene funkcije otključavaju odmah, tražimo vašu izričitu saglasnost da izvršenje počne bez odlaganja i vašu potvrdu da gubite pravo na odustajanje kada usluga bude u potpunosti izvršena. Kada je izvršenje samo delimično, možete dugovati proporcionalan iznos za period koji ste koristili.\n\nZa odustajanje koristite funkciju otkazivanja u sekciji Naplata ili pošaljite nedvosmislenu izjavu na ${EMAIL} sa naslovom „Withdrawal“. Navedite email naloga i datum kupovine. Potvrđujemo prijem sa vremenskom oznakom i vraćamo dugovani iznos u roku od 14 dana od te potvrde, na originalno sredstvo plaćanja.`,
      },
      {
        title: "5. Refundacija — opšte pravilo",
        body: "CarCare Digital je digitalna pretplata koja se isporučuje odmah posle kupovine. Izvan zakonskog roka za odustajanje i slučajeva navedenih ispod, naknada za period koji je već počeo se u pravilu ne refundira, i ne vraćamo novac za neiskorišćeno vreme u okviru mesečnog perioda.",
      },
      {
        title: "6. Kada refundiramo",
        body: "Refundiramo u celini ili delimično, po svojoj oceni ili kada zakon to zahteva, na primer:\n\n• Dupla naplata ili greška u naplati na našoj strani.\n• Naplata izvršena posle otkazivanja koje je trebalo da je spreči.\n• Duži prekid rada koji nam se može pripisati, gde je kredit ili delimična refundacija pravično rešenje.\n• Godišnji paketi otkazani u roku od 14 dana od prve naplate, kada se primenjuje zakonsko pravo na odustajanje.\n• Plaćena funkcija koja nije radila kako je opisano i koju nismo mogli da ispravimo u razumnom roku.\n\nZa godišnje pakete otkazane posle roka za odustajanje možemo, kao meru dobre volje, ponuditi proporcionalni kredit za cele neiskorišćene mesece. To nije pravo na koje se možete pozvati.",
      },
      {
        title: "7. Šta ne refundiramo",
        body: "• Periode koji su već protekli i delimične mesece na mesečnim paketima.\n• Naplate gde je nalog suspendovan ili ukinut zbog kršenja Uslova.\n• Crypto ili ručne aktivacije posle početka roka, osim kada zakon nalaže — kursne razlike i mrežne provizije se nikada ne vraćaju.\n• Troškove trećih strana koje ste imali odvojeno, kao bankarske provizije.\n• Nezadovoljstvo rezultatima AI asistenta, koji je po prirodi informativan.",
      },
      {
        title: "8. Kako da zatražite refundaciju",
        body: `Pišite na ${EMAIL} sa naslovom „Refund request“ i navedite:\n\n• email adresu naloga\n• datum i iznos plaćanja\n• naziv paketa (Plus, Pro ili Business)\n• referencu računa, ako je imate\n• kratak opis razloga\n\nPrijem zahteva potvrđujemo u roku od 2 radna dana, a odluku donosimo u roku od 5 radnih dana, tražeći dodatna pojašnjenja samo kada je potrebno. Odobrene refundacije vraćamo na originalno sredstvo plaćanja preko procesora; vašoj banci može biti potrebno još nekoliko radnih dana za knjiženje.`,
      },
      {
        title: "9. Business, servisne i flotne pretplate",
        body: "Business paketi su poslovni ugovori. Zakonsko pravo potrošača na odustajanje ne primenjuje se na kupovine u poslovne svrhe.\n\nOtkazivanje zaustavlja obnavljanje na kraju tekućeg roka, a naknada za tekući rok ostaje dospela. Kada pisanim putem dogovorimo posebne uslove, duže trajanje ili naplatu po fakturi, ti uslovi imaju prednost nad ovim odeljkom.",
      },
      {
        title: "10. Chargeback",
        body: "Kontaktirajte nas pre nego što uputite spor banci. Problem naplate obično rešavamo brže od chargeback postupka, a spor zamrzava plaćanje dok se ne ispita.\n\nNeosnovani chargeback može dovesti do suspenzije plaćenih funkcija dok predmet ne razmotrimo. Uvek ćemo dostaviti evidenciju transakcije potrebnu za rešavanje opravdanog spora.",
      },
      {
        title: "11. Vaša zakonska prava",
        body: "Ništa u ovoj politici ne ograničava obavezna prava potrošača po važećem pravu, uključujući prava u vezi sa uslugama koje nisu pružene kako je opisano. Ako je odredba ove politike u sukobu sa tim pravima, primenjuje se zakon.",
      },
      {
        title: "12. Kontakt",
        body: `Naplata, otkazivanje i refundacije: ${EMAIL}`,
      },
    ],
  },
};

const de = {
  about: {
    eyebrow: "Unternehmen",
    title: "Über CarCare Digital",
    metaDescription:
      "CarCare Digital entwickelt das verifizierte digitale Serviceheft und den Fahrzeugpass — eine Wartungshistorie, die beim Fahrzeug bleibt und beim Verkauf belegbar ist.",
    paragraphs: [
      "CarCare Digital gibt es, damit die Fahrzeughistorie belegbar wird. Ein Auto ist für die meisten Menschen eine der größten Anschaffungen — trotzdem liegt der Wartungsnachweis meist in einer Mappe im Handschuhfach, in der lokalen Software einer Werkstatt oder gar nirgends.",
      "Wir überführen diese verstreuten Belege in ein strukturiertes digitales Serviceheft und einen teilbaren Fahrzeugpass, damit der Wert guter Wartung für Versicherer, Werkstätten und den nächsten Eigentümer sichtbar wird.",
    ],
    sections: [
      {
        title: "Das Problem, an dem wir arbeiten",
        body: "Gestempelte Servicehefte gehen verloren, werden gefälscht oder Jahre später aus dem Gedächtnis ausgefüllt. Käufer können ein wirklich gepflegtes Fahrzeug nicht von einem vernachlässigten unterscheiden und kalkulieren deshalb den schlechtesten Fall ein. Wer alles rechtzeitig gemacht hat, kann es nicht belegen.\n\nDas Ergebnis ist ein Gebrauchtwagenmarkt, auf dem ehrliche Verkäufer Geld verlieren und verdeckte Mängel von Eigentümer zu Eigentümer weiterwandern.",
      },
      {
        title: "So funktioniert die Vertrauenskette",
        body: "Einträge in CarCare Digital tragen ihre Herkunft.\n\n• Selbst erfasst — der Eigentümer dokumentiert die Arbeit, mit Belegen und Fotos.\n• Werkstattbestätigt — eine registrierte Werkstatt veröffentlicht den Eintrag auf dem Fahrzeug des Eigentümers, sodass der Betrieb dafür einsteht, der die Arbeit ausgeführt hat.\n• Fahrzeugpass — der Eigentümer entscheidet, was teilbar wird, und erzeugt einen QR-Link, den jeder ohne Konto öffnen kann.\n\nDiese Trennung ist Absicht. Ein Käufer soll nicht nur sehen, was gemacht wurde, sondern auch, wer dafür einsteht.",
      },
      {
        title: "Für Fahrer",
        body: "Jedes Fahrzeug erhält eine vollständige Akte: Servicehistorie mit Anhängen, Kosten und Verbrauch, Dokumente wie Versicherung und Zulassung sowie Wartungserinnerungen per E-Mail, WhatsApp oder Viber.\n\nDer AI-Assistent antwortet auf Basis Ihrer eigenen Einträge und Laufleistung — inklusive Fehlercode-Abfragen — statt mit allgemeinen Ratschlägen. Plus und Pro exportieren einen PDF-Bericht für Käufer oder Versicherer.",
      },
      {
        title: "Für Werkstätten, Händler und Flotten",
        body: "Business-Konten erhalten Kunden- und Fahrzeugakten, Aufträge, einen Kalender, Kommunikationsvorlagen für E-Mail und Messaging-Kanäle, Team-Plätze und eine öffentliche Werkstattseite.\n\nBestätigt eine Werkstatt einen Serviceeintrag am Kundenfahrzeug, profitieren beide Seiten: der Kunde erhält eine überprüfbare Historie, und die Arbeit der Werkstatt bleibt nach der Übergabe am Fahrzeug dokumentiert.",
      },
      {
        title: "Ein Marktplatz auf Basis von Nachweisen",
        body: "Unser Marktplatz sortiert Anzeigen nach Nachweisen, nicht nach Werbebudget. Basic-Anzeigen funktionieren wie klassische Kleinanzeigen. Verified ergänzt VIN-Prüfungen, Servicehistorie und einen Fahrzeug-Score. Certified ergänzt eine vollständige Diagnose- und Serviceprüfung.\n\nDas Ziel ist einfach: Käufer sollen wissen, was sie kaufen, und ein gut dokumentiertes Fahrzeug soll seinen realen Wert erzielen.",
      },
      {
        title: "Wie wir arbeiten",
        body: "• Ihre Daten gehören Ihnen. Sie können sie exportieren und löschen.\n• Wir verkaufen keine personenbezogenen Daten und setzen keine Werbetracker ein.\n• Öffentliche Fahrzeugpässe zeigen nur, was Sie ausdrücklich veröffentlichen, und lassen sich jederzeit zurückziehen.\n• Private Dokumente werden über authentifizierte Links ausgeliefert, nicht über öffentliche Speicher-URLs.\n• Wir nutzen datenschutzfreundliche, selbst gehostete Analytics statt Werbenetzwerke.",
      },
      {
        title: "Wo wir heute stehen",
        body: "Wir beschreiben das Produkt lieber genau als optimistisch.\n\nHeute verfügbar: Web-Anwendung, digitales Serviceheft, Fahrzeugpass mit QR-Freigabe, Kosten, Tankbuch, Erinnerungen, AI-Assistent, PDF-Berichte, Werkstatt-Tools und Marktplatz.\n\nIn Arbeit: native Mobile-Apps, tiefere VIN- und Bewertungsdaten sowie Belegerkennung. Funktionen in Entwicklung sind im Produkt und in unserer Tarifdokumentation entsprechend gekennzeichnet.",
      },
      {
        title: "Kontakt",
        body: `Produktfragen, Werkstatt-Onboarding, Partnerschaften und Presse: ${EMAIL}.\n\nWir lesen jede Nachricht und antworten in der Regel innerhalb von einem bis zwei Werktagen.`,
      },
    ],
  },

  contact: {
    eyebrow: "Support",
    title: "Kontakt",
    metaDescription:
      "Kontaktieren Sie CarCare Digital für Support, Werkstatt-Onboarding, Abrechnungsfragen, Partnerschaften und Datenschutzanfragen.",
    paragraphs: [
      "Wir bearbeiten Support per E-Mail, damit jede Anfrage schriftlich nachvollziehbar bleibt. Die meisten Fragen beantworten wir innerhalb von einem bis zwei Werktagen.",
      "Damit wir gleich im ersten Antwortschreiben helfen können, nennen Sie bitte die E-Mail-Adresse Ihres Kontos und, falls relevant, das betroffene Fahrzeug oder die Rechnung.",
    ],
    sections: [
      {
        title: "Worum es gehen kann",
        body: "• Konto- und Anmeldeprobleme\n• Fahrzeuge, Serviceeinträge, Dokumente und Pass-Freigaben\n• Abrechnung, Rechnungen, Tarifwechsel und Rückerstattungsanfragen\n• Onboarding für Werkstätten, Händler und Flotten\n• Marktplatz-Anzeigen und Verifizierung\n• Sicherheitsmeldungen, Partnerschaften und Presse",
      },
      {
        title: "Betreffzeilen für schnellere Bearbeitung",
        body: '• „Billing“ — Rechnungen, Tarifwechsel, Zahlungsprobleme\n• „Refund request“ — siehe Rückerstattungs- und Kündigungsrichtlinie\n• „Privacy“ — Auskunft, Korrektur, Löschung oder Export Ihrer Daten\n• „Security“ — Verdacht auf Sicherheitslücke oder kompromittiertes Konto\n• „Business“ — Werkstatt, Händler, Mietwagen oder Flotte',
      },
      {
        title: "Meldung von Sicherheitslücken",
        body: "Wenn Sie eine Schwachstelle gefunden haben, schreiben Sie uns mit dem Betreff „Security“, einer Beschreibung und Schritten zur Reproduktion. Bitte testen Sie nicht an Konten oder Daten anderer Personen. Wir bestätigen den Eingang und halten Sie während der Prüfung informiert.",
      },
    ],
    emailLabel: "E-Mail",
    email: EMAIL,
    note: "Bitte ergänzen Sie bei Datenschutzanfragen „Privacy“ im Betreff, damit wir die gesetzlichen Fristen einhalten können.",
  },

  privacy: {
    eyebrow: "Rechtliches",
    title: "Datenschutzerklärung",
    metaDescription:
      "Wie CarCare Digital personenbezogene Daten erhebt, nutzt, weitergibt und schützt — einschließlich Ihrer Rechte nach der DSGVO.",
    updated: UPDATED.de,
    paragraphs: [
      "Diese Datenschutzerklärung erläutert, welche personenbezogenen Daten CarCare Digital bei der Nutzung von carcaredigital.com und unserer Anwendungen verarbeitet, zu welchen Zwecken, an wen wir sie weitergeben und welche Rechte Sie ausüben können.",
      "Wir bemühen uns um Verständlichkeit. Wo wir eine rechtliche Aussage treffen, erklären wir möglichst auch, was sie praktisch bedeutet.",
    ],
    sections: [
      {
        title: "1. Verantwortlichkeit",
        body: `CarCare Digital betreibt die Plattform carcaredigital.com und ist Verantwortlicher für die dort verarbeiteten personenbezogenen Daten.\n\nFür alle Datenschutzanliegen, einschließlich der Ausübung Ihrer Rechte, wenden Sie sich an ${EMAIL} mit „Privacy“ im Betreff.\n\nNutzt eine Werkstatt, ein Händler oder ein Flottenbetrieb die Plattform zur Verwaltung eigener Kunden, ist dieses Unternehmen Verantwortlicher für seine Kundendaten und wir handeln als Auftragsverarbeiter nach unseren Geschäftsbedingungen.`,
      },
      {
        title: "2. Welche Daten wir erheben",
        body: "Kontodaten — E-Mail-Adresse, Passwort-Hash, Name, Sprache, Land, Telefonnummer bei Angabe, Benachrichtigungseinstellungen und Tarifstatus.\n\nFahrzeug- und Wartungsdaten — Fahrzeuge, Laufleistung, VIN bei Eingabe, Serviceeinträge, Teile, Werkstätten, Kosten, Tankeinträge, Erinnerungen, Fehlercodes sowie hochgeladene Dokumente und Fotos.\n\nDaten des AI-Assistenten — Ihre Fragen und die erhaltenen Antworten samt Fahrzeugkontext, damit der Assistent Verlauf führen und Tarifkontingente durchsetzen kann.\n\nAbrechnungsdaten — Tarif, Abrechnungszeitraum, Abo-Status und Zahlungskennungen unseres Zahlungsdienstleisters. Vollständige Kartennummern speichern wir nicht; Kartendaten verarbeitet der Dienstleister.\n\nMarktplatzdaten — veröffentlichte Anzeigen, Fotos, Eingaben zum Fahrzeug-Score und Nachrichten mit Käufern oder Verkäufern.\n\nTechnische und Sicherheitsdaten — IP-Adresse, Geräte- und Browserinformationen, Zeitstempel, Authentifizierungs- und Administrationsereignisse, Zähler für Ratenbegrenzung und Fehlerdiagnosen.\n\nAnalysedaten — aggregierte, datenschutzfreundliche Nutzungsstatistiken über unsere selbst gehostete Analytics-Instanz. Wir verwenden keine Werbetracker Dritter und kein seitenübergreifendes Profiling.",
      },
      {
        title: "3. Zwecke und Rechtsgrundlagen",
        body: "Vertragserfüllung — Einrichtung und Betrieb Ihres Kontos, Speicherung Ihrer Fahrzeugdaten, Erzeugung von Pässen und Berichten, Versand der von Ihnen konfigurierten Erinnerungen, Betrieb des Assistenten und der bezahlten Tarife.\n\nBerechtigte Interessen — Sicherheit und Verfügbarkeit des Dienstes, Missbrauchs- und Betrugsprävention, Ratenbegrenzung, Fehlerdiagnose und Produktverbesserung anhand aggregierter Nutzungsdaten.\n\nEinwilligung — optionale Benachrichtigungskanäle wie WhatsApp oder Viber, optionale Marketingnachrichten und jede Verarbeitung, für die wir ausdrücklich um Erlaubnis bitten. Sie können die Einwilligung jederzeit widerrufen.\n\nRechtliche Verpflichtung — Buchhaltungs- und Steuerunterlagen sowie die Beantwortung rechtmäßiger Behördenanfragen.",
      },
      {
        title: "4. Öffentliche Freigabe des Fahrzeugpasses",
        body: "Ein Fahrzeugpass ist standardmäßig privat. Beim Veröffentlichen entsteht ein Link, den jeder Inhaber ohne Konto öffnen kann und der nur die von Ihnen aktivierten Kategorien anzeigt.\n\nSie können die Veröffentlichung jederzeit zurückziehen; der öffentliche Link wird dadurch ungültig. Behandeln Sie einen veröffentlichten Link als öffentliche Information: Wer ihn erhält, kann ihn weitergeben.",
      },
      {
        title: "5. Eingesetzte Dienstleister",
        body: "Wir geben Daten an eine begrenzte Zahl von Auftragsverarbeitern weiter, nur im erforderlichen Umfang und unter vertraglichen Vertraulichkeits- und Sicherheitspflichten:\n\n• Hosting und Infrastruktur — Server, Datenbank und Objektspeicher.\n• Zahlungsabwicklung — Lemon Squeezy, für Abonnements, Rechnungen und Kartenzahlungen.\n• Transaktions-E-Mail — unser E-Mail-Dienstleister für Konto-, Erinnerungs- und Abrechnungsnachrichten.\n• Messaging-Kanäle — WhatsApp Business und Viber Business, nur bei Aktivierung dieser Kanäle.\n• AI-Verarbeitung — der konfigurierte Assistenz-Anbieter, der Frage und erforderlichen Fahrzeugkontext erhält.\n• Fehlerüberwachung und Analytics — für Stabilitätsdiagnosen und aggregierte Statistiken.\n\nWir verkaufen keine personenbezogenen Daten und geben sie nicht für Werbung Dritter weiter.",
      },
      {
        title: "6. Internationale Übermittlungen",
        body: "Unsere Produktionsinfrastruktur wird in Europa betrieben. Einzelne Dienstleister können Daten außerhalb des Europäischen Wirtschaftsraums verarbeiten. In diesen Fällen stützen wir uns auf einen Angemessenheitsbeschluss oder auf Standardvertragsklauseln mit geeigneten Garantien.\n\nSie können erfragen, welche Dienstleister an einer bestimmten Funktion beteiligt sind und welcher Übermittlungsmechanismus gilt.",
      },
      {
        title: "7. Speicherdauer",
        body: "Konto- und Fahrzeugdaten — solange Ihr Konto besteht. Das Löschen eines Fahrzeugs, Dokuments oder Eintrags entfernt es aus dem Produkt; Backups laufen im regulären Zyklus aus.\n\nKontolöschung — auf Anfrage löschen oder unwiderruflich anonymisieren wir Ihre personenbezogenen Daten, außer bei gesetzlicher Aufbewahrungspflicht.\n\nAbrechnungsunterlagen — Aufbewahrung für die gesetzliche handels- und steuerrechtliche Frist, typischerweise mehrere Jahre, auch nach Kontoschließung.\n\nSicherheitsprotokolle — Aufbewahrung für einen begrenzten, der Missbrauchserkennung angemessenen Zeitraum.",
      },
      {
        title: "8. Sicherheit",
        body: "Wir treffen dem Risiko angemessene technische und organisatorische Maßnahmen: verschlüsselte Übertragung (HTTPS), gehashte Passwörter, auf die Website beschränkte Sitzungscookies, optionale Zwei-Faktor-Authentifizierung für Administratoren, rollenbasierten Zugriff auf Administrationsfunktionen, authentifizierten Zugriff auf private Dokumente anstelle öffentlicher Datei-URLs, Upload-Prüfung, Ratenbegrenzung sensibler Endpunkte und Audit-Protokolle administrativer Handlungen.\n\nKein System ist absolut sicher. Betrifft eine Datenschutzverletzung Ihre Rechte, informieren wir Sie und die zuständige Aufsichtsbehörde entsprechend den gesetzlichen Vorgaben.",
      },
      {
        title: "9. Ihre Rechte",
        body: `Nach geltendem Recht, insbesondere nach der DSGVO, können Sie verlangen:\n\n• Auskunft über Ihre personenbezogenen Daten\n• Berichtigung unrichtiger Daten\n• Löschung Ihrer Daten\n• Einschränkung der Verarbeitung\n• Datenübertragbarkeit der von Ihnen bereitgestellten Daten\n• Widerspruch gegen eine Verarbeitung auf Grundlage berechtigter Interessen\n• Widerruf einer Einwilligung, ohne Auswirkung auf bereits erfolgte Verarbeitung\n\nSchreiben Sie an ${EMAIL} mit „Privacy“ im Betreff. Wir antworten innerhalb eines Monats und können zuvor eine Identitätsbestätigung anfordern.\n\nSind Sie mit der Bearbeitung nicht einverstanden, können Sie sich bei der Datenschutzbehörde Ihres Wohnsitzlandes beschweren.`,
      },
      {
        title: "10. Cookies und ähnliche Technologien",
        body: "Wir verwenden unbedingt erforderliche Cookies für Authentifizierung, Sitzungsverwaltung, Sicherheit und das Speichern von Einstellungen wie der Sprache. Sie sind für den Betrieb notwendig und werden nicht für Werbung genutzt.\n\nUnsere Analytics läuft auf eigener Infrastruktur und ist so konfiguriert, dass seitenübergreifendes Tracking und Werbeprofile vermieden werden.",
      },
      {
        title: "11. Kinder",
        body: "Der Dienst richtet sich an Erwachsene, die einen verbindlichen Vertrag schließen können. Wir erheben nicht bewusst Daten von Kindern. Sollte ein Kind uns Daten übermittelt haben, kontaktieren Sie uns — wir löschen sie.",
      },
      {
        title: "12. Änderungen dieser Erklärung",
        body: "Wir aktualisieren diese Erklärung entsprechend der Produkt- und Rechtsentwicklung. Das Datum oben nennt die aktuelle Fassung. Wesentliche Änderungen der Datennutzung teilen wir vorab im Produkt oder per E-Mail mit.",
      },
      {
        title: "13. Kontakt",
        body: `Datenschutzanfragen: ${EMAIL}`,
      },
    ],
  },

  terms: {
    eyebrow: "Rechtliches",
    title: "Nutzungsbedingungen",
    metaDescription:
      "Die Bedingungen für die Nutzung von CarCare Digital — Konten, Abonnements, zulässige Nutzung, Inhalte und Haftung.",
    updated: UPDATED.de,
    paragraphs: [
      "Diese Nutzungsbedingungen bilden den Vertrag zwischen Ihnen und CarCare Digital über die Nutzung von carcaredigital.com und unserer Anwendungen. Mit der Kontoerstellung oder Nutzung des Dienstes akzeptieren Sie sie.",
      "Nutzen Sie den Dienst für eine Werkstatt, einen Händler, ein Mietwagenunternehmen oder eine Flotte, bestätigen Sie, dass Sie zur Annahme dieser Bedingungen für diese Organisation befugt sind.",
    ],
    sections: [
      {
        title: "1. Der Dienst",
        body: "CarCare Digital bietet ein digitales Serviceheft und einen Fahrzeugpass, Kosten- und Verbrauchserfassung, Wartungserinnerungen, einen AI-Assistenten, PDF-Berichte, Geschäftswerkzeuge für Werkstätten und Flotten sowie einen Fahrzeugmarktplatz.\n\nWir entwickeln das Produkt laufend weiter. Funktionen können ergänzt, geändert oder eingestellt werden. Experimentelle oder unfertige Funktionen kennzeichnen wir im Produkt, anstatt sie als abgeschlossen darzustellen.",
      },
      {
        title: "2. Voraussetzungen und Ihr Konto",
        body: "Sie müssen in Ihrer Rechtsordnung einen verbindlichen Vertrag schließen können. Sie verpflichten sich zu zutreffenden und aktuellen Registrierungsangaben.\n\nSie sind für Ihre Zugangsdaten und für Aktivitäten in Ihrem Konto verantwortlich. Administratoren empfehlen wir ausdrücklich die Zwei-Faktor-Authentifizierung. Melden Sie unbefugten Zugriff unverzüglich.\n\nWir können Konten sperren oder schließen, die längere Zeit inaktiv sind, mit falschen Angaben erstellt wurden oder gegen diese Bedingungen verstoßen.",
      },
      {
        title: "3. Tarife, Preise und Abrechnung",
        body: "Wir bieten einen Free-Tarif sowie bezahlte Tarife: Plus und Pro für private Fahrer und Business für Werkstätten, Händler, Mietwagenunternehmen und Flotten. Tarifgrenzen — etwa Fahrzeuganzahl, AI-Nutzung, Speicher und PDF-Export — sind auf der Preisseite ausgewiesen und im Produkt durchgesetzt.\n\nBezahlte Tarife werden je Abrechnungszeitraum im Voraus über unseren Zahlungsdienstleister abgerechnet. Preise sind in Euro angegeben und können je nach Standort und Vorgaben des Dienstleisters mit oder ohne Steuern dargestellt werden.\n\nAbonnements verlängern sich automatisch um denselben Zeitraum bis zur Kündigung. Bei manueller oder Krypto-Aktivierung gilt eine feste Laufzeit ohne automatische Verlängerung; nach Ablauf wechselt das Konto zu Free.\n\nWir können Preise für künftige Abrechnungszeiträume ändern. Wir informieren angemessen vorab, und Sie können vor Wirksamwerden kündigen.",
      },
      {
        title: "4. Kündigung und Widerruf",
        body: "Sie können die Verlängerung jederzeit im Bereich Abrechnung Ihres Kontos kündigen, auch über das Kundenportal des Zahlungsdienstleisters. Die Kündigung beendet künftige Abbuchungen; bezahlte Funktionen bleiben bis zum Ende des bereits bezahlten Zeitraums verfügbar.\n\nVerbraucher in der EU und im EWR haben ein gesetzliches Widerrufsrecht bei Fernabsatzverträgen. Da bezahlte Funktionen sofort bereitgestellt werden, kann dieses Recht eingeschränkt sein, sobald die Ausführung mit Ihrer ausdrücklichen Zustimmung begonnen hat.\n\nRückerstattungen, anteilige Beträge und das genaue Widerrufsverfahren beschreibt unsere Rückerstattungs- und Kündigungsrichtlinie, die Teil dieser Bedingungen ist.",
      },
      {
        title: "5. Zulässige Nutzung",
        body: "Sie verpflichten sich, nicht:\n\n• rechtswidrige, rechteverletzende oder bewusst falsche Inhalte hochzuladen\n• Serviceeinträge oder Anzeigen zu erfassen, die Sie als unzutreffend kennen, oder eine Fahrzeughistorie falsch darzustellen\n• unbefugten Zugriff zu versuchen, die Plattform zu untersuchen oder zu stören, oder Kontingente, Ratenbegrenzungen und Tarifgrenzen zu umgehen\n• Daten ohne schriftliche Erlaubnis zu scrapen, weiterzuverkaufen oder systematisch zu extrahieren\n• Kommunikationsfunktionen für unerwünschte Massennachrichten zu nutzen\n• sich als andere Person, Werkstatt oder Firma auszugeben\n\nWir können den Zugang bei Verhalten sperren oder beenden, das der Plattform, anderen Nutzern oder der Integrität der Fahrzeugdaten schadet.",
      },
      {
        title: "6. Ihre Inhalte und die eingeräumte Lizenz",
        body: "Sie behalten alle Rechte an Daten, Dokumenten und Bildern, die Sie hochladen. Sie räumen uns ein nicht ausschließliches, weltweites, unentgeltliches Recht ein, diese Inhalte zu hosten, zu speichern, zu vervielfältigen und zu verarbeiten, ausschließlich um den Dienst für Sie zu betreiben und zu verbessern — etwa zur Erzeugung von Pässen, Berichten, Erinnerungen und Assistenzantworten.\n\nSie bestätigen, die erforderlichen Rechte für das Hochladen und Teilen über die von Ihnen aktivierten Funktionen zu besitzen. Die Veröffentlichung eines Fahrzeugpasses steuern Sie selbst und können sie jederzeit zurückziehen.",
      },
      {
        title: "7. Werkstattbestätigte Einträge und Marktplatz",
        body: "Werkstätten, die Einträge am Kundenfahrzeug veröffentlichen, sichern zu, dass die beschriebenen Arbeiten tatsächlich ausgeführt wurden und die Angaben zutreffen. Die Verknüpfung eines Werkstatteintrags mit dem Fahrzeug eines Eigentümers erfordert dessen Zustimmung.\n\nVertrauensstufen im Marktplatz beschreiben die einer Anzeige beigefügten Nachweise, nicht eine Zustandsgarantie. „Verified“ oder „Certified“ bedeutet, dass bestimmte Prüfungen dokumentiert wurden, nicht dass das Fahrzeug mängelfrei ist.\n\nGeschäfte zwischen Käufer und Verkäufer werden unmittelbar zwischen diesen geschlossen. Wir sind nicht Vertragspartei, handeln nicht als Vermittler oder Treuhänder und gewährleisten nicht die Richtigkeit nutzergenerierter Anzeigeninhalte.",
      },
      {
        title: "8. AI-Assistent",
        body: "Der Assistent liefert informative Hinweise auf Basis Ihrer Einträge und allgemeinen Fahrzeugwissens. Diese können unvollständig oder falsch sein.\n\nEr ersetzt keine Untersuchung oder Beratung durch eine qualifizierte Fachkraft und darf nicht für sicherheitsrelevante Entscheidungen zugrunde gelegt werden. Lassen Sie vermutete Mängel stets fachlich prüfen. Die AI-Nutzung unterliegt den Kontingenten Ihres Tarifs.",
      },
      {
        title: "9. Verfügbarkeit und Support",
        body: "Wir arbeiten daran, den Dienst verfügbar und Ihre Daten sicher zu halten, und führen regelmäßige Backups durch. Einen unterbrechungs- und fehlerfreien Betrieb garantieren wir jedoch nicht im Free-Tarif und nicht ohne gesonderte Service-Level-Vereinbarung.\n\nWartung, Ausfälle Dritter und Umstände außerhalb unserer Kontrolle können zu Unterbrechungen führen. Support erfolgt per E-Mail, üblicherweise mit Antwort innerhalb von einem bis zwei Werktagen.",
      },
      {
        title: "10. Dienste Dritter",
        body: "Der Dienst integriert Dritte, darunter Zahlungsabwicklung, E-Mail-Versand, Messaging-Kanäle, AI-Anbieter und Infrastruktur. Für die Nutzung dieser Funktionen gelten zusätzlich die Bedingungen des jeweiligen Anbieters.\n\nFür Handlungen, Unterlassungen oder Ausfälle Dritter außerhalb unserer zumutbaren Kontrolle haften wir nicht.",
      },
      {
        title: "11. Geistiges Eigentum",
        body: "Die Plattform einschließlich Software, Design, Marke und Dokumentation steht CarCare Digital und seinen Lizenzgebern zu. Diese Bedingungen gewähren ein beschränktes, widerrufliches und nicht übertragbares Nutzungsrecht und darüber hinaus keine Rechte an Quellcode, Marken oder Design.",
      },
      {
        title: "12. Haftungsausschluss und Haftungsbeschränkung",
        body: "Soweit gesetzlich zulässig wird der Dienst „wie besehen“ und „wie verfügbar“ bereitgestellt, ohne stillschweigende Gewährleistung der Marktgängigkeit oder Eignung für einen bestimmten Zweck.\n\nFür mittelbare Schäden, Folgeschäden, entgangenen Gewinn, entgangenen Verkaufswert oder Datenverlust haften wir nur im Rahmen der gesetzlichen Vorgaben. Soweit die Haftung nicht ausgeschlossen werden kann, ist sie auf den Betrag begrenzt, den Sie in den zwölf Monaten vor dem schadensauslösenden Ereignis an uns gezahlt haben.\n\nUnberührt bleibt die Haftung für Vorsatz, grobe Fahrlässigkeit, Personenschäden und jede gesetzlich nicht beschränkbare Haftung. Zwingende Verbraucherrechte bleiben unberührt.",
      },
      {
        title: "13. Sperrung und Beendigung",
        body: "Sie können die Nutzung jederzeit beenden und die Löschung Ihres Kontos verlangen. Wir können den Zugang sperren oder beenden, wenn Sie erheblich gegen diese Bedingungen verstoßen, wenn es gesetzlich erforderlich ist oder wenn Ihre Nutzung die Sicherheit und Integrität der Plattform gefährdet.\n\nMit Beendigung endet der bezahlte Zugang; Ihre Daten behandeln wir wie in der Datenschutzerklärung beschrieben. Exportieren Sie Ihre Daten vor einem Löschantrag.",
      },
      {
        title: "14. Änderungen dieser Bedingungen",
        body: "Wir können diese Bedingungen an Produkt- und Rechtsentwicklungen anpassen. Das Datum oben nennt die aktuelle Fassung. Über wesentliche Änderungen informieren wir angemessen vorab im Produkt oder per E-Mail. Die weitere Nutzung nach Wirksamwerden gilt als Zustimmung.",
      },
      {
        title: "15. Anwendbares Recht und Streitigkeiten",
        body: "Es gilt das Recht unseres Sitzes, unbeschadet der zwingenden Verbraucherschutzvorschriften Ihres Wohnsitzlandes, die für Sie als Verbraucher weiterhin gelten.\n\nBitte kontaktieren Sie uns vor Einleitung eines formellen Verfahrens, damit wir eine direkte Lösung versuchen können. Die meisten Streitfälle betreffen Abrechnung oder Konto und lassen sich per E-Mail klären.",
      },
      {
        title: "16. Kontakt",
        body: `Fragen zu diesen Bedingungen: ${EMAIL}`,
      },
    ],
  },

  refund: {
    eyebrow: "Rechtliches",
    title: "Rückerstattungs- und Kündigungsrichtlinie",
    metaDescription:
      "Wie Kündigung, Widerruf und Rückerstattung bei CarCare Digital Abonnements funktionieren, einschließlich EU-Verbraucherrechten.",
    updated: UPDATED.de,
    paragraphs: [
      "Diese Richtlinie erläutert, wie Sie ein CarCare Digital Abonnement kündigen, wann wir Beträge zurückerstatten und wie gesetzliche Verbraucherrechte gelten. Sie ist Teil unserer Nutzungsbedingungen.",
      "Gewährt das Verbraucherrecht Ihres Landes weitergehende Rechte als diese Richtlinie, gelten diese Rechte vorrangig.",
    ],
    sections: [
      {
        title: "1. Anwendungsbereich",
        body: "Diese Richtlinie gilt für bezahlte CarCare Digital Tarife: Plus und Pro für private Fahrer sowie Business für Werkstätten, Händler, Mietwagenunternehmen und Flotten. Sie gilt für Kartenzahlungen über unseren Zahlungsdienstleister und, sofern angeboten, für manuelle oder Krypto-Aktivierungen.\n\nDer Free-Tarif ist kostenfrei; für die Free-Nutzung selbst besteht daher kein Erstattungsanspruch.",
      },
      {
        title: "2. So funktioniert die Abrechnung",
        body: "Bezahlte Tarife werden je Abrechnungszeitraum im Voraus abgerechnet — monatlich oder jährlich, wie beim Kauf gewählt. Kartenzahlungen verarbeitet Lemon Squeezy. Je nach Standort und Vorgaben des Dienstleisters können Steuern hinzukommen.\n\nAbonnements verlängern sich am Ende jedes Zeitraums automatisch, bis Sie kündigen. Manuelle oder Krypto-Aktivierungen laufen über eine feste Laufzeit und enden mit Ablauf; das Konto wechselt dann zu Free.",
      },
      {
        title: "3. So kündigen Sie",
        body: "Sie können die Verlängerung jederzeit selbst kündigen:\n\n1. Öffnen Sie Abrechnung in Ihrem Konto.\n2. Öffnen Sie das Kundenportal und kündigen Sie das Abonnement.\n\nDie Online-Kündigung ist so einfach wie der Abschluss — Sie müssen sich nicht zuerst an den Support wenden. Erreichen Sie das Portal nicht, schreiben Sie uns; wir kündigen die Verlängerung und bestätigen dies schriftlich.\n\nNach der Kündigung behalten Sie bezahlte Funktionen bis zum Ende des bereits bezahlten Zeitraums, danach wechselt der Tarif zu Free. Die Kündigung löscht weder Konto noch Fahrzeuge oder Dokumente.",
      },
      {
        title: "4. Widerrufsrecht für Verbraucher in EU und EWR",
        body: `Als Verbraucher in der EU oder im EWR können Sie den Vertrag innerhalb von 14 Tagen nach Abschluss ohne Angabe von Gründen widerrufen.\n\nDa bezahlte Funktionen sofort freigeschaltet werden, bitten wir um Ihre ausdrückliche Zustimmung zum sofortigen Beginn der Ausführung und um Ihre Kenntnisnahme, dass das Widerrufsrecht mit vollständiger Erbringung erlischt. Bei nur teilweiser Erbringung kann ein anteiliger Betrag für den genutzten Zeitraum geschuldet sein.\n\nFür den Widerruf nutzen Sie die Kündigungsfunktion im Bereich Abrechnung oder senden eine eindeutige Erklärung an ${EMAIL} mit dem Betreff „Withdrawal“. Nennen Sie die Konto-E-Mail-Adresse und das Kaufdatum. Wir bestätigen den Eingang mit Zeitstempel und erstatten geschuldete Beträge innerhalb von 14 Tagen nach dieser Bestätigung über das ursprüngliche Zahlungsmittel.`,
      },
      {
        title: "5. Rückerstattung — Grundregel",
        body: "CarCare Digital ist ein digitales Abonnement, das unmittelbar nach dem Kauf bereitgestellt wird. Außerhalb der gesetzlichen Widerrufsfrist und der unten genannten Fälle sind Gebühren für einen bereits begonnenen Zeitraum grundsätzlich nicht erstattungsfähig; nicht genutzte Zeit innerhalb eines Monatszeitraums erstatten wir nicht.",
      },
      {
        title: "6. Wann wir erstatten",
        body: "Wir erstatten ganz oder teilweise, nach eigenem Ermessen oder wenn gesetzlich geboten, zum Beispiel:\n\n• Doppelabbuchungen oder ein Abrechnungsfehler auf unserer Seite.\n• Eine Abbuchung nach einer Kündigung, die sie hätte verhindern müssen.\n• Ein längerer, uns zurechenbarer Ausfall, bei dem eine Gutschrift oder Teilerstattung angemessen ist.\n• Jahrestarife, die innerhalb von 14 Tagen nach der ersten Zahlung gekündigt werden, sofern das gesetzliche Widerrufsrecht gilt.\n• Eine bezahlte Funktion, die nicht wie beschrieben funktioniert hat und die wir nicht in angemessener Zeit beheben konnten.\n\nBei Jahrestarifen, die nach der Widerrufsfrist gekündigt werden, können wir aus Kulanz eine anteilige Gutschrift für vollständig ungenutzte Monate anbieten. Ein Anspruch besteht darauf nicht.",
      },
      {
        title: "7. Was wir nicht erstatten",
        body: "• Bereits abgelaufene Zeiträume und Teilmonate in Monatstarifen.\n• Zahlungen, bei denen das Konto wegen Verstoßes gegen unsere Bedingungen gesperrt oder beendet wurde.\n• Krypto- oder manuelle Aktivierungen nach Beginn der Laufzeit, außer bei gesetzlicher Pflicht — Kurs- und Netzwerkgebühren sind nie erstattungsfähig.\n• Separat entstandene Kosten Dritter, etwa Bankgebühren.\n• Unzufriedenheit mit Ergebnissen des AI-Assistenten, der seiner Natur nach informativ ist.",
      },
      {
        title: "8. So beantragen Sie eine Rückerstattung",
        body: `Schreiben Sie an ${EMAIL} mit dem Betreff „Refund request“ und nennen Sie:\n\n• die E-Mail-Adresse Ihres Kontos\n• Zahlungsdatum und Betrag\n• den Tarifnamen (Plus, Pro oder Business)\n• die Rechnungsreferenz, falls vorhanden\n• eine kurze Begründung\n\nWir bestätigen den Eingang innerhalb von 2 Werktagen und entscheiden innerhalb von 5 Werktagen; Rückfragen stellen wir nur, wenn nötig. Genehmigte Erstattungen gehen über den Zahlungsdienstleister auf das ursprüngliche Zahlungsmittel zurück; Ihre Bank benötigt gegebenenfalls einige weitere Werktage für die Gutschrift.`,
      },
      {
        title: "9. Business-, Werkstatt- und Flottenabonnements",
        body: "Business-Tarife sind gewerbliche Verträge. Das gesetzliche Widerrufsrecht für Verbraucher gilt nicht für Käufe in gewerblicher Eigenschaft.\n\nEine Kündigung beendet die Verlängerung zum Ende der laufenden Laufzeit; die Gebühr für die laufende Laufzeit bleibt geschuldet. Vereinbaren wir schriftlich individuelle Bedingungen, längere Laufzeiten oder Rechnungsstellung, gehen diese diesem Abschnitt vor.",
      },
      {
        title: "10. Chargebacks",
        body: "Bitte kontaktieren Sie uns, bevor Sie eine Zahlung bei Ihrer Bank anfechten. Abrechnungsprobleme lösen wir meist schneller als ein Chargeback-Verfahren, das die Zahlung während der Prüfung blockiert.\n\nUnbegründete Chargebacks können zur Sperrung bezahlter Funktionen während der Prüfung führen. Die für die Klärung eines berechtigten Falls erforderlichen Transaktionsnachweise stellen wir stets bereit.",
      },
      {
        title: "11. Ihre gesetzlichen Rechte",
        body: "Diese Richtlinie beschränkt keine zwingenden Verbraucherrechte nach geltendem Recht, einschließlich Rechten bei nicht vertragsgemäß erbrachten Leistungen. Steht eine Regelung dieser Richtlinie solchen Rechten entgegen, gilt das Gesetz.",
      },
      {
        title: "12. Kontakt",
        body: `Abrechnung, Kündigung und Rückerstattung: ${EMAIL}`,
      },
    ],
  },
};

const byLocale = { en, sr, de };

for (const [locale, legal] of Object.entries(byLocale)) {
  const file = path.join(process.cwd(), "src", "messages", `${locale}.json`);
  const data = JSON.parse(fs.readFileSync(file, "utf8"));
  data.legal = { ...data.legal, ...legal };
  fs.writeFileSync(file, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  console.log(`[legal] updated ${locale}.json`);
}
