// All site content lives here. Edit this file and rebuild.
// Repo and demo links appear automatically once filled.
export const profile = {
  name: 'Jatin Khandal',
  handle: 'jatinkhandal001',
  role: 'Full Stack Developer',
  location: 'Jaipur, Rajasthan, India',
  availability: 'Open to internships',
  email: 'khandaljatin2187@gmail.com',
  github: 'https://github.com/jatinkhandal001',
  linkedin: 'https://linkedin.com/in/jatinkhandal001',
  resume: 'https://drive.google.com/file/d/1iFAUR1sU5U2mnQ009lDYLyWQ-q36Zwx9/view',
  otherPortfolio: 'https://jatinkhandal001.netlify.app/',
}
export const profilePhoto = import.meta.env && import.meta.env.VITE_PROFILE_PHOTO_EXISTS
  ? '/jatin-khandal.webp'
  : null
export const stack = ['Python', 'React', 'FastAPI', 'JavaScript', 'TypeScript', 'MongoDB', 'Tailwind CSS', 'REST APIs', 'AI / ML', 'Git']
export const status = { dev: { label: 'In development', tone: 'bg-warn' }, built: { label: 'Built', tone: 'bg-ok' } }

export const projects = [
  { id: 'truck', title: 'Truck Management System', status: 'dev', tags: ['React / Vite', 'FastAPI', 'MongoDB'],
    desc: 'A logistics dashboard for managing trucks, dispatch and load assignments, replacing spreadsheet-based tracking.',
    decision: 'Clean full-stack split: a React/Vite frontend talking to an async FastAPI + MongoDB backend.',
    kind: 'Logistics dashboard',
    problem: 'Truck, dispatch and load assignments were being tracked in spreadsheets.',
    approach: 'A React dashboard handles the day-to-day interface, while FastAPI validates requests with Pydantic and MongoDB stores the dispatch records.',
    features: ['Truck management', 'Dispatch tracking', 'Load assignment'],
    visual: { file: 'system_layers.txt', rows: [['Client', 'React · Vite · Tailwind'], ['API', 'FastAPI · Pydantic'], ['Database', 'MongoDB']] }, repo: null, demo: null },
  { id: 'invoice', title: 'ULTRA V4: Invoice Extractor', status: 'built', tags: ['Python', 'FastAPI', 'OCR'],
    desc: 'Parser for Indian GST invoices that maps varied field names into structured, validated data.',
    decision: 'Alias-driven field mapping with deterministic rules instead of LLM calls.',
    kind: 'Document extraction pipeline',
    problem: 'Indian GST invoices name the same fields in different ways, so the parser cannot rely on one fixed label per field.',
    approach: 'The invoice is read, field names are matched against an alias table, and a Python mapper normalises them into one validated structure.',
    features: ['Reads PDF invoices', 'Matches field-name aliases', 'Outputs validated JSON'],
    visual: { file: 'extraction_pipeline.txt', rows: [['1. Read invoice', 'PDF'], ['2. Match aliases', 'invoice_aliases.py'], ['3. Map fields', 'invoice_mapper.py'], ['4. Output', 'JSON']] }, repo: null, demo: null },
  { id: 'mailchimp', title: 'Mailchimp Integration Platform', status: 'dev', tags: ['React', 'FastAPI', 'OAuth 2.0'],
    desc: 'Campaign and audience management on top of the Mailchimp API, with a Python backend and React frontend.',
    decision: 'OAuth 2.0 authorisation handled on the server, so credentials never reach the browser.',
    kind: 'Third-party API integration',
    problem: 'Managing campaigns and audiences from a custom interface needs authorised Mailchimp access without exposing secrets to the client.',
    approach: 'FastAPI owns the OAuth code exchange and the calls to Mailchimp. The React client only talks to this backend.',
    features: ['OAuth 2.0 connection', 'Campaign management', 'Audience management'],
    visual: { file: 'oauth_flow.txt', rows: [['1. Authorise', 'OAuth 2.0'], ['2. Exchange code', 'FastAPI'], ['3. Campaign calls', 'Mailchimp API']] }, repo: null, demo: null },
  { id: 'id-card', title: 'Employee ID Card Generator & Verification', status: 'built', tags: ['React', 'FastAPI', 'QR', 'Pillow'],
    desc: 'Batch generation of print-ready ID cards with embedded QR codes for verification.',
    decision: 'Server-side rendering with signed QR payloads so cards can be verified for tampering.',
    kind: 'Identity and verification tool',
    problem: 'Employee ID cards need to be produced in batches, ready to print, and checkable after they are issued.',
    approach: 'Cards are rendered on the server with Pillow. Each QR code carries an HMAC-signed payload, so an edited payload no longer matches its signature.',
    features: ['Batch card generation', 'Print-ready output', 'QR-based verification'],
    visual: { file: 'badge_signer.py', lang: 'python', code: `# Sign the QR payload\ndef sign_credential(emp_id, role):\n    payload = f"{emp_id}:{role}"\n    sig = hmac.new(\n        SECRET_KEY,\n        payload.encode(),\n        hashlib.sha256\n    ).hexdigest()[:16]\n    return qrcode.make(f"{payload}:{sig}")` }, repo: null, demo: null },
  { id: 'bioinformatics', title: 'Bioinformatics Data Platform', status: 'built', tags: ['React', 'Three.js', 'D3.js', 'FastAPI'],
    desc: 'An interactive data visualization platform for genomic research, enabling researchers to explore gene sequences and protein structures in 3D.',
    decision: 'Built with React Three Fiber for immersive 3D visualization and D3.js for detailed 2D charts, paired with a FastAPI backend for data processing.',
    kind: 'Data visualization platform',
    problem: 'Researchers struggle to interactively explore complex genomic data across multiple dimensions simultaneously.',
    approach: 'A React Three Fiber canvas renders 3D molecular structures, while D3.js axes and brushes handle filtering and selection. FastAPI serves preprocessed data on demand.',
    features: ['3D molecular visualization', 'D2 interactive charts', 'Real-time filtering', 'Bookmarkable views'],
    visual: { file: 'bio_flow.txt', rows: [['Frontend', 'React · Three.js · D3'], ['Backend', 'FastAPI · Pydantic'], ['Data', 'Genomic datasets']] }, repo: 'https://github.com/jatinkhandal001/bioinformatics-platform', demo: 'https://bioinformatics-demo.netlify.app' }
]

