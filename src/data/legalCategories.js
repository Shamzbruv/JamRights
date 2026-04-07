export const legalCategories = {
    family: {
        title: 'Family Law & Rights',
        desc: 'Guidance on marriage, children, domestic issues, and sexual security.',
        issues: [
            { 
                id: 'child-rights', 
                title: 'Rights of the Child', 
                summary: 'Protections under the Child Care and Protection Act (CCPA)', 
                isUrgent: true,
                overview: 'The Child Care and Protection Act (2004) promotes the best interests, safety, and well-being of persons under 18. The State has a constitutional mandate to intervene if a child is in "need of care and protection" from abuse, neglect, or lack of basic necessities.',
                bullets: [
                    'Protection Rights: Protection from violence, abuse, neglect, and child labor. Mandatory reporting is required for all citizens.',
                    'Provision Rights: Access to food, clothing, shelter, health care, and a constitutional right to free pre-primary and primary education.',
                    'Participation Rights: Rights to have their views considered and weighed based on their age and maturity in Children\'s Court.',
                    'Amendments (2023): Abolished deeming children "uncontrollable" and replaced it with therapeutic orders for behavioral challenges.'
                ],
                faqs: [
                    { q: 'Who must report child abuse?', a: 'Under the CCPA, there is mandatory reporting for all citizens regarding suspected child abuse.' },
                    { q: 'What happens to a child acting out of parental control?', a: 'Based on 2023 amendments, they are brought before the court for "residential or non-residential therapeutic orders" instead of being treated as offenders.' }
                ],
                resources: [
                    { name: 'Child Care and Protection Act', link: 'http://japarliament.gov.jm/attachments/339_Child%20Care%20and%20Protection%20Act.pdf' }
                ]
            },
            {
                id: 'sexual-security',
                title: 'Sexual Security & Integrity',
                summary: 'Sexual Offences Act and Domestic Violence protections',
                isUrgent: true,
                overview: 'The Domestic Violence Act (1996) provides remedies for victims of domestic abuse across married, common-law, and visiting relationships. The Sexual Offences Act (2009) consolidated laws regarding sexual crimes and establishes strict provisions.',
                bullets: [
                    'The court can grant Protection Orders or Occupation Orders to prohibit an abuser from entering your home or workplace.',
                    'The law explicitly recognizes marital rape under conditions such as separation or when the husband has a sexually transmitted infection.',
                    'The Act establishes a Sex Offender Register and mandates reporting for convicted offenders.',
                    'Prohibits grooming, and consensual capacity is legally absent for minors under 16.'
                ],
                faqs: [
                    { q: 'What is marital rape?', a: 'The law abolishes common law immunity in specified circumstances, meaning a spouse can be charged with rape under the Sexual Offences Act.' },
                    { q: 'Do I have to pay to get a Protection Order?', a: 'No, applying for a Protection Order is free of cost at the Family Court.' }
                ],
                resources: [
                    { name: 'Sexual Offences Act, 2009', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' },
                    { name: 'Domestic Violence Act, 1996', link: 'https://japarliament.gov.jm/attachments/article/2565/339_Domestic-Violence-Act.pdf' }
                ]
            },
            { 
                id: 'divorce', 
                title: 'Divorce & Separation', 
                summary: 'Requirements under the Matrimonial Causes Act', 
                isUrgent: false,
                overview: 'In Jamaica, the primary legislation governing the dissolution of marriage is the Matrimonial Causes Act (1989). To file for divorce, the core requirement is that the marriage has broken down irretrievably.',
                bullets: [
                    'You must be married for at least two (2) years before you can petition for divorce.',
                    'You must demonstrate 12 continuous months of separation.',
                    'Custody and maintenance must be agreed upon and vetted by the court per the Child Care and Protection Act.'
                ],
                faqs: [
                    { q: 'Do I need a lawyer to file for divorce?', a: 'While you can file pro se, an attorney is highly recommended to ensure paperwork is not rejected by the Supreme Court.' }
                ],
                resources: [
                    { name: 'Matrimonial Causes Act', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' }
                ]
            }
        ]
    },
    employment: {
        title: 'Employment & Labor Law',
        desc: 'Dismissal, equal pay, and workplace rights.',
        issues: [
            {
                id: 'equal-pay',
                title: 'Equal Pay for Equal Work',
                summary: 'Employment (Equal Pay for Men and Women) Act',
                isUrgent: false,
                overview: 'The Employment (Equal Pay for Men and Women) Act (1975) mandates equal pay for "equal work" requiring similar skills, effort, and responsibility under similar conditions, to eliminate gender-based wage discrimination.',
                bullets: [
                    'Employers cannot discriminate based on gender for wages. Fines and wage adjustments can be ordered by the court.',
                    'Retaliation against employees who file complaints or provide evidence is strictly prohibited.',
                    'Disputes undergo mediation and can be referred to a court-appointed referee if settlement fails.'
                ],
                faqs: [
                    { q: 'How is equal pay enforced?', a: 'Through a mediation dispute procedure; if settlement fails, a court-appointed referee handles the matter.' }
                ],
                resources: [
                    { name: 'Employment (Equal Pay) Act', link: 'https://natlex.ilo.org/dyn/natlex2/natlex2/files/download/31019/JAM31019.pdf' }
                ]
            },
            {
                id: 'dismissal',
                title: 'Unfair Dismissal & Redundancy',
                summary: 'Employment Termination and Redundancy Payments Act',
                isUrgent: true,
                overview: 'Employees in Jamaica are protected from unjustifiable dismissal under the Employment (Termination and Redundancy Payments) Act and the Labour Relations and Industrial Disputes Act (LRIDA).',
                bullets: [
                    'Employers must provide a valid reason related to your conduct or the operational requirements of the business.',
                    'You are entitled to notice or payment in lieu if employed continuously for 4 weeks or more.',
                    'Workers have the right to join trade unions and engage in collective bargaining under LRIDA.'
                ],
                faqs: [
                    { q: 'Am I entitled to redundancy pay?', a: 'Yes, if you have worked continuously for 104 weeks (2 years) and your role is made redundant.' }
                ],
                resources: [
                    { name: 'Labour Relations & Industrial Disputes Act', link: 'https://www.mlss.gov.jm' }
                ]
            }
        ]
    },
    criminal: {
        title: 'Criminal Law & Security',
        desc: 'Police accountability, bail, and constitutional rights.',
        issues: [
            {
                id: 'police-accountability',
                title: 'Police Accountability (INDECOM)',
                summary: 'Independent Commission of Investigations Act',
                isUrgent: true,
                overview: 'The Independent Commission of Investigations (INDECOM) independently investigates actions by the Security Forces (JCF, JDF, District Constables, Correctional Officers) that result in death, injury, or the abuse of rights.',
                bullets: [
                    'INDECOM is a civilian-staffed commission with access to all reports, documents, weapons, and forensics relating to an incident.',
                    'The commission has the legal power to arrest and charge officers involved in abuses.',
                    'The JCF Human Rights Policy emphasizes that force must only be used when strictly necessary and proportionate.'
                ],
                faqs: [
                    { q: 'Who investigates police shootings?', a: 'INDECOM independently reviews the conduct and can bring criminal charges against the officers.' }
                ],
                resources: [
                    { name: 'The INDECOM Act', link: 'https://www.indecom.gov.jm/wp-content/uploads/2016/11/INDECOM-Act.pdf' }
                ]
            },
            {
                id: 'bail',
                title: 'Bail & Detention Information',
                summary: 'Your rights under the Bail Act',
                isUrgent: true,
                overview: 'Under the Bail Act, every person charged with an offense is generally entitled to bail, subject to certain exceptions. The Charter specifically provides that detained persons have the right to be informed of the reasons for detention.',
                bullets: [
                    'Bail may be denied if the court believes you will abscond, commit another offense, or interfere with witnesses.',
                    'You are entitled to communicate with a spouse, partner, family member, or lawyer while detained.',
                    'Generally, police must charge or release you within 48 hours.'
                ],
                faqs: [
                    { q: 'Can I get bail at the police station?', a: 'Yes, a Justice of the Peace (JP) or the Police can grant station bail for minor offenses.' }
                ],
                resources: [
                    { name: 'The Constitution of Jamaica', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' }
                ]
            }
        ]
    },
    property: {
        title: 'Property & Tenant',
        desc: 'Eviction, rent disputes, and real estate.',
        issues: [
            {
                id: 'eviction',
                title: 'Unlawful Eviction',
                summary: 'Protections under the Rent Restriction Act',
                isUrgent: true,
                overview: 'In Jamaica, landlords cannot simply lock you out or remove your belongings. Evictions must follow the legal process outlined in the Rent Restriction Act.',
                bullets: [
                    'A landlord must serve you with a valid Notice to Quit. The notice period is typically 30 days.',
                    'If you do not leave after the notice expires, the landlord must apply to the court for a formal eviction order.',
                    'Self-help evictions (cutting off utilities, changing locks) are illegal.'
                ],
                faqs: [
                    { q: 'Can a landlord increase my rent anytime?', a: 'No. Rent for controlled premises can only be increased by a fixed percentage annually (typically 7.5%) without court approval.' }
                ],
                resources: [
                    { name: 'Rent Restriction Act', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' }
                ]
            }
        ]
    },
    accidents: {
        title: 'Traffic & Accidents',
        desc: 'Motor vehicle collisions and personal injury claims.',
        issues: [
            {
                id: 'collision',
                title: 'Motor Vehicle Collisions',
                summary: 'Requirements under the Road Traffic Act',
                isUrgent: true,
                overview: 'If you are involved in a traffic accident in Jamaica, the Road Traffic Act outlines specific obligations you must fulfill to remain compliant with the law.',
                bullets: [
                    'You must stop your vehicle immediately if a collision occurs.',
                    'Report the accident to the nearest police station within 24 hours, especially if there are injuries.',
                    'Do not admit liability at the scene; exchange insurance and contact information with the other driver.'
                ],
                faqs: [
                    { q: 'How long do I have to file a personal injury claim?', a: 'Generally, you have up to six (6) years to file a lawsuit for personal injury or property damage under the Limitation of Actions Act.' }
                ],
                resources: [
                    { name: 'New Road Traffic Act', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' }
                ]
            }
        ]
    },
    general: {
        title: 'Constitutional & General Rights',
        desc: 'Fundamental rights, disability, mental health, and privacy.',
        issues: [
            {
                id: 'constitutional',
                title: 'Charter of Fundamental Rights',
                summary: 'Enforcement and Administrative Justice',
                isUrgent: false,
                overview: 'The Charter of Fundamental Rights and Freedoms (2011) provides expansive protections (civil, political, socio-economic) against the State. The Office of the Public Defender serves as an administrative mechanism for their protection.',
                bullets: [
                    'Integrity of the Person: Right to life, liberty, and protection from torture/inhuman treatment.',
                    'Legal Protections: Equality before the law, right to due process, right to a public trial, right to counsel, and an interpreter.',
                    'Social & Environmental: Right to free primary education and a healthy environment.',
                    'Public Defender: Investigates maladministration and infringement of constitutional rights by government entities.'
                ],
                faqs: [
                    { q: 'Can Parliament pass laws violating my rights?', a: 'No, the Supreme Court has the authority to strike down legislation or administrative actions that violate the Charter.' },
                    { q: 'Who watches the government?', a: 'The Office of the Public Defender acts as an ombudsman resolving injustice resulting from administrative actions by the State.' }
                ],
                resources: [
                    { name: 'Charter of Fundamental Rights', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' },
                    { name: 'Public Defender Act', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' }
                ]
            },
            {
                id: 'disability',
                title: 'Rights of Persons with Disabilities',
                summary: 'The Disabilities Act (2014)',
                isUrgent: false,
                overview: 'The Disabilities Act (2014) aims to promote the individual dignity, autonomy, and independence of Persons with Disabilities (PWDs), aligning domestic law with the UN CRPD.',
                bullets: [
                    'Prohibits discrimination in employment, education, health care, and housing.',
                    'Employers must make reasonable adjustments and cannot discriminate in hiring.',
                    'PWDs have the right to access examinations, courses, public transportation, and facilities.',
                    'The Jamaica Council for Persons with Disabilities (JCPD) maintains a Confidential Register providing Certificates of Registration.'
                ],
                faqs: [
                    { q: 'How are my rights enforced?', a: 'Registration with the JCPD provides legal status to claim benefits and protections under the 2021 Regulations.' }
                ],
                resources: [
                    { name: 'The Disabilities Act, 2014', link: 'http://www.japarliament.gov.jm/attachments/341_The%20Disabilities%20bill,%202014.%20No.13.pdf' }
                ]
            },
            {
                id: 'digital-privacy',
                title: 'Digital Rights & Info Privacy',
                summary: 'Data Protection, ATI, and Cybercrimes',
                isUrgent: false,
                overview: 'As Jamaica moves toward a more digitized society, the Access to Information (ATI) Act, Data Protection Act, and Cybercrimes Act have established modern rights for information transparency and personal privacy.',
                bullets: [
                    'Access to Information (ATI) Act: Recognizes the public\'s right to access official documents held by public authorities.',
                    'Data Protection Act (2020): Establishes the Information Commissioner; protects against misuse of personal data and outlines 8 data processing standards.',
                    'Cybercrimes Act (2010): Provides criminal sanctions for hacking, unauthorized data modification, and malicious system abuse.',
                    'National Identification and Registration Act (NIRA) ensures data protection for identity authentication.'
                ],
                faqs: [
                    { q: 'Can an organization keep my data forever?', a: 'No, according to data protection standards, data must not be kept longer than necessary for the specific purposes it was collected.' }
                ],
                resources: [
                    { name: 'Data Protection Act, 2020', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' },
                    { name: 'Access to Information Act', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' }
                ]
            },
            {
                id: 'mental-health',
                title: 'Mental Health Rights',
                summary: 'The Mental Health Act (1999)',
                isUrgent: true,
                overview: 'The Mental Health Act (1999) replaced colonial-era legislation, establishing a rights-based framework for the care of mentally disordered persons, prioritizing voluntary admission.',
                bullets: [
                    'Clear legal procedures are mandated for involuntary admission, primarily for emergencies or safety.',
                    'Patients have access to a Mental Health Review Board and Appeal Tribunal to challenge detention decisions.',
                    'The Act protects patients\' property and affairs and ensures dignified treatment.',
                    'Guided by principles seen in frameworks like the Bellevue Hospital Management Scheme (2013).'
                ],
                faqs: [
                    { q: 'Can my detention for mental health be challenged?', a: 'Yes, patients and their relatives are provided with a legal mechanism to challenge detention or treatment via the Appeal Tribunal.' }
                ],
                resources: [
                    { name: 'Mental Health Act, 1999', link: 'https://japarliament.gov.jm/attachments/article/339/The%20Data%20Protection%20Act,%202020.pdf' }
                ]
            }
        ]
    }
};

export const getAllIssues = () => {
    return Object.values(legalCategories).flatMap(category => category.issues);
};

export const getIssueById = (issueId) => {
    return getAllIssues().find(issue => issue.id === issueId);
};

export const getCategoryByIssueId = (issueId) => {
    return Object.entries(legalCategories).find(([catId, cat]) => 
        cat.issues.some(issue => issue.id === issueId)
    )?.[0];
};
