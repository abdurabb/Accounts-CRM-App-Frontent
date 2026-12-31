// Sample details. Replace these with your company's information.
const company = {
  name: 'Sample Trading L.L.C',
  businessType: 'General Trading',
  legalType: 'Limited Liability Company',
  established: '2015',
  tradeLicense: '000000',
  trn: '100000000000003',
  currency: 'AED',
  financialYear: 'January – December',
  email: 'info@example.com',
  phone: '+971 6 000 0000',
  website: 'www.example.com',
  poBox: '00000',
  address: 'Warehouse 1, Industrial Area',
  city: 'Sharjah',
  country: 'United Arab Emirates',
}

const sections = [
  {
    title: 'Company details',
    fields: [
      { label: 'Company name', value: company.name },
      { label: 'Business type', value: company.businessType },
      { label: 'Legal type', value: company.legalType },
      { label: 'Established', value: company.established },
    ],
  },
  {
    title: 'Registration & accounts',
    fields: [
      { label: 'Trade license no.', value: company.tradeLicense },
      { label: 'TRN', value: company.trn },
      { label: 'Base currency', value: company.currency },
      { label: 'Financial year', value: company.financialYear },
    ],
  },
  {
    title: 'Contact details',
    fields: [
      { label: 'Email', value: company.email },
      { label: 'Phone', value: company.phone },
      { label: 'Website', value: company.website },
      { label: 'P.O. Box', value: company.poBox },
    ],
  },
  {
    title: 'Address',
    fields: [
      { label: 'Street address', value: company.address, wide: true },
      { label: 'City', value: company.city },
      { label: 'Country', value: company.country },
    ],
  },
]

const Home = () => {
  return (
    <section className="mx-auto max-w-5xl">
      <p className="text-size font-semibold tracking-[0.18em] text-label uppercase">Profile</p>

      <div className="mt-3 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4 sm:p-5">
        <div
          className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-accent text-white"
          aria-hidden="true"
        >
          <CompanyIcon />
        </div>
        <div className="min-w-0">
          <h1 className="text-heading font-semibold break-words">{company.name}</h1>
          <p className="mt-1 text-size text-muted">
            {company.businessType} · {company.city}, {company.country}
          </p>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-2">
        {sections.map((section) => (
          <section
            key={section.title}
            className="overflow-hidden rounded-2xl border border-line bg-surface"
          >
            <h2 className="border-b border-line bg-soft px-4 py-2.5 text-heading font-semibold sm:px-5">
              {section.title}
            </h2>
            <dl className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
              {section.fields.map((field) => (
                <div key={field.label} className={field.wide ? 'sm:col-span-2' : undefined}>
                  <dt className="text-size font-semibold tracking-[0.14em] text-label uppercase">
                    {field.label}
                  </dt>
                  <dd className="mt-1 text-size break-words text-ink">{field.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>
    </section>
  )
}

function CompanyIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M4 21V5a1 1 0 0 1 1-1h9a1 1 0 0 1 1 1v16" />
      <path d="M15 10h4a1 1 0 0 1 1 1v10" />
      <path d="M2.5 21h19" />
      <path d="M8 8h3M8 12h3M8.5 21v-4h2v4" />
    </svg>
  )
}

export default Home
