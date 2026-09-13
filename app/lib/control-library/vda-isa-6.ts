export type VdaIsaQuestion={id:string;scope:string;question:string;objective:string;must:string;should:string;high:string;veryHigh:string;controlIds:string[]};

// Imported from the official English VDA ISA 6.0 workbook. controlIds are proposed PRVIS mappings.
export const vdaIsaQuestions:VdaIsaQuestion[]=[
  {
    "id": "1.1.1",
    "scope": "Information Security",
    "question": "To what extent are information security policies available?",
    "objective": "The organization needs at least one information security policy. This reflects the importance and significance of information security and is adapted to the organization. Additional policies may be appropriate depending on the size and structure of the organization.",
    "must": "+ The requirements for information security have been determined and documented:\n  - The requirements are adapted to the organization’s goals,\n  - A policy is prepared and is released by the organization.\n+ The policy includes objectives and the significance of information security within the organization.",
    "should": "+ The information security requirements based on the strategy of the organization, legislation and contracts are considered in the policy.\n+ The policy indicates consequences in case of non-conformance. \n+ Other relevant security policies are established.\n+ Periodic review and, if required, revision of the policies are established.\n+ The policies are made available to employees in a suitable form (e.g. intranet).\n+ Employees and external business partners are informed of any changes relevant to them.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "1.2.1",
    "scope": "Information Security",
    "question": "To what extent is information security managed within the organization?",
    "objective": "Only if information security is part of the strategic goals of an organization, information security can be implemented in an organization in a sustainable manner. The information security management system (ISMS) is a control mechanism used by the organization’s management to ensure that information security is the result of sustainable management rather than that of mere coincidence and individual effort.",
    "must": "+ The scope of the ISMS (the organization managed by the ISMS) is defined.\n+ The organization's requirements for the ISMS are determined.\n+ The organizational management has commissioned and approved the ISMS.\n+ The ISMS provides the organizational management with suitable monitoring and control means (e.g. management review).\n+ Applicable controls have been determined (e.g. ISO 27001 Statement of Applicability, completed ISA catalogue).\n+ The effectiveness of the ISMS is regularly reviewed by the management.",
    "should": "None",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-OPS-004"
    ]
  },
  {
    "id": "1.2.2",
    "scope": "Information Security",
    "question": "To what extent are information security responsibilities organized?",
    "objective": "A successful ISMS requires clear responsibilities within the organization.",
    "must": "+ Responsibilities for information security within the organization are defined, documented, and assigned.\n+ The responsible employees are defined and qualified for their task.\n+ The required resources are available.\n+ The contact persons are known within the organization and to relevant business partners.",
    "should": "+ There is a definition and documentation of an adequate information security structure within the organization.\n  - Other relevant security roles are considered.",
    "high": "+ An appropriate organizational separation of responsibilities should be established in order to avoid conflict of interests (separation of duties). (C, I, A)",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "1.2.3",
    "scope": "Information Security",
    "question": "To what extent are information security requirements considered in projects?",
    "objective": "For project implementation, it is important to consider the information security requirements. This applies to projects within the organization regardless of their type. By appropriately establishing the information security process in the project management procedures of the organization, any overlooking of requirements is prevented.",
    "must": "+ Projects are classified while taking into account the information security requirements.",
    "should": "+ The procedure and criteria for the classification of projects are documented.\n+ During an early stage of the project, risk assessment is conducted based on the defined procedure and repeated in case of changes to the project.\n+ For identified information security risks, measures are derived and considered in the project.",
    "high": "+ The measures thus derived are reviewed regularly during the project and reassessed in case of changes to the assessment criteria. (C, I, A)",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001"
    ]
  },
  {
    "id": "1.2.4",
    "scope": "Information Security",
    "question": "To what extent are the responsibilities between external IT service providers and the own organization defined?",
    "objective": "It is important, that a common understanding of the division of responsibilities exists and that the implementation of all security requirements is ensured. Therefore, when using external IT service providers and IT services, the responsibilities regarding the implementation of information security measures are to be defined and verifiably documented.",
    "must": "+ The concerned services and IT services used are identified.\n+ The security requirements relevant to the IT service are determined:\n+ The organization responsible for implementing the requirement is defined and aware of its responsibility.\n+ Mechanisms for shared responsibilities are specified and implemented.\n+ The responsible organization fulfils its respective responsibilities.",
    "should": "+ In case of IT services, configuration has been conceived, implemented, and documented based on the necessary security requirements.\n+ The responsible staff is adequately trained.",
    "high": "+ A list exists indicating the concerned IT services and the respective responsible IT service providers. (C, I, A)\n+ The applicability of the ISA controls has been verified and documented. (C, I, A)\n+ The service configuration is included in the regular security assessments. (C, I, A)\n+ Proof is provided that the IT service providers fulfil their responsibility. (C, I, A)\n+ Integration into local protective measures (such as secure authentication mechanisms) is established and documented. (C, I, A)",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-TPR-001"
    ]
  },
  {
    "id": "1.3.1",
    "scope": "Information Security",
    "question": "To what extent are information assets identified and recorded?",
    "objective": "It is important for each organization to know the information constituting its essential assets (e.g. business secrets, critical business processes, know-how, patents). \nThey are referred to as information assets. An inventory ensures that the organization obtains an overview of its information assets. Moreover, it is important to know the supporting assets (e.g. IT systems, services/IT services, employees) processing these information assets.",
    "must": "+ Information assets and other assets where security is relevant to the organization are identified and recorded.\n  - A person responsible for these information assets is assigned.\n+ The supporting assets processing the information assets are identified and recorded:\n  - A person responsible for these supporting assets is assigned.",
    "should": "+ A catalogue of the relevant information assets exists:\n  - The corresponding supporting assets are assigned to each relevant information asset,\n  - The catalogue is subject to regular review.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-ASM-001"
    ]
  },
  {
    "id": "1.3.2",
    "scope": "Information Security",
    "question": "To what extent are information assets classified and managed in terms of their protection needs?",
    "objective": "The objective of classifying information assets is the consistent determination of their protection needs. For this purpose, the value the information has for the organization is determined based on the protection goals of information security (confidentiality, integrity, and availability) and classified according to a classification scheme. This enables the organization to implement adequate protective measures.",
    "must": "+ A consistent scheme for the classification of information assets regarding the protection goal of confidentiality is available.\n+ Evaluation of the identified information assets is carried out according to the defined criteria and assigned to the existing classification scheme. \n+ Specifications for the handling of supporting assets (e.g. identification, correct handling, transport, storage, return, deletion/disposal) depending on the classification of information assets are in place and implemented.",
    "should": "+ The protection goals of integrity and availability are taken into consideration.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-ASM-001"
    ]
  },
  {
    "id": "1.3.3",
    "scope": "Information Security",
    "question": "To what extent is it ensured that only evaluated and approved external IT services are used for processing the organization’s information assets?",
    "objective": "Particularly in the case of external IT services that can be used at relatively low cost or free of charge, there is an increased risk that procurement and commissioning will be carried out without appropriate consideration of the information security requirements and that security therefore is not ensured.",
    "must": "+ External IT services are not used without explicit assessment and implementation of the information security requirements:\n  - A risk assessment of the external IT services is available,\n  - Legal, regulatory, and contractual requirements are considered.\n+ The external IT services have been harmonized with the protection need of the processed information assets.",
    "should": "+ Requirements regarding the procurement, commissioning and release associated with the use of external IT services are determined and fulfilled.\n+ A procedure for release in consideration of the protection need is established.\n+ External IT services and their approval are documented.\n+ It is verified at regular intervals that only approved external IT services are used.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-ASM-001"
    ]
  },
  {
    "id": "1.3.4",
    "scope": "Information Security",
    "question": "To what extent is it ensured that only evaluated and approved software is used for processing the organization’s information assets?",
    "objective": "Information processing is mostly done using of specific software. Security issues in software will easily become a risk for the information processed. Accordingly, software must be appropriately managed.",
    "must": "+ Software is approved before installation or use. The following aspects are considered:\n  - Limited approval for specific use-cases or roles\n  - Conformance to the information security requirements\n  - Software use rights and licensing \n  - Source / reputation of the software\n+ Software approval also applies to special purpose software such as maintenance tools",
    "should": "+ The types of software such as firmware, operating systems, applications, libraries, device drivers to be managed are determined.\n+ Repositories of managed software exist\n+ The software repositories are protected against unauthorized manipulation\n+ Approval of software is regularly reviewed\n+ Software versions and patch levels are known",
    "high": "None",
    "veryHigh": "+ Additional requirements for software use (e.g., need for control or monitoring of usage) are determined (if any) (C, I, A)",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-ASM-001",
      "CC-OPS-002"
    ]
  },
  {
    "id": "1.4.1",
    "scope": "Information Security",
    "question": "To what extent are information security risks managed?",
    "objective": "Information security risk management aims at the timely detection, assessment and addressing of risks in order to achieve the protection goals of information security. It thus enables the organization to establish adequate measures for protecting its information assets under consideration of the associated prospects and risks. It is recommended to keep the information security risk management of an organization as simple as possible such as to enable its effective and efficient operation.",
    "must": "+ Risk assessments are carried out both at regular intervals and in response to events.\n+ Information security risks are appropriately assessed (e.g. for probability of occurrence and potential damage).\n+ Information security risks are documented.\n+ A responsible person (risk owner) is assigned to each information security risk. This person is responsible for the assessment and handling of the information security risks.",
    "should": "+ A procedure is in place defining how to identify, assess and address security risks within the organization.\n+ Criteria for the assessment and handling of  security risks exist.\n+ Measures for handling security risks and the persons responsible for these are specified and documented:\n  - A plan of measures or an overview of their state of implementation is followed.\n+ In case of changes to the environment (e.g. organizational structure, location, changes to regulations), reassessment is carried out in a timely manner.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-ASM-001"
    ]
  },
  {
    "id": "1.5.1",
    "scope": "Information Security",
    "question": "To what extent is compliance with information security ensured in procedures and processes?",
    "objective": "It is not sufficient to define information security requirements and to prepare and publish policies. It is important to regularly review their effectiveness.",
    "must": "+ Observation of policies is verified throughout the organization.\n+ Information security policies and procedures are reviewed at regular intervals.\n+ Measures for correcting potential non-conformities (deviations) are initiated and pursued.\n+ Compliance with information security requirements (e.g. technical specifications) is verified at regular intervals.\n+ The results of the conducted reviews are recorded and retained.",
    "should": "+ A plan for content and framework conditions (time schedule, scope, controls) of the reviews to be conducted is provided.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "1.5.2",
    "scope": "Information Security",
    "question": "To what extent is the ISMS reviewed by an independent authority?",
    "objective": "As an essential control mechanism, assessing the effectiveness of the ISMS from merely an internal point of view is insufficient. Additionally, an independent and therefore objective assessment shall be obtained at regular intervals and in case of fundamental changes.",
    "must": "+ Information security reviews are carried out by an independent and competent body at regular intervals and in case of fundamental changes.\n+ Measures for correcting potential deviations are initiated and pursued.",
    "should": "+ The results of conducted reviews are documented and reported to the management of the organization.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "1.6.1",
    "scope": "Information Security",
    "question": "To what extent are information security relevant events or observations reported?",
    "objective": "Potential security events or observations are detected by anyone. It is vital that anyone can and knows when and how to report anything that one has observed and that has potential security implications (observations) or events so that the experts can decide if and how it needs to be handled.",
    "must": "+ A definition for a reportable security event or observation exists and is known by employees and relevant stakeholders. The following aspects are considered:\n  - Events and observations related to personnel (e.g., misconduct / misbehaviour)\n  - Events and observations related to physical security (e.g., intrusion, theft, unauthorized access to security zones, vulnerabilities in the security zones)\n  - Events and observations related to IT and cyber security (e.g., vulnerable IT-systems, detected successful or unsuccessful attacks)\n  - Events and observations related to suppliers and other business partners (e.g., any incidents that can have negative effect on the security of own organization)\n+ Adequate mechanisms based on perceived risks to report security events are defined, implemented, and known to all relevant potential reporters\n+ Adequate channels for communication with event reporters exist.",
    "should": "+ A single point of contact (SPOC) for event reporting exists.\n+ Different reporting channels according to perceived severity exist (i.e., real time communication for significant events / emergencies in addition to asynchronous mechanisms such as tickets or email) are available.\n+ Employees are obliged and trained to report relevant events.\n+ Security event reports from external parties are considered.\n  - An externally accessible way to report security events exists and is communicated,\n  - Reaction to security event reports from external parties are defined\n+ Mechanism to - and information how to - report incidents is accessible by all relevant reporters.\n+ A feedback procedure to reporters is established.",
    "high": "None",
    "veryHigh": "+ Tests and exercises of event and observation reporting are conducted regularly. (C, I, A)",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-IAM-003",
      "CC-TPR-001"
    ]
  },
  {
    "id": "1.6.2",
    "scope": "Information Security",
    "question": "To what extent are reported security events managed?",
    "objective": "Once security events are reported, it is vital that the handling of the events is managed. This means to ensure that the type and criticality of the reported event as well as the persons responsible are quickly identified to ensure that time-critical aspects can be handled in time. Once identification is done, ensuring that the responsible persons become aware and deal with the event within a reasonable time frame is necessary. Furthermore, if the event affects multiple different persons, or management also include coordinating communication is a important part of event management. Finally, if there are external (contractual or regulatory) reporting requirements, its important to ensure that these are also fulfilled in a professional way.",
    "must": "+ Reported events are processed without undue delay.\n+ An adequate reaction to reported security events is ensured.\n+ Lessons learned are incorporated into continuous improvement.",
    "should": "+ During processing, reported events are categorized (e.g. by responsibility into personnel, physical and cyber), qualified (e.g. not security relevant, observation, suggested security improvement, security vulnerability, security incident) and prioritized (e.g. low, moderate, severe, critical).\n+ Responsibilities for handling of events based on their category are defined and assigned. The following aspects are considered:\n  - Coordination of incidents and vulnerabilities across multiple categories\n  - Qualification and resources\n  - Contact mechanisms based on type and priority (e.g., non-time-critical communication, time-critical communication, emergency communication)\n  - Absence-management\n+ A strategy for filing official reports and searching prosecution of potentially criminally relevant aspects of security incidents exists. (C, I, A)",
    "high": "+ Maximum response times based on class, category and severity are defined. (C, I, A)\n+ Event not processed appropriately according to their priority are escalated. (C, I, A)\n  - Conditions and thresholds such as maximum reaction times before escalation are defined\n  - Mechanisms, processes, and contacts for escalation are defined\n  - Escalation paths up to the organization’s top management is defined\n+ Lawful, regulatory, and contractual reporting obligations and respective contact information are known. (C, I, A)\n+ A communication strategy for security related events exist. The following aspects are considered: (C, I, A)\n  - To whom to communicate (e.g., shareholders, affected business partners and customers, other shareholders, general public)\n  - When to communicate\n  - Responsibilities for communication\n  - Authorization and approval of communication\n  - Legal and regulatory restrictions of communication\n  - What to communicate (e.g. prepared templates and building blocks for specific scenarios)\n  - How to communicate (e.g., communication channels)\n+ Procedures for response to supplier security incidents are established. The following aspects are considered: (C, I, A)\n  - Analysis of the impact on the own organization and invocation of appropriate internal mechanisms\n  - The need for reporting according to own reporting procedures",
    "veryHigh": "+ Handling of events in different categories and priorities is regularly tested. (A)\n  - Exercise or simulation of rarely occurring categories and priorities\n  - Exercise or simulation include escalation mechanisms",
    "controlIds": [
      "CC-GOV-001",
      "CC-INC-001",
      "CC-OPS-002"
    ]
  },
  {
    "id": "1.6.3",
    "scope": "Information Security",
    "question": "To what extent is the organization prepared to handle crisis situations?",
    "objective": "A crisis situation occurs If exceptional situations (e.g. natural disasters, physical attacks, pandemics, exceptional social situations, cyber-attacks causing major infrastructure failures) are severely disrupting key business operations. In such cases, the main priority of the organization is to handle the situation as gracefully as possible and recover as quickly as possible. To achieve that and since time is of the essence, switching to a crisis management mode executing pre-planned procedures having specific distribution of responsibilities and structures enables an organization to deal with such a situation is the usual approach.",
    "must": "+ An appropriate planning to react to and recover from crisis situations exists.\n  - The required resources are available.\n+ Responsibilities and authority for crisis management within the organization are defined, documented, and assigned.\n+ The responsible employees are defined and qualified for their task.",
    "should": "+ Methods to detect crisis situations are established.\n  - General indications for the existence or imminence of a crisis situation and specific predictable crisis are identified\n+ A procedure to invoke and/or escalate crisis management is in place.\n+ Strategic goals and their priority in crisis situations are defined and known to relevant personnel. The following aspects are considered:\n  - Ethical priorities (e.g., protection of life and health)\n  - Core business processes (e.g., processes that ensure the survival of the organization)\n  - Appropriate information security\n+ A crisis management team is defined and approved. The following aspects are considered:\n  - Management commitment\n  - Composition (e.g., participation of all major functions of the organization including organization leadership (management board), business operations (production), HR, information security, corporate security, corporate emergency services, IT/cyber security, communication, finance) \n  - Structure and roles\n  - Competences of members\n  - Expectation and authority\n  - Decision making procedures\n+ Crisis policies and procedures are defined and approved. The following aspects are considered:\n  - Exceptional authorities and decision-making processes beyond the crisis management team\n  - Primary and backup means of communication\n  - Emergency operating procedures\n  - Exceptional organizational structures (e.g., reporting, information gathering, decision making)\n  - Exceptional functions, responsibilities, and authority (including reporting)\n  - Exceptional tools \n+ Crisis planning is reviewed and updated regularly.",
    "high": "+ Relevant different potential crisis scenarios are identified. The following aspects are considered: (A)\n  - Crisis situations with unavailability of key personnel (e.g. Health crisis, Kidnapping / accidents affecting organization leadership):\n  - Crisis situations with unavailable of key physical resources (e.g. fire or natural disasters at specific sites)\n  - Crisis situations with outage of key infrastructure (e.g. outage of key communication channels, complete outage of IT infrastructure)\n+ Necessary resources and information to handle crisis (e.g. communication infrastructure, availability of necessary information such as contact information and relevant risks in different crisis situations) are identified. (A)\n  - Appropriate measures to ensure availability of infrastructure or fallback planning and information considering different crisis scenarios are in place\n+ A communication strategy for crisis situations exist. The following aspects are considered: (A)\n  - To whom to communicate (e.g., shareholders, affected business partners and customers, other shareholders, general public)\n  - When to communicate\n  - Responsibilities for communication\n  - Authorization and approval of communication\n  - Legal and regulatory restrictions of communication (e.g., stock corporation regulations)\n  - What to communicate (e.g. prepared templates for statements, contact information and building blocks for specific scenarios)\n  - Communication channels (e.g., Media channels, social media)\n  - Instruments to monitor communication\n  - Instruction and procedures for employees (in case of direct communication approaches such as direct contact of employees by business partners)\n+ The efficiency, feasibility, and appropriateness of the crisis planning is evaluated regularly. (A)\n+ Spot based testing of crisis planning is conducted ((e.g., simulation, table-top-exercises involving key personnel) (A)",
    "veryHigh": "+ Crisis exercises and simulations involving all relevant persons, decision makers are conducted regularly. (A)",
    "controlIds": [
      "CC-GOV-001",
      "CC-BCM-001"
    ]
  },
  {
    "id": "2.1.1",
    "scope": "Information Security",
    "question": "To what extent is the qualification of employees for sensitive work fields ensured?",
    "objective": "Competent, reliable and trustworthy employees are a key to information security within the organization Therefore, it is important to check the qualifications of potential employees (e.g. applicants) to an appropriate extent.",
    "must": "+ Sensitive work fields and jobs are determined.\n+ The requirements for employees with respect to their job profiles are determined and fulfilled.\n+ The identity of potential employees is verified (e.g. checking identity documents).",
    "should": "+ The personal suitability of potential employees is verified by means of simple methods (e.g. job interview).\n+ An extended suitability verification depending on the respective work field and job is conducted. (e.g. assessment centre, psychological analysis, checking of references, certificates and diploma, checking of certificates of conduct, checking of professional and private background).",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-IAM-003"
    ]
  },
  {
    "id": "2.1.2",
    "scope": "Information Security",
    "question": "To what extent is all staff contractually bound to comply with information security policies?",
    "objective": "Organizations are subject to legislation, regulations and internal policies. Already when hiring staff, it must be ensured that employees commit to compliance with the policies and are aware of the consequences of misconduct.",
    "must": "+ A non-disclosure obligation is in effect.\n+ An obligation to comply with the information security policies is in effect.",
    "should": "+ A non-disclosure obligation beyond the employment contract or order is in effect.\n+ Information security aspects are considered in the employment contracts of the staff.\n+ A procedure for handling violations of said obligations is described.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "2.1.3",
    "scope": "Information Security",
    "question": "To what extent is staff made aware of and trained with respect to the risks arising from the handling of information?",
    "objective": "If the requirements and risks of information security are not known to the employees, there is a risk of misconduct resulting in damage to the organization. Therefore, it is important that information security is internalized and practiced as a natural part of their work.",
    "must": "+ Employees are trained and made aware.",
    "should": "+ A concept for awareness and training of employees is prepared. As a minimum, the following aspects are considered:\n  - Information security policy,\n  - Reports of information security events,\n  - Reaction to occurrence of malware,\n  - Policies regarding user accounts and login information (e.g. password policy),\n  - Compliance issues of information security,\n  - Requirements and procedures regarding the use of non-disclosure agreements when sharing information requiring protection,\n  - Use of external IT services.\n+ Target groups for training and awareness measures (i.e., people working in specific risk environments such as administrators, employees having access to customer networks, personnel in areas of manufacturing) are identified and considered in a training concept.\n+ The concept has been approved by the responsible management.\n+ Training and awareness measures are carried out both at regular intervals and in response to events.\n+ Participation in training and awareness measures is documented. \n+ Contact persons for information security are known to employees.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-IAM-003",
      "CC-NET-001"
    ]
  },
  {
    "id": "2.1.4",
    "scope": "Information Security",
    "question": "To what extent is mobile work regulated?",
    "objective": "Working outside the specifically defined security zones (teleworking) creates risks requiring corresponding protective measures.",
    "must": "+ The requirements for teleworking are determined and fulfilled. The following aspects are considered:\n  - Secure handling of and access to information (in both electronic and paper form) while considering the protection needs and the contractual requirements applying to private (e.g. home office) and public surroundings (e.g. during travels),\n  - Behavior in private surroundings,\n  - Behavior in public surroundings,\n  - Measures for protection from theft (e.g. in public surroundings),\n+ The organization’s network is accessed via a secured connection (e.g. VPN) and strong authentication.",
    "should": "+ The following aspects are considered:\n  - Measures for travelling (e.g. viewing by authorities),\n  - Measures for travelling to security-critical countries.\n+ Employee awareness.",
    "high": "+ Protective measures against overhearing and viewing are implemented. (C)",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-IAM-003",
      "CC-NET-001"
    ]
  },
  {
    "id": "3.1.1",
    "scope": "Information Security",
    "question": "To what extent are security zones managed to protect information assets?",
    "objective": "Security zones provide physical protection of information assets. The more sensitive the information assets to be processed are the more protective measures are required.",
    "must": "+ A security zone concept including the associated protective measures based on the requirements for the handling of information assets is in place:\n  - Physical conditions (e.g. premises / buildings / spaces) are considered in the definition of security zones,\n  - This also includes delivery and shipping areas.\n+ The defined protective measures are implemented.\n+ The code of conduct for security zones is known to all persons involved.",
    "should": "+ Procedures for allocation and revocation of access rights are established.\n+ Visitor management policies (including registration and escorting of visitors) are defined.\n+ Policies for carrying along and using mobile IT devices and mobile data storage devices (e.g. registration before they are carried along, identification obligations) are defined and implemented.\n+ Network/infrastructure components (own or customer networks) are protected against unauthorized access.\n+ External properties used for storing and processing information assets are considered in the security zone concept (e.g. storage rooms, garages, workshops, test tracks, data processing centres).",
    "high": "+ Protective measures against simple overhearing and viewing are implemented. (C)",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-ASM-001",
      "CC-IAM-003",
      "CC-NET-001"
    ]
  },
  {
    "id": "3.1.2",
    "scope": "Information Security",
    "question": "Superseded by 1.6.3, 5.2.8 and 5.2.9",
    "objective": "",
    "must": "",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "3.1.3",
    "scope": "Information Security",
    "question": "To what extent is the handling of supporting assets managed?",
    "objective": "During their lifecycle (e.g. usage, disposal), supporting assets are subject to risks such as loss, theft or unauthorized viewing.",
    "must": "+ The requirements for the handling of supporting assets (e.g. transport, storage, repair, loss, return, disposal) are determined and fulfilled.",
    "should": "None",
    "high": "+ Supporting assets are protected. Disposal of supporting assets is conducted in accordance with one of the relevant standards (e.g. ISO 21964, at least Security Level 4). (C)",
    "veryHigh": "None",
    "controlIds": [
      "CC-RSK-001",
      "CC-ASM-001"
    ]
  },
  {
    "id": "3.1.4",
    "scope": "Information Security",
    "question": "To what extent is the handling of mobile IT devices and mobile data storage devices managed?",
    "objective": "Mobile IT devices (e.g. notebooks, tablets, smartphones) and mobile data storage devices (e.g. SD cards, hard drives) are generally used not only on the premises of an organization, but also in mobile applications. This presents an increased risk with respect to e.g. loss or theft.",
    "must": "+ The requirements for mobile IT devices and mobile data storage devices are determined and fulfilled. The following aspects are considered: \n  - Encryption,\n  - Access protection (e.g. PIN, password),\n  - Marking (also considering requirements for use in the presence of customers).",
    "should": "+ Registration of the IT devices.\n+ Users are informed of missing data protection on mobile devices.",
    "high": "+ General encryption of mobile data storage devices or the information assets stored thereon: (C, I)\n  - Where this is technically not feasible, information is protected by similarly effective measures.",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-IAM-003",
      "CC-PRI-001"
    ]
  },
  {
    "id": "4.1.1",
    "scope": "Information Security",
    "question": "To what extent is the use of identification means managed?",
    "objective": "To check the authorization for both physical access and electronic access, means of identification such as keys, visual IDs, other physical access devices as well as cryptographic tokens are often used. The security features are only reliable if the use of such identification means is handled adequately.",
    "must": "+ The requirements for the handling of identification means over the entire lifecycle are determined and fulfilled. The following aspects are considered:\n  - Creation, handover, return and destruction,\n  - Validity periods,\n  - Traceability,\n  - Handling of loss.",
    "should": "+ Identification means can be produced under controlled conditions only.",
    "high": "+ The validity of identification means is limited to an appropriate period. (C, I, A)\n+ A strategy of blocking or invalidation of identification means in case of loss is prepared and implemented as far as possible. (C, I, A)",
    "veryHigh": "None",
    "controlIds": [
      "CC-IAM-003"
    ]
  },
  {
    "id": "4.1.2",
    "scope": "Information Security",
    "question": "To what extent is the user access to IT services and IT systems secured?",
    "objective": "Only securely identified (authenticated) users are to gain access to IT systems. For this purpose, the identity of a user is securely determined by suitable procedures.",
    "must": "+ The procedures for user authentication have been selected based on a risk assessment. Possible attack scenarios have been considered (e.g. direct accessibility via the internet).\n+ State of the art procedures for user authentication are applied.",
    "should": "+ The user authentication procedures are defined and implemented based on the business-related and security-relevant requirements:\n  - Users are authenticated at least by means of strong passwords according to the state of the art.\n+ Superior procedures are used for the authentication of privileged user accounts (e.g. Privileged Access Management, two-factor authentication).",
    "high": "+ Depending on the risk assessment, authentication procedure and access control have been enhanced by supplementary measures (e.g. continuous access monitoring with respect to irregularities or use of strong authentication, automatic logout, disabling in case of inactivity, or brute force prevention). (C, I, A)",
    "veryHigh": "+ Before gaining access to data of very high protection needs, users are authenticated by means of strong authentication (e.g. two-factor authentication) according to the state of the art. (C, I)",
    "controlIds": [
      "CC-RSK-001",
      "CC-IAM-003"
    ]
  },
  {
    "id": "4.1.3",
    "scope": "Information Security",
    "question": "To what extent are user accounts and login information securely managed and applied?",
    "objective": "Access to information and IT systems is provided via validated user accounts assigned to a person. It is important to protect login information and to ensure the traceability of transactions and accesses.",
    "must": "+ The creating, changing, and deleting of user accounts is conducted.\n+ Unique and personalized user accounts are used.\n+ The use of “collective accounts” is regulated (e.g. restricted to cases where traceability of actions is dispensable).\n+ User accounts are disabled immediately after the user has resigned from or left the organization (e.g. upon termination of the employment contract).\n+ User accounts are regularly reviewed.\n+ The login information is provided to the user in a secure manner.\n+ A policy for the handling of login information is defined and implemented. The following aspects are considered:\n  - No disclosure of login information to third parties\n  - not even to persons of authority\n  - under observation of legal parameters\n  - No writing down or unencrypted storing of login information\n  - Immediate changing of login information whenever potential compromising is suspected\n  - No use of identical login information for business and non-business purposes\n  - Changing of temporary or initial login information following the 1st login   - Requirements for the quality of authentication information (e.g. length of password, types of characters to be used).\n+ The login information (e.g. passwords) of a personalized user account must be known to the assigned user only.",
    "should": "+ A basic user account with minimum access rights and functionalities is existent and used.\n+ Default accounts and passwords pre-configured by manufacturers are disabled (e.g. by blocking or changing of password).\n+ User accounts are created or authorized by the responsible body.\n+ Creating user accounts is subject to an approval process (four-eyes principle).\n+ User accounts of service providers are disabled upon completion of their task.\n+ Deadlines for disabling and deleting user accounts are defined.\n+ The use of default passwords is technically prevented.\n+ Where strong authentication is applied, the use of the medium (e.g. ownership factor) is secure.\n+ User accounts are reviewed at regular intervals. This also includes user accounts in customers' IT systems.\n+ Interactive login for service accounts (technical accounts) is technically prevented.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-IAM-003",
      "CC-TPR-001"
    ]
  },
  {
    "id": "4.2.1",
    "scope": "Information Security",
    "question": "To what extent are access rights assigned and managed?",
    "objective": "The management of access rights ensures that only authorized users have access to information and IT services. For this purpose, access rights are assigned to user accounts.",
    "must": "+ The requirements for the management of access rights (authorization) are determined and fulfilled. The following aspects are considered:\n  - Procedure for application, verification, and approval,\n  - Applying the minimum (“need-to-know”/\"least privilege\") principle.\n  - Access rights are revoked when no longer needed\n+ The access rights granted for normal and privileged user accounts and technical accounts are reviewed at regular intervals also within IT systems of customers.",
    "should": "+ Strategies for authorizing access to information are prepared.\n+ Authorization roles are used.\n+ Rights are allocated on a need-to-use basis and according to the role and/or area of responsibility. \n+ Normal user accounts are not granted privileged access rights.\n+ The access rights of a user account are adapted after the user has changed (e.g. to another field of responsibility).",
    "high": "+ The access rights are approved by the responsible internal Information Officer. (C, I, A)",
    "veryHigh": "+ Prevention of unauthorized persons gaining access and information (privileged users): (C)\n  - Information is stored in encrypted form at content level (e.g. file level).\n  - Where encryption is not feasible, information shall be protected by similarly effective measures. \n+ Existing access rights are regularly reviewed at shorter intervals (e.g. quarterly) (C)",
    "controlIds": [
      "CC-IAM-003"
    ]
  },
  {
    "id": "5.1.1",
    "scope": "Information Security",
    "question": "To what extent is the use of cryptographic procedures managed?",
    "objective": "When using cryptographic procedures, it is important to consider risks in the field of availability (lost key material) as well as risks due to incorrectly applied procedures in the fields of integrity and confidentiality (poor algorithms/protocols or insufficient key strengths).",
    "must": "+ All cryptographic procedures used (e.g. encryption, signature, and hash algorithms, protocols) provide the security required by the respective application field according to the recognized industry standard,\n  - to the extent legally feasible.",
    "should": "+ Preparation of technical rules containing requirements for encryption in order to protect information according to its classification.\n+ A concept for the application of cryptography is defined and implemented. The following aspects are considered:\n  - Cryptographic procedures,\n  - Key strengths,\n  - Procedures for the complete lifecycle of cryptographic keys, including generation, storage, archiving, retrieval, distribution, deactivation, renewal, and deletion.\n+ An emergency process for restoring key material is established.",
    "high": "+ Key sovereignty requirements (particularly in case of external processing) are determined and fulfilled. (C, I)",
    "veryHigh": "None",
    "controlIds": [
      "CC-RSK-001"
    ]
  },
  {
    "id": "5.1.2",
    "scope": "Information Security",
    "question": "To what extent is information protected during transfer?",
    "objective": "When being transferred via public or private networks, information can in some circumstances be read or manipulated by unauthorized third parties. Therefore, requirements regarding the protection needs of the information must be determined and implemented by taking suitable measures during such transfer.",
    "must": "+ The network services used to transfer information are identified and documented. \n+ Policies and procedures in accordance with the classification requirements for the use of network services are defined and implemented.\n+ Measures for the protection of transferred contents against unauthorized access are implemented.",
    "should": "+ Measures for ensuring correct addressing and correct transfer of information are implemented.\n+ Electronic data exchange is conducted using content or transport encryption according to the respective classification. \n+ Remote access connections are verified to possess adequate security features (e.g., encryption, granting and termination of access) and capabilities.",
    "high": "+ Information is transported or transferred in encrypted form: (C)\n  - Where encryption is not feasible, information must be protected by similarly effective measures.",
    "veryHigh": "+ Information is transported or transferred in content-encrypted form. (C)",
    "controlIds": [
      "CC-GOV-001",
      "CC-IAM-003",
      "CC-NET-001"
    ]
  },
  {
    "id": "5.2.1",
    "scope": "Information Security",
    "question": "To what extent are changes managed?",
    "objective": "The objective is to ensure that information security aspects are considered in case of any changes to the organization, business processes and IT systems (Change Management) in order to prevent these changes from causing an uncontrolled reduction in the information security level.",
    "must": "+ Information security requirements for changes to the organization, business processes, IT systems are determined and applied.",
    "should": "+ A formal approval procedure is established.\n+ Changes are verified and assessed for their potential impact on the information security.\n+ Changes affecting the information security are subjected to planning and testing.\n+ Procedures for fallback in fault cases are considered.",
    "high": "+ Compliance with the information security requirements is verified during and after the changes are applied. (C, I, A)",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "5.2.2",
    "scope": "Information Security",
    "question": "To what extent are development and testing environments separated from operational environments?",
    "objective": "The objective of separating the development, testing and operational environments is to ensure that the availability, confidentiality and integrity of productive data are maintained.",
    "must": "+ The IT systems have been subjected to risk assessment in order to determine the necessity of their separation into development, testing and operational systems.\n+ A segmentation is implemented based on the results of risk analysis.",
    "should": "+ The requirements for development and testing environments are determined and implemented. The following aspects are considered:\n  - Separation of development, testing and operational systems,\n  - No development and system tools on operational systems (except those required for operation),\n  - Use of different user profiles for development, testing, and operational systems.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-RSK-001",
      "CC-NET-001"
    ]
  },
  {
    "id": "5.2.3",
    "scope": "Information Security",
    "question": "To what extent are IT systems protected against malware?",
    "objective": "The aim is to both technically and organizationally ensure the protection of IT systems against malware.",
    "must": "+ Requirements for protection against malware are determined.\n+ Technical and organizational measures for protection against malware are defined and implemented.",
    "should": "+ Unnecessary network services are disabled.\n+ Access to network services is restricted to necessary access by means of suitable protective measures (see examples).\n+ Malware protection software is installed and updated automatically at regular intervals (e.g. virus scanner).\n+ Received files and software are automatically inspected for malware prior to their execution (on-access scan).\n+ The entire data contents of all systems is regularly inspected for malware.\n+ Data transferred by central gateways (e.g. e-mail, internet, third-party networks) is automatically inspected by means of protection software:\n  - Encrypted connections are considered.\n+ Measures to prevent protection software from being deactivated or altered by users are defined and implemented.\n+ Case-related staff awareness measures.\n+ For IT systems operated without the use of malware protection software, alternative measures (e.g. special resilience measures, few services, no active users, network isolation) are implemented.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-IAM-003",
      "CC-NET-001",
      "CC-HRS-002"
    ]
  },
  {
    "id": "5.2.4",
    "scope": "Information Security",
    "question": "To what extent are event logs recorded and analysed?",
    "objective": "Event logs support the traceability of events in case of a security incident. This requires that events necessary to determine the causes are recorded and stored. In addition, the logging and analysis of activities in accordance with applicable legislation (e.g. Data Protection or Works Constitution Act) is required to determine which user account has made changes to IT systems.",
    "must": "+ Information security requirements regarding the handling of event logs are determined and fulfilled.\n+ Security-relevant requirements regarding the logging of activities of system administrators and users are determined and fulfilled.\n+ The IT systems used are assessed regarding the necessity of logging.\n+ When using external IT services, information on the monitoring options is obtained and considered in the assessment.\n+ Event logs are checked regularly for rule violations and noticeable problems in compliance with the permissible legal and organizational provisions.",
    "should": "+ A procedure for the escalation of relevant events to the responsible body (e.g. security incident report, data protection, corporate security, IT security) is defined and established.\n+ Event logs (contents and meta data) are protected against alteration. (e.g. by a dedicated environment).\n+ Adequate monitoring and recording of any actions on the network that are relevant to information security are established.",
    "high": "+ Information security requirements relevant to the security during the handling of event logs, e.g. contractual requirements, are determined and implemented. (C, I, A)\n+ Cases of access during connection and disconnection of external networks (e.g. remote maintenance) are logged. (C, I, A)",
    "veryHigh": "+ Logging of any access to data of very high protection needs as far as technically feasible and as permissible according to legal and organizational provisions. (C, I)",
    "controlIds": [
      "CC-GOV-001",
      "CC-NET-001",
      "CC-INC-001",
      "CC-OPS-004"
    ]
  },
  {
    "id": "5.2.5",
    "scope": "Information Security",
    "question": "To what extent are vulnerabilities identified and addressed?",
    "objective": "Vulnerabilities increase the risk of IT systems being unable to meet the requirements for confidentiality, availability and integrity. Exploitation of vulnerabilities is among the possible ways for attackers to gain access to the IT system or to threaten its operating stability.",
    "must": "+ Information on technical vulnerabilities for the IT systems in use is gathered (e.g. information from the manufacturer, system audits, CVS database) and evaluated (e.g. Common Vulnerability Scoring System CVSS)\n+ Potentially affected IT systems and software are identified, assessed and any vulnerabilities are addressed.",
    "should": "+ An adequate patch management is defined and implemented (e.g. patch testing and installation).\n+ Risk minimizing measures are implemented, as necessary.\n+ Successful installation of patches is verified in an appropriate manner.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-RSK-001",
      "CC-IAM-003",
      "CC-OPS-002"
    ]
  },
  {
    "id": "5.2.6",
    "scope": "Information Security",
    "question": "To what extent are IT systems and services technically checked (system and service audit)?",
    "objective": "The objective of technical checks is the detection of states which can jeopardize the availability, confidentiality or integrity of IT systems and services.",
    "must": "+ Requirements for auditing IT systems or services are determined.\n+ The scope of the system audit is specified in a timely manner.\n+ System or service audits are coordinated with the operator and users of the IT systems or services.\n+ The results of system or service audits are stored in a traceable manner and reported to the relevant management.\n+ Measures are derived from the results.",
    "should": "+ System and service audits are planned taking into account any security risks they might cause (e.g. disturbances).\n+ Regular system or service audits are performed\n  - carried out by qualified personnel\n  - suitable tools (e.g. vulnerability scanners) are used for system and service audits (if applicable)\n  - performed from the internet and the internal network\n+ Within a reasonable period following completion of the audit, a report is prepared.",
    "high": "+ For critical IT systems or services, additional system or service audit requirements have been identified and are fulfilled (e.g., service specific tests and tools and/or human penetration tests, risk-based time intervals) (A)",
    "veryHigh": "+ IT systems and services are regularly scanned for vulnerabilities. (A)\n      - Suitable protective measures must be implemented for systems and services that may not be scanned.",
    "controlIds": [
      "CC-RSK-001",
      "CC-NET-001",
      "CC-OPS-002"
    ]
  },
  {
    "id": "5.2.7",
    "scope": "Information Security",
    "question": "To what extent is the network of the organization managed?",
    "objective": "IT systems in a network are exposed to different risks or have different protection needs. In order to detect or prevent unintended data exchange or access between these IT systems, they are subdivided into suitable segments and access is controlled and monitored by means of security technologies.",
    "must": "+ Requirements for the management and control of networks are determined and fulfilled.\n+ Requirements regarding network segmentation are determined and fulfilled.",
    "should": "+ Procedures for the management and control of networks are defined.\n+ For a risk-based network segmentation, the following aspects are considered:\n  - Limitations for connecting IT systems to the network,\n  - Use of security technologies,\n  - Performance, trust, availability, security, and safety considerations\n  - Limitation of impact in case of compromised IT systems\n  - Detection of potential attacks and lateral movement of attackers\n  - Separation of networks with different operational purpose (e.g. test and development networks, office network, manufacturing networks)\n  - The increased risk due to network services accessible via the internet,\n  - Technology-specific separation options when using external IT services,\n  - Adequate separation between own networks and customer networks while considering customer requirements\n  - Detection and prevention of data loss/leakage",
    "high": "+ Extended requirements for the management and control of networks are determined and implemented. The following aspects are considered: (C, I, A)\n  - Authentication of IT systems on the network,\n  - Access to the management interfaces of IT systems is restricted.\n  - Specific risks (e.g. wireless and remote access)",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-IAM-003",
      "CC-NET-001"
    ]
  },
  {
    "id": "5.2.8",
    "scope": "Information Security",
    "question": "To what extent is continuity planning for IT services in place?",
    "objective": "Continuity (including contingency) planning for IT services is part of an overall program for achieving continuity of operations for organizational mission and business critical functions. Actions addressed in continuity plans include orderly system degradation, system shutdown, fallback to a manual mode, alternate information flows, and operating in modes reserved for when a security incident occurs.",
    "must": "+ Critical IT services are identified, and business impact is considered.\n+ Requirements and responsibilities for continuity and recovery of those IT services are known to relevant stakeholders and fulfilled.",
    "should": "+ Critical IT systems are identified\n - the relevant systems are classified to have the appropriate protection need\n - adequate and appropriate security measures are implemented\n+ Continuity planning includes at least the following scenarios affecting critical IT systems:\n  - (Distributed) Denial of Service attacks\n  - Successful ransomware attacks and other sabotage activities \n  - System failure \n  - Natural disaster \n+ Continuity planning considers the following cases \n   - Alternative communication strategies, in case primary communication means are not available \n  - Alternative storage strategies, in case primary storage means are not available\n  - Alternative power and network\n+ Continuity planning is regularly reviewed and updated",
    "high": "+ Continuity planning includes predefined time frames (Recovery Time Objective) for resumption of operation in line with requirements. (A)\n+ Appropriate SLAs with external service providers according to continuity planning are in place. (A)\n+ Continuity plans include coordination of contractually agreed communication with business partners (A)\n+ Continuity planning is regularly tested including a full recovery and reconstitution of the system to a known state and compliance with defined target times. (A)\n+ A backup and recovery strategy for critical IT services and information is defined and implemented. The following aspects are considered: \n  - Backups are protected against unauthorized modification or deletion by malicious software. (I, A)\n  - Backups are protected against unauthorized access by malicious software or operators (C, I)",
    "veryHigh": "+ Continuity planning is coordinated with the continuity plans of relevant external service providers. (A)\n+ Continuance of essential mission and business functions with minimal or no loss of operational continuity is possible. The plan for continuance of essential mission and business functions considers the following aspects:\n  - Alternate operation strategies and necessary separated standby systems to retain and/or resume operation to the extent possible if critical IT services become unavailable. (A)\n  - Alternate storage and backup sites that provide controls equivalent to that of the primary site. (C, I, A)\n+ Continuity planning is tested regularly. Tests and any lessons learned are documented. (I, A)",
    "controlIds": [
      "CC-GOV-001",
      "CC-NET-001",
      "CC-INC-001",
      "CC-BCM-001"
    ]
  },
  {
    "id": "5.2.9",
    "scope": "Information Security",
    "question": "To what extent is the backup and recovery of data and IT services guaranteed?",
    "objective": "Data and IT services can become unavailable through events such as hardware failures, software defects, operator errors or attacks. Backup and recovery enables organizations to recover from relevant situations and limit potential harm to the organization to a reasonable amount.",
    "must": "+ Backup concepts exist for relevant IT systems. The following aspects are considered:\n  - Appropriate protective measures to ensure confidentiality, integrity, and availability for data backups.\n+ Recovery concepts exist for relevant IT services.",
    "should": "+ A backup and recovery concept exists for each relevant IT service.\n  - Dependencies between IT services and the sequence for recovery are considered.",
    "high": "+ Backup and recovery concepts are methodically reviewed at regular intervals. (A)\n+ General restore capability is considered and tested (e.g., sample testing, test systems) (I, A)\n+ Backup and recovery concepts consider the following aspects: (A)\n  - Recovery Point Objective (RPO).\n  - Recovery Time Objective (RTO).\n  - Required resources for recovery (considering capacity and performance incl. personnel and hardware).\n  - Avoidance of overload scenarios during recovery.\n  - Appropriate spatial redundancy (e.g., separate room, separate fire  section, separate datacentre, separate site).",
    "veryHigh": "+ (Additional) Backups are performed via offline procedures, immutable backups or by using isolated IAM technology. (I, A)\n+ Restore procedures are technically tested in a methodical way at regular intervals. (I, A)\n+ Geographical redundancy is considered in data backup and recovery concepts. (A)",
    "controlIds": [
      "CC-GOV-001",
      "CC-BCM-001"
    ]
  },
  {
    "id": "5.3.1",
    "scope": "Information Security",
    "question": "To what extent is information security considered in new or further developed IT systems?",
    "objective": "Information security is an integral part of the entire lifecycle of IT systems. This particularly includes consideration of information security requirements in the development or acquisition of IT systems.",
    "must": "+ The information security requirements associated with the design and development of IT systems are determined and considered.\n+ The information security requirements associated with the acquisition or extension of IT systems and IT components are determined and considered.\n+ Information security requirements associated with changes to developed IT systems are considered.\n+ System approval tests are carried out under consideration of the information security requirements.",
    "should": "+ Requirement specifications are prepared. The following aspects are considered:\n  - The information security requirements. \n  - Vendor recommendations and best practices for secure configuration and implementation\n  - Best practices and security guidelines\n  - Fail safe (designed to return to a safe condition in the event of a failure or malfunction)\n+ Requirement specifications are reviewed against the information security requirements.\n+ The IT system is reviewed for compliance with specifications prior to productive use.\n+ The use of productive data for testing purposes is avoided as far as possible (if applicable, anonymization or pseudonymization):\n  - Where productive data are used for testing purposes, it shall be ensured that the test system is provided with protective measures comparable to those on the operational system,\n  - Requirements for the lifecycle of test data (e.g. deletion, maximum lifetime on the IT system),\n  - Case-related specifications for the generation of test data are defined.",
    "high": "",
    "veryHigh": "+ The security of purpose built software or significantly customized software is tested (e.g. penetration testing) (C,I,A)\n   - during commissioning\n   - in case of significant changes\n   - or at regular intervals",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "5.3.2",
    "scope": "Information Security",
    "question": "To what extent are requirements for network services defined?",
    "objective": "Network services have different requirements for information security, quality of data transfer or management. It is important to know these criteria and the scope of use of the different network services.",
    "must": "+ Requirements regarding the information security of network services are determined and fulfilled.",
    "should": "+ A procedure for securing and using network services is defined and implemented.\n+ The requirements are agreed in the form of SLAs.\n+ Adequate redundancy solutions are implemented.",
    "high": "+ Procedures for monitoring the quality of network traffic (e.g. traffic flow analyses, availability measurements) are defined and carried out. (A)",
    "veryHigh": "None",
    "controlIds": [
      "CC-NET-001"
    ]
  },
  {
    "id": "5.3.3",
    "scope": "Information Security",
    "question": "To what extent is the return and secure removal of information assets from external IT services regulated?",
    "objective": "In order to ensure control over the information assets as the information owner, it is necessary that the information assets can be safely removed or are returned, if required, when terminating the IT service.",
    "must": "+ A procedure for the return and secure removal of information assets from each external IT service is defined and implemented.",
    "should": "+ A description of the termination process is given, adapted to any changes, and contractually regulated.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-ASM-001"
    ]
  },
  {
    "id": "5.3.4",
    "scope": "Information Security",
    "question": "To what extent is information protected in shared external IT services?",
    "objective": "Clear segregation between individual clients must be ensured such as to always protect own information in external IT services and to prevent it from being accessed by other organizations (clients).",
    "must": "+ Effective segregation (e.g. segregation of clients) prevents access to own information by unauthorized users of other organizations.",
    "should": "+ The provider’s segregation concept is documented and adapted to any changes. The following aspects are considered:\n  - Separation of data, functions, customer-specific software, operating system, storage system and network,\n  - Risk assessment for the operation of external software within the shared environment.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-IAM-003",
      "CC-NET-001"
    ]
  },
  {
    "id": "6.1.1",
    "scope": "Information Security",
    "question": "To what extent is information security ensured among contractors and cooperation partners?",
    "objective": "An appropriate level of information security is also maintained while collaborating with cooperation partners and contractors.",
    "must": "+ Contractors and cooperation partners are subjected to a risk assessment with regard to information security.\n+ An appropriate level of information security is ensured by contractual agreements with contractors and cooperation partners.\n+ Where applicable, contractual agreements with clients are passed on to contractors and cooperation partners.\n+ Compliance with contractual agreements is verified.",
    "should": "+ Contractors and cooperation partners are contractually obliged to pass on any requirements regarding an appropriate level of information security to their subcontractors.\n+ Service reports and documents by contractors and cooperation partners are reviewed.",
    "high": "+ Proof is provided that the information security level of the supplier is adequate for the protection needs of the information (e.g. certificate, attestation, internal audit). (C, I, A)",
    "veryHigh": "None",
    "controlIds": [
      "CC-RSK-001",
      "CC-TPR-001"
    ]
  },
  {
    "id": "6.1.2",
    "scope": "Information Security",
    "question": "To what extent is non-disclosure regarding the exchange of information contractually agreed?",
    "objective": "Non-disclosure agreements provide legal protection of an organization’s information particularly where information is exchanged beyond the boundaries of the organization.",
    "must": "+ The non-disclosure requirements are determined and fulfilled.\n+ Requirements and procedures for applying non-disclosure agreements are known to all persons passing on information in need of protection.\n+ Valid non-disclosure agreements are concluded prior to  forwarding sensitive information.\n+ The requirements and procedures for the use of non-disclosure agreements and the handling of information requiring protection are reviewed at regular intervals.",
    "should": "+ Non-disclosure agreement templates are available and checked for legal applicability.\n+ Non-disclosure agreements include the following information:\n  - the persons/organizations involved,\n  - the type of information covered by the agreement,\n  - the subject of the agreement,\n  - the validity period of the agreement,\n  - the responsibilities of the obliged party.\n+ Non-disclosure agreements include provisions for the handling of sensitive information beyond the contractual relationship.\n+ Options of demonstrating compliance with specifications (e.g. review by an independent third party or audit rights) are defined.\n+ A process for monitoring the validity period of temporary non-disclosure agreements and initiating their extension in due time is defined and implemented.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-OPS-004"
    ]
  },
  {
    "id": "7.1.1",
    "scope": "Information Security",
    "question": "To what extent is compliance with regulatory and contractual provisions ensured?",
    "objective": "Non-compliance with legal, regulatory, or contractual provisions can create risks to the information security of customers and the own organization. Therefore, it is essential to ensure that these provisions are known and observed.",
    "must": "+ Legal, regulatory, and contractual provisions of relevance to information security (see examples) are determined at regular intervals.\n+ Policies regarding compliance with the provisions are defined, implemented, and communicated to the responsible persons.",
    "should": "+ The integrity of records in accordance with the legal, regulatory, or contractual provisions and business requirements is considered.",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001"
    ]
  },
  {
    "id": "7.1.2",
    "scope": "Information Security",
    "question": "To what extent is the protection of personally identifiable data considered when implementing information security?",
    "objective": "Privacy and protection of personally identifiable data are considered in the implementation of information security as required by relevant national legislation and regulations, where applicable.",
    "must": "+ Legal and contractual information security requirements regarding the procedures and processes in the processing of personally identifiable data are determined.\n+ Regulations regarding the compliance with legal and contractual requirements for the protection of personally identifiable data are defined and known to the entrusted persons.\n+ Processes and procedures for the protection of personally identifiable data are considered in the information security management system.",
    "should": "None",
    "high": "None",
    "veryHigh": "None",
    "controlIds": [
      "CC-PRI-001"
    ]
  },
  {
    "id": "8.1.1",
    "scope": "Prototype Protection",
    "question": "To what extent is a security concept available describing minimum requirements regarding the physical and environmental security for prototype protection?",
    "objective": "The necessary measures for prototype protection must be applied to and implemented on properties and facilities of suppliers, development partners and service providers. A security concept must be established by the respective operator. Implementation and observation of the physical and environmental security measures defined in the security concept must be ensured by the responsible operator.",
    "must": "+ A security concept under consideration of the following aspects is established: \n - stability of outer skin,\n - view and sight protection,\n - protection against unauthorized entry and access control,\n - intrusion monitoring,\n - documented visitor management,\n - client segregation.",
    "should": "+ Perimeter security.",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003",
      "CC-NET-001",
      "CC-TPR-001",
      "CC-OPS-004"
    ]
  },
  {
    "id": "8.1.2",
    "scope": "Prototype Protection",
    "question": "To what extent is perimeter security existent preventing unauthorized access to protected property objects?",
    "objective": "Unauthorized access to properties where vehicles, components or parts classified as requiring protection are manufactured, processed, or stored shall be prevented.",
    "must": "+ Unauthorized access to properties is not possible.",
    "should": "+ Suitable barriers are in place such as:\n  - artificial barriers (fence systems, walls),\n  - technical barriers (detection),\n  - natural barriers (growth, vegetation).",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003"
    ]
  },
  {
    "id": "8.1.3",
    "scope": "Prototype Protection",
    "question": "To what extent is the outer skin of the protected buildings constructed such as to prevent removal or opening of outer-skin components using standard tools?",
    "objective": "Unauthorized access to buildings/security areas where vehicles, components or parts classified as requiring protection are manufactured, processed or stored shall be prevented.",
    "must": "+ Unauthorized access to buildings/security areas is not possible.",
    "should": "+ Solid construction (masonry, concrete, reinforced concrete, or prestressed concrete).\n+ Windows and doors in the outer skin are to be built in compliance with RC2 or better.",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003"
    ]
  },
  {
    "id": "8.1.4",
    "scope": "Prototype Protection",
    "question": "To what extent is view and sight protection ensured in defined security areas?",
    "objective": "It must be ensured that unauthorized viewing of vehicles, components or parts classified as requiring protection is prevented.",
    "must": "+ Unauthorized viewing of new developments needing high or very high protection is not possible.",
    "should": "+ Sight protection through relevant glass surfaces is ensured.\n+ View into defined security areas through open doors/gates/windows is prevented.",
    "high": "+ The spatial situation is also suitable for protecting vehicles classified as requiring protection against unauthorized view.",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "8.1.5",
    "scope": "Prototype Protection",
    "question": "To what extent is the protection against unauthorized entry regulated in the form of access control?",
    "objective": "It must be ensured that all points of access to security areas where vehicles, components or parts classified as requiring protection are manufactured, processed, or stored are protected against unauthorized entry by adequate measures.",
    "must": "+ At least one of the following three requirements must be implemented:\n  - mechanical locks with documented key assignment,\n  - electronic access systems with documented authorization assignment,\n  - personal access control including documentation.",
    "should": "None",
    "high": "+ The spatial situation is also suitable for protecting vehicles classified as requiring protection against unauthorized access.",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003"
    ]
  },
  {
    "id": "8.1.6",
    "scope": "Prototype Protection",
    "question": "To what extent are the premises to be secured monitored for intrusion?",
    "objective": "It must be ensured that premises where vehicles, components or parts classified as requiring protection are manufactured, processed, or stored are monitored for intrusion. Timely alarm processing is ensured.",
    "must": "+ Intrusion monitoring of the premises to be secured is ensured:\n  - An intrusion detection system exists which complies with DIN EN 50131 or conforms to VDS or similar and functions with alarm tracking to a certified security service or control unit (e.g., according to DIN 77200, VdS 3138),\n  - or 24/7 guarding by a certified security service.\n+ Alarm plans are available.\n+ Timely alarm processing is ensured.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-OPS-004"
    ]
  },
  {
    "id": "8.1.7",
    "scope": "Prototype Protection",
    "question": "To what extent is a documented visitor management in place?",
    "objective": "Protection against unauthorized access to security areas where vehicles, components or parts classified as requiring protection are manufactured, processed, or stored, including traceable documentation.",
    "must": "+ Registration obligation for all visitors.\n+ Documented non-disclosure obligation prior to access.\n+ Publication of security and visitor regulations.\n+ Country-specific legal provisions regarding data protection are to be observed.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003",
      "CC-PRI-001"
    ]
  },
  {
    "id": "8.1.8",
    "scope": "Prototype Protection",
    "question": "To what extent is on-site client segregation existent?",
    "objective": "In order to ensure protection of the client-specific know-how at all times, a clear segregation of clients must be ensured. This particularly involves protection against unauthorized viewing and access to areas where vehicles, components or parts classified as requiring protection are processed or stored.",
    "must": "+ Spatial separation by staff-related or technical measures is in effect according to the following aspects:\n  - customers, and/or\n  - projects,\n  - where segregation is not in effect, explicit approval by the customer is required.",
    "should": "None",
    "high": "+ The spatial situation is also suitable for implementing client segregation for vehicles classified as requiring protection.",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003",
      "CC-NET-001"
    ]
  },
  {
    "id": "8.2.1",
    "scope": "Prototype Protection",
    "question": "To what extent are non-disclosure agreements/obligations existent according to the valid contractual law?",
    "objective": "When transmitting information classified as requiring protection, it must be ensured that external organizations are obliged to meet the information security requirements and that the related necessary measures are implemented. The necessary legal basis for this obligation is provided by non-disclosure agreements. Hence, it must be ensured that information classified as requiring protection is transmitted only if such a non-disclosure agreement has been entered and is legally effective.",
    "must": "+ A non-disclosure agreement: \n  - between contractor and customer (company level),\n  - with all employees and project members (personal obligation).\n+ Country-specific legal provisions regarding data protection are to be observed.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001",
      "CC-PRI-001"
    ]
  },
  {
    "id": "8.2.2",
    "scope": "Prototype Protection",
    "question": "To what extent are requirements for commissioning subcontractors known and fulfilled?",
    "objective": "When involving subcontractors, the minimum requirements for prototype protection must be met.",
    "must": "+ Approval by the original customer.\n+ contractually valid non-disclosure agreement exists:\n  - between contractor and subcontractor (company level),\n  - with all employees and project members of the subcontractor (personal obligation).\n+ Ensuring compliance with the security requirements of the actual customer (proof is obtained).\n+ Proof of the subcontractor’s compliance with minimum requirements for prototype protection (e.g., certificate, attestation) is provided.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-TPR-001",
      "CC-OT-009"
    ]
  },
  {
    "id": "8.2.3",
    "scope": "Prototype Protection",
    "question": "To what extent do employees and project members evidently participate in training and awareness measures regarding the handling of prototypes?",
    "objective": "In trainings/awareness seminars on the subject of prototype protection, employees must obtain the necessary knowledge and skills for a security-conscious handling of vehicles, components and parts classified as requiring protection.",
    "must": "+ Ensuring execution of trainings / awareness programs by the management.\n+ Training of employees and project members when joining the project regarding the handling of prototypes.\n+ Regular (at least annual) training of employees regarding the handling of prototypes.\n+ Ensuring knowledge among employees and project members regarding the respective protection needs and the resulting measures within the company.\n+ Mandatory participation of each employee and project member in the trainings and awareness measures.\n+ The completed measures are to be documented. \n+ The training concept for prototype protection is an integral part of the general training concept (see also control question 2.1.3 Information Security).",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-HRS-002",
      "CC-OT-009"
    ]
  },
  {
    "id": "8.2.4",
    "scope": "Prototype Protection",
    "question": "To what extent are security classifications of the project and the resulting security measures known?",
    "objective": "It must be ensured that the security classification and requirements in relation to the project progress are known to and observed by each project member.",
    "must": "+ Ensuring that the security classification and requirements in relation to the project progress are made known to each project member.\n+ Consideration of step-by-step plans, measures for secrecy and camouflage, development policies.\n+ The requirements are considered as a requirement regarding the information security of the project (see Controls 1.2.3 and 7.1.1 Information Security).",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "8.2.5",
    "scope": "Prototype Protection",
    "question": "To what extent is a process defined for granting access to security areas?",
    "objective": "A process is defined for the protection against unauthorized access to security areas where vehicles, components or parts classified as requiring protection are manufactured, processed, or stored.",
    "must": "+ Responsibilities for access authorization are clearly specified and documented.\n+ A process for new assignments, changes and revocations of access rights is in place.\n+ Code of conduct in case of the loss/theft of access control means.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003"
    ]
  },
  {
    "id": "8.2.6",
    "scope": "Prototype Protection",
    "question": "To what extent are regulations for image recording and handling of created image material existent?",
    "objective": "Regulations for recording images of vehicles, components or parts classified as requiring protection must be defined in order to prevent unauthorized creation or transmission of such image material.",
    "must": "+ Approval procedures for image recording.\n+ Specification for classification/categorization of image material.\n+ Secure storage of image material.\n+ Secure deletion/disposal of image material no longer required.\n+ Secured transmission/shipping of image material to authorized recipients only.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "8.2.7",
    "scope": "Prototype Protection",
    "question": "To what extent is a process for carrying along and using mobile video and photography devices in(to) defined security areas established?",
    "objective": "A process is defined for carrying along and using mobile video and photography devices in(to) security areas where vehicles, components or parts classified as requiring protection are manufactured, processed, or stored. Unauthorized creation or transmission of image material must be prevented.",
    "must": "+ Specification for carrying along (e.g., sealed/unsealed, etc.).\n+ Specification for use (e.g., phone calls, photography, etc.).",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "8.3.1",
    "scope": "Prototype Protection",
    "question": "To what extent are transports of vehicles, components or parts classified as requiring protection arranged according to the customer requirements?",
    "objective": "While being transported, vehicles, components and parts classified as requiring protection must be protected against unauthorized viewing, unauthorized image recording and access.",
    "must": "+ A process for obtaining customer-specific requirements for the transport of vehicles, components and parts classified as requiring protection is described and implemented. \n+ The security requirements defined by the customer are known and observed.\n+ The logistics/transport companies explicitly approved by the customer are commissioned.\n+ A process for reporting any security-relevant events to the customer is described and implemented.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003"
    ]
  },
  {
    "id": "8.3.2",
    "scope": "Prototype Protection",
    "question": "To what extent is it ensured that vehicles, components, and parts classified as requiring protection are parked/stored in accordance with customer requirements?",
    "objective": "While being parked/stored, vehicles, components and parts classified as requiring protection must be protected against unauthorized viewing, unauthorized photography, and access.",
    "must": "+ The customer-specific requirements for parking/storage are verifiably known and observed.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003"
    ]
  },
  {
    "id": "8.4.1",
    "scope": "Prototype Protection",
    "question": "To what extent are the predefined camouflage regulations implemented by the project members?",
    "objective": "It must be ensured, that the camouflage regulations are known to each project member and observed in order to guarantee adequate view protection of trial vehicles.",
    "must": "+ The requirements for using the respective camouflage are known to the project members.\n+ Any changes to the camouflage are made upon documented agreement with the customer.\n+ A process for the immediate reporting of any damages to the camouflage is described and implemented.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "8.4.2",
    "scope": "Prototype Protection",
    "question": "To what extent are measures for protecting approved test and trial grounds observed/implemented?",
    "objective": "In order to maintain an undisturbed and secured trial operation on test and trial grounds, the respective protective measures defined by the customer must be observed.",
    "must": "+ A process for obtaining customer-specific requirements for the use of trial vehicles classified as requiring protection on test and trial grounds is described and implemented. \n+ The following aspects must be known to users of test and trial grounds: \n  - a current list of customer-approved test and trial grounds\n  - code of conduct for ensuring undisturbed trial operation \n  - customer-defined protective measures These are implemented.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "8.4.3",
    "scope": "Prototype Protection",
    "question": "To what extent are protective measures for approved test and trial drives in public observed/implemented?",
    "objective": "It must be ensured that the respective customer requirements for the operation of test vehicles classified as requiring protection on public roads are known and observed.",
    "must": "+ A process for obtaining customer-specific requirements for the operation of test vehicles classified as requiring protection on public roads is described and implemented.\n+ Protective measures defined by the customer are known and observed.\n+ The code of conduct in case of special incidents (e.g., breakdown, accident, theft...) is known and observed.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-INC-001"
    ]
  },
  {
    "id": "8.5.1",
    "scope": "Prototype Protection",
    "question": "To what extent are security requirements for presentations and events involving vehicles, components or parts classified as requiring protection known?",
    "objective": "It must be ensured that the respective customer-specific security requirements for presentations and events involving vehicles, components or parts classified as requiring protection are known.",
    "must": "+ A process for obtaining customer-specific requirements for presentations and events involving vehicles, components or parts classified as requiring protection is described and implemented.\n+ Established and customer-approved security concepts (organizationally, technically,\nstaff-related).\n+ Code of conduct in case of special incidents.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001",
      "CC-INC-001"
    ]
  },
  {
    "id": "8.5.2",
    "scope": "Prototype Protection",
    "question": "To what extent are the protective measures for film and photo shootings involving vehicles, components or parts classified as requiring protection known?",
    "objective": "It must be ensured that the respective customer-specific security requirements for film and photo shootings involving vehicles, components or parts classified as requiring protection are known.",
    "must": "+ A process for obtaining customer-specific requirements for film and photo shootings involving vehicles, components or parts classified as requiring protection is described and implemented.\n+ Proof of approval for the presumably used premises.\n+ Established and customer-approved security concepts (organizationally, technically,\nstaff-related).\n+ Code of conduct in case of special incidents.",
    "should": "None",
    "high": "None",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001",
      "CC-INC-001"
    ]
  },
  {
    "id": "9.1.1",
    "scope": "Data Protection",
    "question": "To what extent do data protection policies exist?",
    "objective": "The organization needs at least one policy on privacy. This reflects the importance and significance of data protection and is adapted to the organization. Other policies may be appropriate depending on the size and structure of your organization.",
    "must": "+ A policy is created, regularly updated, and approved by the organization's management.",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001",
      "CC-PRI-001"
    ]
  },
  {
    "id": "9.2.2",
    "scope": "Data Protection",
    "question": "To what extent are the responsibilities for data protection organized?",
    "objective": "Successful data protection requires clear responsibilities in the organization.",
    "must": "+ A data protection officer is appointed, if required by Art. 37 GDPR\n - Determination of whether the appointment of a data protection officer is voluntary or mandatory\n - otherwise determination of a data protection function or comparable\n+ Publication of contact details (e.g. on the Internet)\n+ Integration into the organization's structure\n+ Exercise of the control obligations as defined in Art. 39 (1) (b) GDPR and corresponding documentation\n+ Documentation of the data protection status and report to organization's top management\n+ Equipped with sufficient capacities and resources   \n - Determination of whether the data protection function is full-time or part-time\n - adequate professional qualification\n - regular professional training\n - access to specialist literature\n - support of the data protection officer by data protection coordinators in the companies organizational units, depending on the company size (e.g. marketing, sales, personnel, logistics, development, etc.)",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001",
      "CC-IAM-003",
      "CC-HRS-002",
      "CC-PRI-001"
    ]
  },
  {
    "id": "9.3.1",
    "scope": "Data Protection",
    "question": "To what extent are processing activities identified and recorded?",
    "objective": "The company fulfils its duty of accountability and transparency and thus creates an overview of the respective data processing.",
    "must": "+ If required by law, a register of processing activities as defined in Article 30 (1) and/or (2) GDPR (in the latter case only information relating to the order, expressly not other information/details on internal processing) exists and is up to date.\n  - Technical and organizational measures required for processing as required by the information security questionnaire are adequatly implemented for the processing activities\n  - There is a process description / sequence description with defined responsibilities.",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "9.4.1",
    "scope": "Data Protection",
    "question": "To what extent is adequate handling of high-risk processing activities ensured (data protection impact assessment)?",
    "objective": "The handling of high-risk processing is secured in cooperation with the service provider with appropriate measures to identify and, if necessary, reduce risks to the rights and freedoms of the data subjects.",
    "must": "+ Processing activities that require a data protection impact assessment are known.\n+ Data protection impact assessments are carried out.\n  - Responsibilities/tasks and support possibilities in the context of data protection impact assessments are defined and known.",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-RSK-001",
      "CC-TPR-001",
      "CC-PRI-001"
    ]
  },
  {
    "id": "9.5.1",
    "scope": "Data Protection",
    "question": "To what extent is the transfer of data managed?",
    "objective": "The company knows and secures data transmissions.",
    "must": "+ Appropriate processes and workflows for the transmission of data are implemented (e.g. valid contracts within the meaning of Art. 28 GDPR, suitable transfer instruments like standard contractual clauses, transfer impact assessments, adequacy decisions)\n  - Ensuring the consent or the right of objection of the person responsible for subcontracting",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "9.5.2",
    "scope": "Data Protection",
    "question": "To what extent are contractual obligations passed through to and enforced at subcontractors and cooperation partners?",
    "objective": "The company is aware of and secures data transfers to subcontractors.",
    "must": "+ Applicable contractual obligations to clients are passed on to subcontractors and cooperation partners (sub processors).\n+ Compliance with contractual agreements is reviewed.\n  - Contact details of the contact persons of the subcontractor are available and up to date.",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-TPR-001"
    ]
  },
  {
    "id": "9.5.3",
    "scope": "Data Protection",
    "question": "To what extent are data transfers to third countries managed?",
    "objective": "The company is aware of and secures data transfers to third countries.",
    "must": "+ Transfers to third countries are known and systematically recorded.\n  - e.g. through corresponding documentation in the processing directory\n+ Sufficient guarantees (Chapter V GDPR, consideration of decisions of the ECJ on international data transfer, Transfer Impact Assessment in case of relevance, especially in the role of data exporter) are available for data transfers.\n+ In the case of data transfers to third countries, it is determined whether the consent of the person responsible is to be obtained for each transfer to third countries.",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "9.6.1",
    "scope": "Data Protection",
    "question": "To what extent are data subject requests processed?",
    "objective": "The objective is to ensure the timely processing and fulfilment of data subject requests in order to secures the rights of data subjects guaranteed by law.",
    "must": "+ Requests from data subjects are processed in a timely manner.\n  - Procedures are in place to assist the controller in responding to data subject requests.\n  - Employees are trained to the effect that they must immediately contact the respective person responsible in the event of an incoming request from a data subject and coordinate the further procedure with this person.",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001"
    ]
  },
  {
    "id": "9.6.2",
    "scope": "Data Protection",
    "question": "To what extent are data protection incidents processed?",
    "objective": "The objective of processing data protection incidents is to ensure that possible damage to the data subjects is limited and that a recurrence is prevented. In addition, the legally required documentation and, if necessary, timely reporting to the supervisory authority must be ensured.",
    "must": "+ Data protection incidents (e.g. unauthorized access to personal data) are processed in a timely manner.\n+ The requirements from 1.6 of the information security questionnaire also take into account data protection incidents or, alternatively, there is an emergency plan for dealing with data protection incidents.\n+ In addition, procedures are established and documented to ensure the following aspects:\n  - immediate notification to the respective responsible person, as far as his order is affected\n  - Documentation of the incident handling activities\n  - Training of employees on the defined measures/processes\n  - Support of the respective controller in the processing of data protection incidents",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-IAM-003",
      "CC-INC-001",
      "CC-HRS-002",
      "CC-PRI-001"
    ]
  },
  {
    "id": "9.7.1",
    "scope": "Data Protection",
    "question": "To what extent are employees obliged to maintain confidentiality?",
    "objective": "Organizations are subject to laws, regulations, and internal policies. For employment (hiring/implementation/termination), it is important that employees commit to compliance with the guidelines.",
    "must": "+ Employees whose tasks include the processing of personal data are obliged to maintain confidentiality (even beyond the duration of the employment relationship) and to comply with applicable data protection laws.  \n  - The obligation is documented",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001",
      "CC-PRI-001"
    ]
  },
  {
    "id": "9.7.2",
    "scope": "Data Protection",
    "question": "To what extent are employees trained in data protection?",
    "objective": "If the requirements and risks of data protection are not known to employees, there is a risk that employees will behave incorrectly and thus damage the organization. It is therefore important that data protection is internalized and lived as a natural part of their work.",
    "must": "+ Employees are trained and sensitized.\n  - Scope, frequency, and content of the training is determined according to the protection needs of the data\n  - Employees in critical areas (e.g. IT administrators) are instructed and trained specifically for their work (e.g. specific training courses or instructions, short videos, etc.).",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-GOV-001",
      "CC-RSK-001",
      "CC-HRS-002",
      "CC-PRI-001"
    ]
  },
  {
    "id": "9.8.1",
    "scope": "Data Protection",
    "question": "To what extent are instructions of processing relationships handled?",
    "objective": "The orderly and defined handling of instructions with regard to the processing of the controller is intended to ensure that the tasks of the processor are fulfilled, and that the processor fulfils the planned and contractually agreed obligations (in particular also to determine a possible exceeding of the contractually agreed framework).",
    "must": "+ The instructions by the controller regarding the processing of personal data are handled.\n+ Procedures and measures are in place to ensure that:\n - Received instructions are documented\n - Instructions can be implemented (e.g. procedures for correcting, deleting, ...)\n - Data is separated by client and specific order or project",
    "should": "",
    "high": "",
    "veryHigh": "",
    "controlIds": [
      "CC-PRI-001"
    ]
  }
];

export const vdaIsaSource="https://www.vda.de/en/topics/digitization/data/information-security";