export const architectureFlows = [
  {
    id: 'truck',
    label: 'Truck management',
    description: 'A separated client, API, and data layer for dispatch and load assignments.',
    nodes: [
      { type: 'CLIENT', name: 'React + Vite', detail: 'Dashboard interface' },
      { type: 'API', name: 'FastAPI', detail: 'Pydantic · REST' },
      { type: 'DATA', name: 'MongoDB', detail: 'Dispatch records' },
    ],
  },
  {
    id: 'mailchimp',
    label: 'Mailchimp integration',
    description: 'OAuth authorization stays on the server while the client works with campaign tools.',
    nodes: [
      { type: 'CLIENT', name: 'React', detail: 'Campaign interface' },
      { type: 'SERVICE', name: 'FastAPI', detail: 'Code exchange' },
      { type: 'AUTH', name: 'OAuth 2.0', detail: 'Server-side flow' },
      { type: 'EXTERNAL API', name: 'Mailchimp', detail: 'Campaign calls' },
    ],
  },
  {
    id: 'invoice',
    label: 'Invoice extraction',
    description: 'A deterministic pipeline maps varied GST invoice fields into validated output.',
    nodes: [
      { type: 'INPUT', name: 'PDF invoice', detail: 'Source document' },
      { type: 'EXTRACT', name: 'OCR + aliases', detail: 'Field matching' },
      { type: 'MAP', name: 'Python mapper', detail: 'Normalized fields' },
      { type: 'CHECK', name: 'Validation', detail: 'Field checks' },
      { type: 'OUTPUT', name: 'Structured JSON', detail: 'Validated data' },
    ],
  },
  {
    id: 'id-card',
    label: 'ID card signing',
    description: 'Cards are signed and rendered on the server, so the signing key never reaches the browser.',
    nodes: [
      { type: 'CLIENT', name: 'React', detail: 'Batch input' },
      { type: 'API', name: 'FastAPI', detail: 'Generation request' },
      { type: 'SIGN', name: 'HMAC-SHA256', detail: 'Signed QR payload' },
      { type: 'RENDER', name: 'Pillow', detail: 'Print-ready card' },
    ],
  },
]

