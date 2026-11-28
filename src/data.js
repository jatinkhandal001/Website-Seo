// All site content lives here. Edit this file and rebuild.
// Repo and demo links appear automatically once filled.
export const profile = {
  name: 'Jatin Khandal',
  handle: 'jatinkhandal001',
  role: 'Full-stack developer',
  location: 'Jaipur, Rajasthan, India',
  availability: 'Open to internships',
  email: 'khandaljatin2187@gmail.com',
  github: 'https://github.com/jatinkhandal001',
  linkedin: 'https://linkedin.com/in/jatinkhandal001',
  resume: 'https://drive.google.com/file/d/1iFAUR1sU5U2mnQ009lDYLyWQ-q36Zwx9/view',
}
export const stack = ['Python', 'React', 'FastAPI', 'JavaScript', 'TypeScript', 'MongoDB', 'Tailwind CSS', 'REST APIs', 'AI / ML', 'Git']
export const status = { dev: { label: 'In development', tone: 'bg-warn' }, built: { label: 'Built', tone: 'bg-ok' } }

export const projects = [
  { id: 'truck', title: 'Truck Management System', status: 'dev', tags: ['React / Vite', 'FastAPI', 'MongoDB'],
    desc: 'A logistics dashboard for managing trucks, dispatch and load assignments, replacing spreadsheet-based tracking.',
    decision: 'Clean full-stack split: a React/Vite frontend talking to an async FastAPI + MongoDB backend.',
    visual: { file: 'system_layers.txt', rows: [['Client', 'React · Vite · Tailwind'], ['API', 'FastAPI · Pydantic'], ['Database', 'MongoDB']] }, repo: null, demo: null },
  { id: 'invoice', title: 'ULTRA V4: Invoice Extractor', status: 'built', tags: ['Python', 'FastAPI', 'OCR'],
    desc: 'Parser for Indian GST invoices that maps varied field names into structured, validated data.',
    decision: 'Alias-driven field mapping with deterministic rules instead of LLM calls.',
    visual: { file: 'extraction_pipeline.txt', rows: [['1. Read invoice', 'PDF'], ['2. Match aliases', 'invoice_aliases.py'], ['3. Map fields', 'invoice_mapper.py'], ['4. Output', 'JSON']] }, repo: null, demo: null },
  { id: 'mailchimp', title: 'Mailchimp Integration Platform', status: 'dev', tags: ['React', 'FastAPI', 'OAuth 2.0'],
    desc: 'Campaign and audience management on top of the Mailchimp API, with a Python backend and React frontend.',
    decision: 'OAuth 2.0 authorisation handled on the server, so credentials never reach the browser.',
    visual: { file: 'oauth_flow.txt', rows: [['1. Authorise', 'OAuth 2.0'], ['2. Exchange code', 'FastAPI'], ['3. Campaign calls', 'Mailchimp API']] }, repo: null, demo: null },
  { id: 'id-card', title: 'Employee ID Card Generator & Verification', status: 'built', tags: ['React', 'FastAPI', 'QR', 'Pillow'],
    desc: 'Batch generation of print-ready ID cards with embedded QR codes for verification.',
    decision: 'Server-side rendering with signed QR payloads so cards can be verified for tampering.',
    visual: { file: 'badge_signer.py', lang: 'python', code: `# Sign the QR payload\ndef sign_credential(emp_id, role):\n    payload = f"{emp_id}:{role}"\n    sig = hmac.new(\n        SECRET_KEY,\n        payload.encode(),\n        hashlib.sha256\n    ).hexdigest()[:16]\n    return qrcode.make(f"{payload}:{sig}")` }, repo: null, demo: null },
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
      { type: 'OUTPUT', name: 'Validated JSON', detail: 'Structured data' },
    ],
  },
]

export const notes = [
  { n: '001', title: 'Debugging React-to-FastAPI connectivity under strict CORS policies', sum: 'OPTIONS preflight, cookies across localhost ports, and proxy mismatches.' },
  { n: '002', title: 'Designing reliable invoice extraction without LLM overhead', sum: 'Deterministic regex and alias mapping versus model calls for GST invoices.' },
  { n: '003', title: 'Validating messy financial data with Pydantic V2', sum: 'Schema reconciliation for user-uploaded CSV and JSON with malformed currency values.' },
]

export const learning = ['FastAPI (advanced patterns)', 'React and JavaScript depth', 'Data structures & algorithms (LeetCode 75)', 'System design basics']

export const skills = [
  { n: '01', cat: 'Frontend engineering', icon: 'web', title: 'Interfaces & State', desc: 'Component-based UIs, state handling and responsive layouts.', tags: ['React 18', 'Vite', 'Tailwind CSS', 'JavaScript', 'TypeScript'], used: ['Truck Mgmt', 'ID Generator'] },
  { n: '02', cat: 'Backend & APIs', icon: 'dns', title: 'Endpoints & Services', desc: 'Async Python services, schema validation and REST design.', tags: ['Python', 'FastAPI', 'Pydantic', 'PHP'], used: ['ULTRA V4', 'Truck Mgmt'] },
  { n: '03', cat: 'Data modeling', icon: 'database', title: 'Storage Engines', desc: 'Document and relational data modeling and queries.', tags: ['MongoDB', 'MySQL'], used: ['Truck Mgmt'] },
  { n: '04', cat: 'AI / ML / Vision', icon: 'neurology', title: 'Document Intelligence', desc: 'OCR, field extraction and normalisation, plus ML foundations.', tags: ['OCR', 'Machine Learning', 'Data Analytics'], used: ['ULTRA V4'] },
  { n: '05', cat: 'Auth & cloud', icon: 'key', title: 'Security & Webhooks', desc: 'Authorisation flows, token handling and deployment.', tags: ['OAuth 2.0', 'JWT', 'Webhooks', 'Netlify'], used: ['Mailchimp'] },
  { n: '06', cat: 'Tooling & quality', icon: 'terminal', title: 'Testing & Runtimes', desc: 'Version control, API testing and local environments.', tags: ['Git', 'Postman', 'Linux'], used: [] },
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
