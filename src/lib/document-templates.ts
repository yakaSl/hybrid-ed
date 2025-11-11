export interface DocumentChecklistItem {
    id: string;
    name: string;
    description: string;
  }
  
  export interface CountryDocumentChecklist {
    country: string;
    items: DocumentChecklistItem[];
  }
  
  export const documentTemplates: CountryDocumentChecklist[] = [
    {
      country: "Germany",
      items: [
        { id: "doc-de-01", name: "Passport", description: "Valid for at least 6 months beyond your intended stay." },
        { id: "doc-de-02", name: "Academic Transcripts", description: "A/L and O/L certificates." },
        { id: "doc-de-03", name: "Language Certificate", description: "German or IELTS." },
        { id: "doc-de-04", name: "CV", description: "Specified format." },
        { id: "doc-de-05", name: "Letter of Motivation (LOM)", description: "" },
        { id: "doc-de-06", name: "Offer Letter from University", description: "" },
        { id: "doc-de-07", name: "Blocked Account Proof", description: "" },
        { id: "doc-de-08", name: "Health Insurance Certificate", description: "" },
        { id: "doc-de-09", name: "Photos", description: "As per visa specifications." },
      ],
    },
    {
        country: "USA",
        items: [
            { id: "doc-us-01", name: "Passport", description: "Valid for at least 6 months." },
            { id: "doc-us-02", name: "Academic Transcripts", description: "Official copies from all institutions attended." },
            { id: "doc-us-03", name: "Standardized Test Scores", description: "SAT/ACT for undergraduate, GRE/GMAT for graduate." },
            { id: "doc-us-04", name: "English Proficiency", description: "TOEFL or IELTS scores." },
            { id: "doc-us-05", name: "Letters of Recommendation", description: "Usually 2-3 letters." },
            { id: "doc-us-06", name: "Statement of Purpose", description: "Essay outlining academic and career goals." },
            { id: "doc-us-07", name: "Financial Support Evidence", description: "Proof of funds to cover tuition and living expenses." },
        ]
    },
    {
        country: "Canada",
        items: [
            { id: "doc-ca-01", name: "Passport", description: "Valid passport." },
            { id: "doc-ca-02", name: "Proof of Acceptance", description: "Letter of acceptance from a Designated Learning Institution (DLI)." },
            { id: "doc-ca-03", name: "Proof of Financial Support", description: "Evidence of sufficient funds." },
            { id: "doc-ca-04", name: "Academic Transcripts", description: "From previous institutions." },
            { id: "doc-ca-05", name: "English Proficiency", description: "IELTS, TOEFL, or PTE scores." },
            { id: "doc-ca-06", name: "Letter of Explanation", description: "Explains why you want to study in Canada." },
        ]
    },
    {
        country: "UK",
        items: [
            { id: "doc-uk-01", name: "Passport", description: "Valid passport." },
            { id: "doc-uk-02", name: "Confirmation of Acceptance for Studies (CAS)", description: "From your course provider." },
            { id: "doc-uk-03", name: "Proof of Financial Support", description: "Evidence you can support yourself and pay for your course." },
            { id: "doc-uk-04", name: "Academic Transcripts", description: "From previous institutions." },
            { id: "doc-uk-05", "name": "English Proficiency", "description": "IELTS for UKVI, or other SELT." },
            { id: "doc-uk-06", name: "Tuberculosis (TB) Test Results", description: "If you're from a listed country." },
        ]
    },
    {
        country: "Australia",
        items: [
            { id: "doc-au-01", name: "Passport", description: "Valid passport." },
            { id: "doc-au-02", name: "Confirmation of Enrolment (CoE)", description: "From your education provider." },
            { id: "doc-au-03", name: "Genuine Temporary Entrant (GTE) Statement", description: "A personal statement." },
            { id: "doc-au-04", name: "Financial Capacity Evidence", description: "Proof of sufficient funds." },
            { id: "doc-au-05", name: "English Proficiency", description: "IELTS, TOEFL, PTE, etc." },
            { id: "doc-au-06", name: "Health Insurance", description: "Overseas Student Health Cover (OSHC)." },
        ]
    }
  ];
  