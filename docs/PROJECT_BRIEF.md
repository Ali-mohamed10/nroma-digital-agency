# Project Brief — Naroma

## Goal
Build a polished, distinctive website for Naroma, a strategic and creative marketing agency, positioning the agency and generating qualified inquiries.

## Pages
- Home: `/ar/`, `/en/`
- About: `/ar/about/`, `/en/about/`
- Work: `/ar/work/`, `/en/work/`
- Contact: `/ar/contact/`, `/en/contact/`
- Case study details may use nested work routes if needed, with a public summary and a private report request CTA.

## Arabic copy provided by the client — preserve accurately

> نأخذ العلامات التجارية إلى ما بعد العادي.
> نمزج الاستراتيجية بالإبداع لنصنع علامات تجارية مختلفة، تبني مكانتها، وتترك أثرًا يتجاوز التوقعات.

> إبداع له اتجاه، واستراتيجية تصنع الفرق، وعلامات تجارية تتخطى العادي

> نجمع بين التفكير الاستراتيجي والإبداع لنساعد العلامات التجارية على اكتشاف مكانتها، وصناعة هويتها، والتواصل مع جمهورها، وتحويل أهدافها إلى نتائج ملموسة
>
> من بناء العلامة التجارية إلى صناعة المحتوى، ومن الحملات التسويقية إلى الحلول الرقمية، نعمل على بناء منظومة متكاملة تجعل لكل خطوة هدفًا، ولكل فكرة أثرًا.
>
> نتخطى العادي لنصنع ما يستحق أن يُلاحظ ويُتذكّر

## Suggested homepage narrative
Hero with clear value proposition and primary CTA → agency introduction → service capabilities → selected work/case studies → approach/process → strong contact CTA. Adjust sections to the Design Reference rather than forcing a generic template.

## Case studies: essential business rule
Public content: concise challenge, solution and approved results only. Private reports, detailed campaign figures and sensitive documents must NOT be publicly exposed, embedded in client bundles or included in public Supabase storage buckets. CTA: “اطلب دراسة الحالة الكاملة” / “Request the Full Case Study”. Collect name and mobile number (with consent), optionally company/email, notify the team using Resend, and arrange a follow-up meeting. Never auto-send confidential reports to unverified leads.

## Contact form
Name, email, phone (optional unless specified), service/topic, message, consent. Validate on server, rate limit, handle spam, send notification through Resend, and provide accessible success/error states.

## Non-goals
No client login, dashboard, e-commerce, or public access to sensitive marketing reports unless specifically approved later.