export const notes = [
  {
    n: '001',
    slug: 'react-fastapi-cors',
    topic: 'React + FastAPI',
    title: 'Debugging React-to-FastAPI connectivity under strict CORS policies',
    sum: 'OPTIONS preflight, cookies across localhost ports, and proxy mismatches.',
    author: profile.name,
    sections: [
      {
        heading: 'What this note covers',
        paragraphs: [
          'This note records a React-to-FastAPI connectivity topic under strict CORS policies.',
          'The engineering outline calls out OPTIONS preflight requests, cookies across localhost ports, and proxy mismatches.',
        ],
      },
    ],
    todos: [
      'Confirm the browser error, the exact local origins and ports, the CORS settings, and the proxy configuration before publishing a specific diagnosis or fix.',
    ],
  },
  {
    n: '002',
    slug: 'deterministic-invoice-extraction',
    topic: 'OCR pipelines',
    project: 'invoice',
    title: 'Designing reliable invoice extraction without LLM overhead',
    sum: 'Deterministic regex and alias mapping versus model calls for GST invoices.',
    author: profile.name,
    sections: [
      {
        heading: 'A deterministic mapping flow',
        paragraphs: [
          'Indian GST invoices can use different names for the same fields, so a parser cannot rely on one fixed label per field.',
          'The project outline describes reading a PDF, matching field names against an alias table, and using a Python mapper to normalize the fields into a validated structure.',
          'Its stated design choice is deterministic, alias-driven mapping rather than LLM calls.',
        ],
      },
    ],
    todos: [
      'Confirm the supported invoice fields and aliases, OCR implementation details, validation rules, and test examples before adding implementation-specific guidance.',
    ],
  },
  {
    n: '003',
    slug: 'pydantic-v2-financial-data-validation',
    topic: 'Data validation',
    title: 'Validating messy financial data with Pydantic V2',
    sum: 'Schema reconciliation for user-uploaded CSV and JSON with malformed currency values.',
    author: profile.name,
    sections: [
      {
        heading: 'The validation problem',
        paragraphs: [
          'This note is about schema reconciliation for user-uploaded CSV and JSON data when currency values may be malformed.',
          'The existing outline identifies Pydantic V2 as the validation topic, but does not specify the schemas or how malformed values are handled.',
        ],
      },
    ],
    todos: [
      'Confirm the input schema, accepted currency formats, malformed-value examples, and intended validation errors before documenting a concrete parsing strategy.',
    ],
  },
]

export const learning = ['FastAPI (advanced patterns)', 'React and JavaScript depth', 'Data structures & algorithms (LeetCode 75)', 'System design basics']

