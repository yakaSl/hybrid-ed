export interface VisaDocumentChecklistItem {
    id: string;
    name: string;
    description: string;
  }
  
  export interface CountryVisaDocumentChecklist {
    country: string;
    items: VisaDocumentChecklistItem[];
  }
  
  export const visaDocumentTemplates: CountryVisaDocumentChecklist[] = [
    {
      country: "Germany",
      items: [
        { id: "visa-de-01", name: "Passport", description: "Valid for at least 6 months, with at least 2 blank pages." },
        { id: "visa-de-02", name: "Passport Photos", description: "Biometric photos as per specification (quantity: 2)." },
        { id: "visa-de-03", name: "University Offer Letter", description: "Original admission letter from the German university." },
        { id: "visa-de-04", name: "Blocked Account Statement", description: "Proof of sufficient funds (e.g., Fintiba, Expatrio)." },
        { id: "visa-de-05", name: "Health Insurance Policy", description: "Travel health insurance and confirmation for long-term insurance." },
        { id: "visa-de-06", name: "Accommodation Proof", description: "Rental agreement or letter of confirmation from landlord." },
        { id: "visa-de-07", name: "Letter of Motivation for Visa", description: "Explaining the purpose and duration of your stay." },
        { id: "visa-de-08", name: "Academic Transcripts", description: "Certified copies of all previous qualifications." },
        { id: "visa-de-09", name: "Language Certificates", description: "Proof of German or English language proficiency." },
      ],
    },
    // We can add checklists for other countries here
    {
        country: "USA",
        items: [],
    },
    {
        country: "Canada",
        items: [],
    },
    {
        country: "UK",
        items: [],
    },
    {
        country: "Australia",
        items: [],
    }
  ];
  