// `used` lists project ids from above.
export const skills = [
  { n: '01', cat: 'Frontend', title: 'Interfaces and state', desc: 'Component-based interfaces, state handling and responsive layouts.', tags: ['React.js', 'JavaScript', 'TypeScript', 'Tailwind CSS', 'Vite'], used: ['truck', 'mailchimp', 'id-card'] },
  { n: '02', cat: 'Backend', title: 'Services and endpoints', desc: 'Python services with schema validation and clear request handling.', tags: ['Python', 'FastAPI', 'Pydantic', 'PHP'], used: ['truck', 'invoice', 'mailchimp', 'id-card'] },
  { n: '03', cat: 'Databases', title: 'Data modelling', desc: 'Document and relational data modelling and queries.', tags: ['MongoDB', 'MySQL'], used: ['truck'] },
  { n: '04', cat: 'AI / Machine Learning', title: 'Documents and vision', desc: 'OCR, field extraction, computer vision and classical machine learning.', tags: ['OCR', 'Computer Vision', 'OpenCV', 'Scikit-learn', 'NumPy'], used: ['invoice'] },
  { n: '05', cat: 'APIs and Integrations', title: 'Connecting systems', desc: 'REST design, authorisation flows and third-party services.', tags: ['REST APIs', 'OAuth 2.0', 'JWT', 'Webhooks', 'Payment integrations'], used: ['mailchimp'] },
  { n: '06', cat: 'Development Tools', title: 'Everyday workflow', desc: 'Version control, API testing, local environments and deployment.', tags: ['Git', 'Postman', 'Linux', 'Netlify'], used: [] },
]

export const education = { school: 'Poornima University, Jaipur', degree: 'B.Tech in Artificial Intelligence & Data Science', years: '2023 — 2027' }
export const certs = ['Google Cloud Generative AI', 'Oracle Cloud AI Foundations', 'Microsoft Azure AI', 'ISRO IIRS: AI/ML', 'Google Data Analytics']

export const experience = [
  {
    role: 'Software Engineer Intern',
    company: 'True Value Infosoft Pvt. Ltd.',
    period: 'Aug 2026 — Present',
    location: 'Jaipur, India',
    current: true,
    description: 'Working on full-stack and AI-driven applications using Python, React, FastAPI, and MongoDB.',
    highlights: [
      'Developing reusable React interfaces and FastAPI services.',
      'Integrating MongoDB workflows, REST APIs, and payment integrations.',
      'Applying Python, NumPy, and OpenCV to AI-powered features.',
    ],
  },
  {
    role: 'Machine Learning / AI Intern',
    company: 'LinuxWorld Informatics Pvt. Ltd.',
    period: 'May 2025 — Aug 2025',
    location: 'Jaipur, India',
    current: false,
    description: 'Developed machine-learning pipelines and computer-vision solutions using Python and real-world datasets.',
    highlights: [
      'Built and optimized models using Scikit-learn on datasets with 10,000+ records.',
      'Improved a Random Forest classifier F1 score from 0.82 to 0.91 through tuning and feature selection.',
      'Developed computer-vision workflows using OpenCV.',
    ],
  },
  {
    role: 'AI Azure Virtual Intern',
    company: 'Microsoft & Edunet Foundation (AICTE)',
    period: 'May 2025 — Jun 2025',
    location: 'Virtual',
    current: false,
    description: 'Worked with Azure AI and data-analytics workloads, including computer-vision workflows.',
    highlights: [
      'Worked with Microsoft Azure AI and data analytics services.',
      'Implemented vision workflows using Azure Cognitive Services.',
    ],
  },
]

// Visible FAQ content. The same entries feed the FAQPage structured data at build time.
export const faqs = [
  { q: 'Who is Jatin Khandal?', a: `${profile.name} (${profile.handle}) is a full stack developer from ${profile.location}. He builds web applications with React, Python and FastAPI, with a focus on AI and machine learning.` },
  { q: 'What does Jatin Khandal build?', a: 'Logistics dashboards, invoice-extraction pipelines, third-party API integrations and identity-verification tools, each with a documented engineering case study on this site.' },
  { q: 'Is jatinkhandal001 the same person as Jatin Khandal?', a: `Yes. jatinkhandal001 is the username ${profile.name} uses on GitHub and LinkedIn, and the name of this portfolio.` },
  { q: 'Where does Jatin Khandal work and study?', a: `${profile.name} is studying ${education.degree} at ${education.school} (${education.years}) and has completed software and machine-learning internships.` },
  { q: 'How can I hire or contact Jatin Khandal?', a: `Email ${profile.email} or message ${profile.name} on LinkedIn. He is open to internships, full-time roles and focused freelance work.` },
]

