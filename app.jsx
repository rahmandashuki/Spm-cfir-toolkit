const { useMemo, useState } = React;

const respondentCodes = {
  R01: "KKM TB Sector officer",
  R02: "JKN officer",
  R03: "PKD TB coordinator",
  R04: "Clinic staff",
  R05: "MAPTB/NGO representative"
};

const cfirTips = {
  "Process: Engaging": "How the programme involves the right people and partners.",
  "Process: Executing": "How planned implementation activities are actually carried out.",
  "Process: Planning": "How implementation steps, timelines, and responsibilities are prepared.",
  "Process: Reflecting and Evaluating": "How teams review data, learn, and improve implementation.",
  "Inner Setting: Networks and Communication": "How information flows within and between teams.",
  "Inner Setting: Compatibility": "How well the programme fits existing work routines.",
  "Inner Setting: Available Resources": "Whether staff, time, tools, and funds are sufficient.",
  "Inner Setting: Learning Climate": "Whether staff can learn, ask questions, and improve.",
  "Individuals: Knowledge and Beliefs": "What staff know and believe about the programme.",
  "Individuals: Self-efficacy": "How confident staff feel performing implementation tasks.",
  "Outer Setting: Patient Needs and Resources": "How patient needs, access, and context affect implementation.",
  "Outer Setting: Policies and Laws": "External rules, policies, and requirements shaping delivery.",
  "Outer Setting: Policy and Incentives": "External policy or funding incentives shaping implementation.",
  "Outer Setting: Policies and Incentives": "External policy or funding incentives shaping implementation.",
  "Outer Setting: Cosmopolitanism": "How external partners and networks support implementation.",
  "Innovation: Complexity": "How difficult the intervention is to understand or deliver.",
  "Innovation: Design Quality": "How clear and usable the programme tools, SOPs, and materials are.",
  "Innovation: Adaptability": "How the programme can be adapted without losing its core intent.",
  "Implementation outcome: Fidelity": "Whether delivery follows the intended process.",
  "Implementation outcome: Coverage/Penetration": "How much of the intended population or service setting is reached.",
  "Implementation outcome: Timeliness": "Whether implementation happens within expected timelines.",
  "Adaptive governance": "How leaders adjust policy, roles, and resources using implementation evidence."
};

const groups = ["KKM", "JKN", "PKD", "Clinic/Hospital", "NGO/MAPTB", "Other"];
const scoreOptions = [0, 1, 2, 3];

const modules = [
  {
    id: "governance",
    title: "Programme & Stakeholder Governance Mapping",
    shortTitle: "Governance Mapping",
    purpose: "To identify programme purpose, stakeholder roles, governance level, responsible actors, and coordination pathways.",
    constructs: ["Process: Engaging", "Process: Executing", "Inner Setting: Networks and Communication", "Individuals: Knowledge and Beliefs", "Outer Setting: Patient Needs and Resources"],
    questions: [
      "Could you tell me about your role and how it relates to TB social protection scheme measure such as TAS, EGT, Bantuan Sihat Selangor, Zakat Selangor, JKM, or others?",
      "How long have you been involved with these measures, and in what settings?",
      "In your own words, what are TB social protection scheme measures meant to achieve for TB patients in your setting?",
      "Who typically qualifies?",
      "What kind of support is provided?",
      "At what point in the TB care pathway is the support given?",
      "Who does what at each step?",
      "Are there any structural organizations, key persons, focal persons, or external partners involved in this implementation?"
    ],
    probe: ["Ask for concrete examples.", "Clarify who decides, who approves, who communicates, and who follows up.", "Request non-identifiable programme evidence only."],
    fields: [
      ["respondent", "Respondent code", "select", Object.keys(respondentCodes)],
      ["stakeholderGroup", "Stakeholder group", "select", groups],
      ["role", "Role description", "text"],
      ["governanceLevel", "Governance level", "text"],
      ["responsibility", "Responsibility", "text"],
      ["communication", "Communication pathway", "text"],
      ["notes", "Notes/evidence", "textarea"],
      ["score", "Role clarity score", "score"]
    ],
    outputColumns: ["Stakeholder group", "Role", "Governance level", "Responsibility", "Communication pathway", "Role clarity score", "Interpretation", "Recommended action"],
    sampleRows: [
      { respondent: "R01", stakeholderGroup: "KKM", role: "National TB sector coordination", governanceLevel: "National", responsibility: "Policy alignment and SPM guidance", communication: "KKM to JKN technical channel", notes: "Role described clearly with named focal contact.", score: 3 },
      { respondent: "R03", stakeholderGroup: "PKD", role: "District TB coordinator", governanceLevel: "District", responsibility: "Coordinate applications and follow-up", communication: "PKD clinic WhatsApp group and formal reporting", notes: "Responsibility clear but escalation pathway varies.", score: 2 }
    ],
    interpret: score => rangeInterpret(score, [[0.9, "unclear governance"], [1.9, "weak governance clarity"], [2.4, "moderate governance clarity"], [3, "strong governance clarity"]]),
    recommend: score => score >= 2.5 ? "Maintain governance pathway and document as standard practice." : score >= 2 ? "Clarify escalation and communication responsibilities." : score >= 1 ? "Define focal persons and written role boundaries." : "Urgently map actors, mandates, and accountability route.",
    outputRow: (row, interpret, recommend) => [row.stakeholderGroup, row.role, row.governanceLevel, row.responsibility, row.communication, row.score, interpret(row.score), recommend(row.score)]
  },
  {
    id: "workflow",
    title: "Implementation Workflow Intelligence",
    shortTitle: "Workflow Intelligence",
    purpose: "To map the actual implementation workflow from patient identification to first assistance/payment and identify workflow bottlenecks.",
    constructs: ["Process: Planning", "Process: Executing", "Innovation: Complexity", "Inner Setting: Compatibility", "Inner Setting: Networks and Communication"],
    questions: [
      "Can you outline the current Social Protection Measure workflow in your setting?",
      "What is the process from patient identification to first payment?",
      "What are the steps involved?",
      "Who is responsible at each step?",
      "What documents and approvals are required?",
      "What are the target timelines?",
      "Which patient is eligible and what forms, registers, or online systems are used?",
      "How is it approved and how long does it take to first payment?",
      "How well does this fit routine clinic, PKD, or JKN work?",
      "Where does the workflow clash?",
      "Which step is most affected: application, approval, or payment?",
      "Which handoff causes the longest waiting time?",
      "Which approval takes the longest and how many signatures are required?"
    ],
    probe: ["Map one real but de-identified route from identification to payment.", "Ask where time is lost.", "Separate application, approval, and payment issues."],
    fields: [
      ["workflowStep", "Workflow step", "text"],
      ["actor", "Responsible actor", "text"],
      ["document", "Required document/system", "text"],
      ["expected", "Expected timeline", "text"],
      ["actual", "Actual timeline", "text"],
      ["delayPoint", "Delay point", "text"],
      ["handoff", "Handoff issue", "text"],
      ["notes", "Notes/evidence", "textarea"],
      ["score", "Bottleneck score", "score"]
    ],
    outputColumns: ["Workflow step", "Actor", "Document/system", "Expected timeline", "Actual timeline", "Bottleneck score", "Bottleneck interpretation", "Recommended improvement"],
    sampleRows: [
      { workflowStep: "Eligibility screening", actor: "Clinic staff", document: "TB register and clinic form", expected: "Same visit", actual: "1-2 days", delayPoint: "Document check", handoff: "Clinic to PKD", notes: "Mostly routine but depends on staff awareness.", score: 1 },
      { workflowStep: "Payment approval", actor: "JKN/partner focal person", document: "Approval list and payment file", expected: "7 days", actual: "21 days", delayPoint: "Approval batch", handoff: "PKD to JKN", notes: "Batching causes wait before first assistance.", score: 3 }
    ],
    interpret: score => ["smooth process", "minor process issue", "moderate workflow delay", "critical bottleneck requiring urgent action"][score],
    recommend: score => score === 3 ? "Redesign approval handoff and set escalation trigger." : score === 2 ? "Track timeline and standardize document checklist." : score === 1 ? "Monitor minor delay and reinforce routine workflow." : "Maintain current workflow.",
    outputRow: (row, interpret, recommend) => [row.workflowStep, row.actor, row.document, row.expected, row.actual, row.score, interpret(row.score), recommend(row.score)]
  },
  {
    id: "readiness",
    title: "System Readiness & Resource Assessment",
    shortTitle: "System Readiness",
    purpose: "To assess whether the implementation setting has adequate staff, time, IT system, training, knowledge, and confidence to implement SPM.",
    constructs: ["Inner Setting: Available Resources", "Inner Setting: Learning Climate", "Individuals: Knowledge and Beliefs", "Individuals: Self-efficacy"],
    questions: [
      "What staff, time, or IT resources are available or missing?",
      "Who explained the process to patients or staff?",
      "Are there any parts that people found confusing?",
      "Were there protected hours or extra staff for SPM implementation?",
      "When did that happen?",
      "Were there refreshers or on-the-job coaching regarding awareness of the scheme and work process?",
      "What changed after the training or coaching?",
      "Is there not enough staffing and time to process the application?",
      "Is there frequent turnover of the person-in-charge?",
      "Are there IT or system issues such as downtime, login problems, or data entry backlog?",
      "Which parts are confusing for staff or patients?",
      "Are staff aware of SPM among TB patients?",
      "Do staff feel confident handling the SPM implementation process?"
    ],
    probe: ["Ask separately about staff, time, IT, training, awareness, and confidence.", "Probe for practical examples of gaps.", "Check whether readiness is routine or person-dependent."],
    fields: [
      ["component", "Readiness component", "select", ["staff", "time", "IT/system", "training", "knowledge", "awareness", "confidence"]],
      ["available", "Available", "select", ["yes", "no", "partial"]],
      ["adequate", "Adequate", "select", ["yes", "no", "partial"]],
      ["gap", "Gap identified", "text"],
      ["notes", "Notes/evidence", "textarea"],
      ["score", "Readiness score", "score"]
    ],
    outputColumns: ["Readiness component", "Availability", "Adequacy", "Gap", "Readiness score", "Interpretation", "Action needed"],
    sampleRows: [
      { component: "training", available: "partial", adequate: "partial", gap: "Refreshers not routine", notes: "New staff learn informally from seniors.", score: 2 },
      { component: "IT/system", available: "partial", adequate: "no", gap: "Login and backlog issues", notes: "Manual follow-up needed when system access is delayed.", score: 1 }
    ],
    interpret: score => rangeInterpret(score, [[0.9, "not ready"], [1.9, "low readiness"], [2.4, "moderate readiness"], [3, "strong readiness"]]),
    recommend: score => score >= 2.5 ? "Maintain readiness and document support process." : score >= 2 ? "Strengthen routine coaching and resource planning." : score >= 1 ? "Develop targeted resource and training plan." : "Urgent readiness support required before scale-up.",
    outputRow: (row, interpret, recommend) => [row.component, row.available, row.adequate, row.gap, row.score, interpret(row.score), recommend(row.score)]
  },
  {
    id: "facilitators",
    title: "Facilitator Analytics Module",
    shortTitle: "Facilitator Analytics",
    purpose: "To identify implementation enablers and success mechanisms.",
    constructs: ["Inner Setting: Leadership", "Inner Setting: Available Resources", "Inner Setting: Learning Climate", "Innovation: Design Quality", "Innovation: Adaptability", "Process: Engaging", "Process: Reflecting and Evaluating", "Outer Setting: Policy and Incentives", "Outer Setting: Cosmopolitanism", "Outer Setting: Patient Needs and Resources"],
    questions: [
      "Thinking about the past 6-12 months, what helped the Social Protection Measure workflow work well in your setting?",
      "It worked because of what exact mechanism?",
      "What did supervisors or programme leads do that sped things up, such as named focal person or clear targets?",
      "Were there protected hours or extra staff for SPM implementation?",
      "Which tools, checklists, job aids, SOP addendum, or simplified forms made it smoother?",
      "Which steps became easier?",
      "Were there refreshers or on-the-job coaching regarding awareness of the scheme and work process?",
      "What changed after that?",
      "What channels such as WhatsApp groups or focal contacts at MOH, JKN, PKD, or MAPTB resolved issues quickly?",
      "What was the typical response time?",
      "What workarounds made the SPM scheme faster, such as alternative ID, help with opening bank accounts, or batching approvals?",
      "When do you use each workaround and how much time does it save?",
      "What logs or dashboards were relied on?",
      "How often were delays reviewed and by whom?",
      "Were any targets met?",
      "Did timely budget release or pre-approval windows help?",
      "When were disbursements fastest?",
      "Did navigators or NGOs help with documents, transport, or banking?",
      "How did that change timelines?",
      "What helped priority groups such as low socioeconomic TB patients and B40 move through the steps without stalling?"
    ],
    probe: ["Ask for the mechanism behind each facilitator.", "Identify who benefits and whether the facilitator can be scaled.", "Use respondent codes only for quotations."],
    fields: [
      ["domain", "Facilitator domain", "select", ["leadership", "staffing/time", "tools/SOP", "training/mentoring", "coordination/escalation", "local adaptation", "tracking/feedback", "budget flow", "patient navigation", "equity enabler"]],
      ["stakeholderGroup", "Stakeholder group", "select", groups.slice(0, 5)],
      ["evidence", "Evidence/quote", "textarea"],
      ["construct", "CFIR construct", "text"],
      ["notes", "Notes", "textarea"],
      ["score", "Facilitator strength score", "score"]
    ],
    outputColumns: ["Facilitator domain", "KKM", "JKN", "PKD", "Clinic/Hospital", "NGO/MAPTB", "Overall average score", "Interpretation", "Policy action"],
    sampleRows: [
      { domain: "coordination/escalation", stakeholderGroup: "PKD", evidence: "Named focal contact resolves application issues quickly.", construct: "Process: Engaging", notes: "Useful when clinic staff need rapid clarification.", score: 3 },
      { domain: "patient navigation", stakeholderGroup: "NGO/MAPTB", evidence: "NGO helps with documents, transport, and bank account steps.", construct: "Outer Setting: Patient Needs and Resources", notes: "Strong for B40 and low socioeconomic patients.", score: 3 },
      { domain: "tools/SOP", stakeholderGroup: "Clinic/Hospital", evidence: "Checklist helps staff screen support eligibility.", construct: "Innovation: Design Quality", notes: "Used inconsistently across clinics.", score: 2 }
    ],
    heatmap: true,
    interpret: score => rangeInterpret(score, [[0.9, "weak or absent facilitator"], [1.9, "low to moderate facilitator"], [2.4, "moderate facilitator"], [3, "strong facilitator"]]),
    recommend: score => score >= 2.5 ? "Maintain and scale up." : score >= 2 ? "Standardize and strengthen." : score >= 1 ? "Develop targeted improvement plan." : "Urgent programme support needed.",
    outputRow: () => []
  },
  {
    id: "barriers",
    title: "Barrier & Bottleneck Diagnostic Module",
    shortTitle: "Barrier Diagnostics",
    purpose: "To identify obstacles, implementation failures, bottlenecks, and priority barriers.",
    constructs: ["Outer Setting: Patient Needs and Resources", "Outer Setting: Policies and Laws", "Inner Setting: Compatibility", "Inner Setting: Networks and Communication", "Inner Setting: Available Resources", "Individuals: Knowledge and Beliefs", "Individuals: Self-efficacy", "Process: Executing", "Process: Planning", "Process: Reflecting and Evaluating"],
    questions: [
      "What obstacles slow or stop the implementation of these measures?",
      "It did not work because of what exact mechanism?",
      "What requirements or rules cause problems, such as strict eligibility, need for ID, or bank account?",
      "Is the budget not enough to cover eligible patients?",
      "Do work hours, transport fare, or bureaucracy stop people from finishing a step?",
      "Which step is most affected: application, approval, or payment?",
      "Where does the process clash with routine work?",
      "Which handoff causes the longest waits?",
      "Is there not enough staffing and time to process applications?",
      "Is there frequent turnover of the person-in-charge?",
      "Are there IT or system issues such as downtime, login problems, or data entry backlog?",
      "Which parts are confusing for staff or patients?",
      "Are staff not aware of SPM among TB patients?",
      "Do staff feel confident handling the process?",
      "Which approval takes the longest and how many signatures are required?",
      "Do month-end or budget holds delay payments?",
      "Are roles and responsibilities clear at each step?",
      "Do you track delays anywhere such as register, log, or dashboard?",
      "If not tracked, how do you know where time is lost?",
      "Was there any recent review or audit that led to a fix?"
    ],
    probe: ["Name the exact barrier mechanism.", "Score both severity and frequency.", "Locate the bottleneck in application, approval, payment, monitoring, or governance."],
    fields: [
      ["domain", "Barrier domain", "select", ["eligibility/documentation", "transport/work hours", "bureaucracy", "workflow clash", "handoff delay", "staffing/time", "IT/system", "knowledge/awareness", "confidence", "approval delay", "budget timing", "role clarity", "tracking gap"]],
      ["stakeholderGroup", "Stakeholder group", "select", groups.slice(0, 5)],
      ["evidence", "Evidence/quote", "textarea"],
      ["construct", "CFIR construct", "text"],
      ["score", "Severity score", "score"],
      ["frequency", "Frequency", "select", ["1", "2", "3"]],
      ["location", "Bottleneck location", "select", ["application", "approval", "payment", "monitoring", "governance"]],
      ["notes", "Notes", "textarea"]
    ],
    outputColumns: ["Barrier domain", "CFIR construct", "Stakeholder group", "Severity score", "Frequency score", "Priority score", "Bottleneck location", "Interpretation", "Recommended action"],
    sampleRows: [
      { domain: "approval delay", stakeholderGroup: "PKD", evidence: "Approval batching can delay first assistance.", construct: "Process: Executing", score: 3, frequency: "2", location: "approval", notes: "Delay affects first payment timing." },
      { domain: "transport/work hours", stakeholderGroup: "Clinic/Hospital", evidence: "Some patients face transport costs and work-hour conflict.", construct: "Outer Setting: Patient Needs and Resources", score: 2, frequency: "3", location: "application", notes: "Can prevent document completion." }
    ],
    interpret: row => priorityInterpret(Number(row.score) + Number(row.frequency)),
    recommend: row => {
      const priority = Number(row.score) + Number(row.frequency);
      if (priority >= 5) return "Immediate action required.";
      if (priority >= 3) return "Targeted improvement needed.";
      return "Monitor.";
    },
    outputRow: (row, interpret, recommend) => [row.domain, row.construct, row.stakeholderGroup, row.score, row.frequency, Number(row.score) + Number(row.frequency), row.location, interpret(row), recommend(row)]
  },
  {
    id: "fidelity",
    title: "Implementation Fidelity & Monitoring Intelligence",
    shortTitle: "Fidelity Monitoring",
    purpose: "To assess whether implementation follows intended procedures and whether monitoring systems can track coverage, timeliness, SOP adherence, delays, and feedback.",
    constructs: ["Process: Planning", "Process: Reflecting and Evaluating", "Innovation: Design Quality", "Implementation outcome: Fidelity", "Implementation outcome: Coverage/Penetration", "Implementation outcome: Timeliness"],
    questions: [
      "What is the coverage of the scheme?",
      "Is implementation faithful to the SOP or intended process?",
      "What are the target timelines?",
      "What logs or dashboards track progress?",
      "Who reviews delays and how often?",
      "Where did practice differ from SOP and why?",
      "What logs or dashboards were relied on?",
      "How often were delays reviewed and by whom?",
      "Were any targets met?",
      "Do you track delays anywhere such as register, log, or dashboard?",
      "Who reviews them and how often?",
      "If not tracked, how do you know where time is lost?",
      "Was there any recent review or audit that led to a fix?"
    ],
    probe: ["Check whether monitoring is routine or ad hoc.", "Ask for non-identifiable indicators only.", "Identify gaps between SOP and practice."],
    fields: [
      ["component", "Fidelity component", "select", ["coverage", "timeliness", "completeness", "SOP adherence", "delay tracking", "feedback loop", "audit/review"]],
      ["indicator", "Indicator", "text"],
      ["source", "Data source", "text"],
      ["status", "Current status", "text"],
      ["gap", "Gap", "text"],
      ["notes", "Notes", "textarea"],
      ["score", "Monitoring/fidelity score", "score"]
    ],
    outputColumns: ["Component", "Indicator", "Data source", "Status", "Gap", "Score", "Interpretation", "Action"],
    sampleRows: [
      { component: "timeliness", indicator: "Time to first assistance", source: "Programme log", status: "Partially tracked", gap: "No standard dashboard view", notes: "Data reviewed when delays are raised.", score: 2 },
      { component: "feedback loop", indicator: "Delay review meeting", source: "Meeting notes", status: "Ad hoc", gap: "No fixed review frequency", notes: "Recent review led to checklist update.", score: 1 }
    ],
    interpret: score => rangeInterpret(score, [[0.9, "poor fidelity/monitoring"], [1.9, "weak fidelity/monitoring"], [2.4, "moderate fidelity/monitoring"], [3, "strong fidelity/monitoring"]]),
    recommend: score => score >= 2.5 ? "Maintain routine monitoring and review." : score >= 2 ? "Strengthen indicators and review cycle." : score >= 1 ? "Create minimum monitoring log and feedback loop." : "Establish monitoring process urgently.",
    outputRow: (row, interpret, recommend) => [row.component, row.indicator, row.source, row.status, row.gap, row.score, interpret(row.score), recommend(row.score)]
  },
  {
    id: "policy",
    title: "Policy Decision-Support & Adaptive Governance Module",
    shortTitle: "Policy Decision-Support",
    purpose: "To synthesize findings from Modules 1-6 into policy recommendations, adaptive governance actions, and programme improvement priorities.",
    constructs: ["Process: Planning", "Process: Reflecting and Evaluating", "Innovation: Adaptability", "Outer Setting: Policies and Incentives", "Adaptive governance"],
    questions: [
      "In your opinion, what can be improved to strengthen the implementation of these measures?",
      "Do you have any other suggestions or comments?",
      "What local adaptations exist?",
      "What changed in the last 6-12 months?",
      "What workarounds are used to make SPM faster?",
      "How much time does it save?",
      "Did timely budget release or pre-approval windows help?",
      "Was there any recent review or audit that led to a fix?",
      "Are roles and responsibilities clear at each step?",
      "If delays are not tracked, how do you know where time is lost?"
    ],
    probe: ["Use evidence from Modules 1-6.", "Score impact, feasibility, and urgency separately.", "Assign a responsible actor and timeline."],
    fields: [
      ["source", "Finding source module", "select", ["Module 1", "Module 2", "Module 3", "Module 4", "Module 5", "Module 6"]],
      ["finding", "Key implementation finding", "text"],
      ["evidence", "Evidence summary", "textarea"],
      ["implication", "Policy implication", "textarea"],
      ["action", "Recommended action", "textarea"],
      ["priority", "Priority", "select", ["low", "moderate", "high"]],
      ["actor", "Responsible actor", "text"],
      ["timeline", "Timeline", "text"],
      ["impact", "Impact", "select", ["1", "2", "3"]],
      ["feasibility", "Feasibility", "select", ["1", "2", "3"]],
      ["urgency", "Urgency", "select", ["1", "2", "3"]]
    ],
    outputColumns: ["Finding source", "Evidence", "Policy implication", "Recommended action", "Responsible actor", "Impact", "Feasibility", "Urgency", "Priority score", "Priority interpretation"],
    sampleRows: [
      { source: "Module 2", finding: "First payment delay", evidence: "Approval batching delays assistance.", implication: "Delayed support can reduce timely protection.", action: "Set approval escalation threshold and weekly review.", priority: "high", actor: "PKD and JKN focal persons", timeline: "Within 1 month", impact: "3", feasibility: "2", urgency: "3" },
      { source: "Module 4", finding: "NGO navigation support works", evidence: "NGO helps with documents and banking.", implication: "Navigation can reduce access barriers for B40 patients.", action: "Formalize NGO referral pathway and feedback loop.", priority: "moderate", actor: "JKN with MAPTB/NGO", timeline: "Within 3 months", impact: "3", feasibility: "3", urgency: "2" }
    ],
    interpret: row => {
      const total = Number(row.impact) + Number(row.feasibility) + Number(row.urgency);
      if (total >= 8) return "high priority";
      if (total >= 5) return "moderate priority";
      return "low priority";
    },
    recommend: row => row.action,
    outputRow: (row, interpret) => [row.source, row.evidence, row.implication, row.action, row.actor, row.impact, row.feasibility, row.urgency, Number(row.impact) + Number(row.feasibility) + Number(row.urgency), interpret(row)]
  }
];

function createInitialData() {
  return Object.fromEntries(modules.map(module => [module.id, module.sampleRows.map(row => ({ ...row }))]));
}

function App() {
  const [activeId, setActiveId] = useState("governance");
  const [data, setData] = useState(createInitialData);
  const activeModule = modules.find(module => module.id === activeId);
  const outputs = useMemo(() => buildOutputs(data), [data]);

  const updateRow = (moduleId, rowIndex, field, value) => {
    setData(current => ({
      ...current,
      [moduleId]: current[moduleId].map((row, index) => index === rowIndex ? { ...row, [field]: numericField(field) ? Number(value) : value } : row)
    }));
  };

  const addRow = moduleId => {
    const module = modules.find(item => item.id === moduleId);
    const row = {};
    module.fields.forEach(([key, , type, options]) => {
      row[key] = type === "score" ? 0 : type === "select" ? options[0] : "";
    });
    setData(current => ({ ...current, [moduleId]: [...current[moduleId], row] }));
  };

  const resetData = () => setData(createInitialData());

  return (
    <div className="min-h-screen lg:grid lg:grid-cols-[320px_minmax(0,1fr)]">
      <aside className="bg-[#162331] text-white p-5 lg:min-h-screen lg:sticky lg:top-0 lg:overflow-y-auto">
        <div className="flex gap-3 items-center mb-6">
          <div className="h-12 w-12 rounded-lg bg-teal grid place-items-center font-black">SC</div>
          <div>
            <h1 className="text-lg font-bold leading-tight">SPM-CFIR Toolkit<sup>&reg;</sup></h1>
            <p className="text-xs text-slate-300">A CFIR-Based Implementation Intelligence Toolkit for Social Protection Programme Evaluation</p>
          </div>
        </div>
        <div className="rounded-lg bg-white/8 border border-white/10 p-3 mb-4">
          <p className="text-xs text-slate-300">Initial application</p>
          <p className="text-sm font-semibold">Tuberculosis Social Protection Measures in Selangor, Malaysia</p>
        </div>
        <nav className="grid gap-2">
          {modules.map((module, index) => (
            <button key={module.id} onClick={() => setActiveId(module.id)} className={`text-left rounded-lg px-3 py-3 border ${activeId === module.id ? "bg-white/12 border-white/20" : "border-transparent hover:bg-white/8"}`}>
              <span className="text-xs text-teal-100">Module {index + 1}</span>
              <span className="block text-sm font-semibold">{module.shortTitle}</span>
              <span className="block text-xs text-slate-300">Average score: {moduleAverage(module, data[module.id]).toFixed(1)}</span>
            </button>
          ))}
          <button onClick={() => setActiveId("report")} className={`text-left rounded-lg px-3 py-3 border ${activeId === "report" ? "bg-white/12 border-white/20" : "border-transparent hover:bg-white/8"}`}>
            <span className="text-xs text-teal-100">Final</span>
            <span className="block text-sm font-semibold">Implementation Intelligence Report</span>
          </button>
        </nav>
      </aside>

      <main className="p-4 sm:p-6 lg:p-8">
        <header className="mb-6 flex flex-col gap-4 xl:flex-row xl:items-end xl:justify-between">
          <div>
            <p className="text-xs uppercase font-black text-teal">Programme evaluation and implementation research only</p>
            <h2 className="text-2xl sm:text-3xl font-black tracking-tight">SPM-CFIR Toolkit<sup>&reg;</sup></h2>
            <p className="text-sm text-slate-600 max-w-3xl">Use dummy data and respondent codes only. Do not enter real patient data, IC numbers, names, or facility identifiers.</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="rounded-md bg-academic px-4 py-2 text-sm font-bold text-white" onClick={() => exportModuleCsv(outputs, data)}>Export Module Data to CSV</button>
            <button className="rounded-md border border-slateLine bg-white px-4 py-2 text-sm font-bold text-academic" onClick={() => exportReportCsv(outputs)}>Export Final Report to CSV</button>
            <button className="rounded-md border border-slateLine bg-white px-4 py-2 text-sm font-bold text-slate-700" onClick={resetData}>Reset Demo Data</button>
          </div>
        </header>

        <DashboardCards outputs={outputs} />

        {activeId === "report" ? (
          <ReportSummary outputs={outputs} data={data} />
        ) : (
          <ModuleLayout module={activeModule} rows={data[activeModule.id]} updateRow={updateRow} addRow={addRow} output={outputs[activeModule.id]} />
        )}
      </main>
    </div>
  );
}

function DashboardCards({ outputs }) {
  const cards = [
    ["Governance clarity", outputs.governance.average.toFixed(1), outputs.governance.interpretation],
    ["Workflow bottleneck", outputs.workflow.average.toFixed(1), "Higher score means more severe bottleneck"],
    ["System readiness", outputs.readiness.average.toFixed(1), outputs.readiness.interpretation],
    ["Fidelity monitoring", outputs.fidelity.average.toFixed(1), outputs.fidelity.interpretation]
  ];
  return (
    <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-4 mb-6">
      {cards.map(card => (
        <article key={card[0]} className="rounded-lg border border-slateLine bg-white p-4 shadow-panel">
          <p className="text-xs text-slate-500">{card[0]}</p>
          <strong className="text-3xl">{card[1]}</strong>
          <p className="text-xs text-slate-600">{card[2]}</p>
        </article>
      ))}
    </section>
  );
}

function ModuleLayout({ module, rows, updateRow, addRow, output }) {
  return (
    <div className="grid gap-6">
      <section className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
        <p className="text-xs uppercase font-black text-teal">Module overview</p>
        <h3 className="text-xl font-black">{module.title}</h3>
        <p className="mt-2 text-sm text-slate-700">{module.purpose}</p>
        <ConstructList constructs={module.constructs} />
      </section>

      <section className="grid gap-4 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
          <div className="flex items-center justify-between gap-3 mb-4">
            <div>
              <p className="text-xs uppercase font-black text-teal">Assessment questions</p>
              <h3 className="text-lg font-black">Interview and assessment guide</h3>
            </div>
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-600">{module.questions.length} questions</span>
          </div>
          <div className="grid gap-3">
            {module.questions.map((question, index) => <QuestionCard key={question} index={index} question={question} probes={module.probe} />)}
          </div>
        </div>

        <RecommendationCard module={module} output={output} />
      </section>

      <section className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between mb-4">
          <div>
            <p className="text-xs uppercase font-black text-teal">Data entry and scoring</p>
            <h3 className="text-lg font-black">Assessor/interviewer form</h3>
          </div>
          <button onClick={() => addRow(module.id)} className="rounded-md bg-academic px-4 py-2 text-sm font-bold text-white">Add Row</button>
        </div>
        <div className="grid gap-4">
          {rows.map((row, rowIndex) => (
            <div key={rowIndex} className="rounded-lg border border-slateLine bg-slate-50 p-4">
              <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
                {module.fields.map(([key, label, type, options]) => (
                  <Field key={key} moduleId={module.id} rowIndex={rowIndex} fieldKey={key} label={label} type={type} options={options} value={row[key]} updateRow={updateRow} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </section>

      {module.heatmap ? <HeatmapTable rows={rows} module={module} /> : <OutputTable title="Automatically Generated Output Table / Matrix" columns={module.outputColumns} rows={output.rows} />}
    </div>
  );
}

function QuestionCard({ index, question, probes }) {
  return (
    <article className="rounded-lg border border-slateLine bg-slate-50 p-4">
      <p className="text-xs font-black text-academic">Question {index + 1}</p>
      <p className="text-sm font-semibold text-slate-900">{question}</p>
      <details className="mt-2">
        <summary className="cursor-pointer text-xs font-bold text-slate-600">Probing questions</summary>
        <ul className="mt-2 list-disc pl-5 text-xs text-slate-600">
          {probes.map(probe => <li key={probe}>{probe}</li>)}
        </ul>
      </details>
    </article>
  );
}

function ConstructList({ constructs }) {
  return (
    <div className="mt-4 flex flex-wrap gap-2">
      {constructs.map(construct => (
        <span key={construct} title={cfirTips[construct] || "CFIR construct used to interpret implementation evidence."} className="rounded-full border border-slateLine bg-white px-3 py-1 text-xs font-bold text-slate-700">
          {construct}
        </span>
      ))}
    </div>
  );
}

function Field({ moduleId, rowIndex, fieldKey, label, type, options = [], value, updateRow }) {
  if (type === "textarea") {
    return (
      <label className="grid gap-1 xl:col-span-2">
        <span className="text-xs font-bold text-slate-600">{label}</span>
        <textarea className="min-h-20 rounded-md border border-slateLine p-2 text-sm" value={value || ""} onChange={event => updateRow(moduleId, rowIndex, fieldKey, event.target.value)} />
      </label>
    );
  }
  if (type === "select") {
    return (
      <label className="grid gap-1">
        <span className="text-xs font-bold text-slate-600">{label}</span>
        <select className="h-10 rounded-md border border-slateLine bg-white px-2 text-sm" value={value || options[0]} onChange={event => updateRow(moduleId, rowIndex, fieldKey, event.target.value)}>
          {options.map(option => <option key={option} value={option}>{option}</option>)}
        </select>
      </label>
    );
  }
  if (type === "score") {
    return <ScoreSelector value={value} label={label} onChange={value => updateRow(moduleId, rowIndex, fieldKey, value)} />;
  }
  return (
    <label className="grid gap-1">
      <span className="text-xs font-bold text-slate-600">{label}</span>
      <input className="h-10 rounded-md border border-slateLine px-2 text-sm" value={value || ""} onChange={event => updateRow(moduleId, rowIndex, fieldKey, event.target.value)} />
    </label>
  );
}

function ScoreSelector({ value, label, onChange }) {
  return (
    <label className="grid gap-1">
      <span className="text-xs font-bold text-slate-600">{label}</span>
      <select className={`h-10 rounded-md border border-slateLine px-2 text-sm font-bold ${scoreClass(Number(value))}`} value={Number(value)} onChange={event => onChange(Number(event.target.value))}>
        {scoreOptions.map(score => <option key={score} value={score}>{score}</option>)}
      </select>
    </label>
  );
}

function OutputTable({ title, columns, rows }) {
  return (
    <section className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
      <p className="text-xs uppercase font-black text-teal">{title}</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[900px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr>{columns.map(column => <th key={column} className="bg-slate-100 p-3 text-left text-xs font-black text-slate-600 first:rounded-tl-lg last:rounded-tr-lg">{column}</th>)}</tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={index}>{row.map((cell, cellIndex) => <td key={cellIndex} className="border-b border-slateLine p-3 align-top text-xs text-slate-700">{cell}</td>)}</tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function HeatmapTable({ rows, module }) {
  const heatRows = buildFacilitatorHeatRows(rows);
  return (
    <section className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
      <p className="text-xs uppercase font-black text-teal">Facilitator Heatmap Table</p>
      <div className="mt-4 overflow-x-auto">
        <table className="w-full min-w-[900px] border-separate border-spacing-0 text-sm">
          <thead>
            <tr>
              {module.outputColumns.map(column => <th key={column} className="bg-slate-100 p-3 text-left text-xs font-black text-slate-600 first:rounded-tl-lg last:rounded-tr-lg">{column}</th>)}
            </tr>
          </thead>
          <tbody>
            {heatRows.map(row => (
              <tr key={row.domain}>
                <td className="border-b border-slateLine p-3 text-xs font-bold">{row.domain}</td>
                {groups.slice(0, 5).map(group => <td key={group} className={`border-b border-slateLine p-3 text-xs font-bold ${scoreClass(Math.round(row.groupScores[group]))}`}>{scoreLabel(row.groupScores[group])}</td>)}
                <td className="border-b border-slateLine p-3 text-xs font-bold">{Number.isFinite(row.overall) ? row.overall.toFixed(1) : "0.0"}</td>
                <td className="border-b border-slateLine p-3 text-xs">{module.interpret(Number.isFinite(row.overall) ? row.overall : 0)}</td>
                <td className="border-b border-slateLine p-3 text-xs">{module.recommend(Number.isFinite(row.overall) ? row.overall : 0)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

function RecommendationCard({ module, output }) {
  return (
    <aside className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
      <p className="text-xs uppercase font-black text-teal">Interpretation and policy/action recommendation</p>
      <h3 className="text-lg font-black">Output preview</h3>
      <div className="mt-4 grid gap-3">
        <div className="rounded-lg bg-slate-50 p-4">
          <p className="text-xs text-slate-500">Average score</p>
          <strong className="text-3xl">{output.average.toFixed(1)}</strong>
          <p className="text-sm text-slate-700">{output.interpretation}</p>
        </div>
        <div className="rounded-lg border-l-4 border-academic bg-slate-50 p-4">
          <p className="text-sm font-bold">Recommended action</p>
          <p className="text-sm text-slate-700">{output.recommendation}</p>
        </div>
      </div>
    </aside>
  );
}

function ReportSummary({ outputs, data }) {
  const urgent = data.policy
    .map(row => ({ ...row, total: Number(row.impact) + Number(row.feasibility) + Number(row.urgency) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);
  const facilitatorsTop = data.facilitators.sort((a, b) => Number(b.score) - Number(a.score)).slice(0, 3);
  const barriersTop = data.barriers
    .map(row => ({ ...row, total: Number(row.score) + Number(row.frequency) }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);

  return (
    <section className="grid gap-6">
      <article className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
        <p className="text-xs uppercase font-black text-teal">Final report page</p>
        <h3 className="text-2xl font-black">SPM-CFIR Implementation Intelligence Report</h3>
        <p className="mt-2 text-sm text-slate-700">This report summarizes dummy programme evaluation data for tuberculosis social protection measure implementation in Selangor, Malaysia.</p>
      </article>

      <div className="grid gap-4 lg:grid-cols-2">
        <ReportBlock title="Governance clarity score from Module 1" value={outputs.governance.average.toFixed(1)} text={outputs.governance.interpretation} />
        <ReportBlock title="Workflow bottleneck summary from Module 2" value={outputs.workflow.average.toFixed(1)} text={outputs.workflow.recommendation} />
        <ReportBlock title="Readiness score from Module 3" value={outputs.readiness.average.toFixed(1)} text={outputs.readiness.interpretation} />
        <ReportBlock title="Fidelity/monitoring score from Module 6" value={outputs.fidelity.average.toFixed(1)} text={outputs.fidelity.interpretation} />
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <ListPanel title="Top 3 urgent actions" rows={urgent.map(row => `${row.action} (${row.actor}, score ${row.total})`)} />
        <ListPanel title="Top 3 scalable facilitators" rows={facilitatorsTop.map(row => `${row.domain}: ${row.evidence}`)} />
        <ListPanel title="Top 3 bottlenecks to resolve" rows={barriersTop.map(row => `${row.domain}: ${row.location}, priority ${row.total}`)} />
      </div>

      <article className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
        <h3 className="text-lg font-black">Final implementation intelligence summary</h3>
        <p className="mt-2 text-sm text-slate-700">
          The demonstration data suggest moderate governance clarity, visible workflow bottlenecks around approval and payment, partial system readiness, useful facilitator mechanisms through coordination and patient navigation, and a need for stronger monitoring feedback loops. Priority actions should focus on approval timelines, role clarity, routine tracking, and scaling practical navigation support for low socioeconomic TB patients.
        </p>
      </article>
    </section>
  );
}

function ReportBlock({ title, value, text }) {
  return (
    <article className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
      <p className="text-sm font-bold text-slate-700">{title}</p>
      <strong className="text-3xl">{value}</strong>
      <p className="text-sm text-slate-600">{text}</p>
    </article>
  );
}

function ListPanel({ title, rows }) {
  return (
    <article className="rounded-lg border border-slateLine bg-white p-5 shadow-panel">
      <h3 className="text-lg font-black">{title}</h3>
      <ol className="mt-3 list-decimal pl-5 text-sm text-slate-700">
        {rows.map(row => <li key={row}>{row}</li>)}
      </ol>
    </article>
  );
}

function buildOutputs(data) {
  return Object.fromEntries(modules.map(module => {
    const rows = data[module.id] || [];
    const averageScore = module.id === "policy"
      ? average(rows.map(row => Number(row.impact) + Number(row.feasibility) + Number(row.urgency))) / 3
      : module.id === "barriers"
        ? average(rows.map(row => Number(row.score) + Number(row.frequency))) / 2
        : moduleAverage(module, rows);
    const outputRows = module.heatmap ? [] : rows.map(row => module.outputRow(row, module.interpret, module.recommend));
    const interpretation = module.id === "policy" ? priorityInterpret(Math.round(average(rows.map(row => Number(row.impact) + Number(row.feasibility) + Number(row.urgency))))) : module.id === "barriers" ? priorityInterpret(Math.round(average(rows.map(row => Number(row.score) + Number(row.frequency))))) : module.interpret(averageScore);
    const recommendation = module.id === "policy" ? "Prioritize high-impact, feasible, urgent governance actions." : module.id === "barriers" ? "Resolve high-priority bottlenecks first and monitor moderate barriers." : module.recommend(averageScore);
    return [module.id, { rows: outputRows, average: averageScore || 0, interpretation, recommendation }];
  }));
}

function moduleAverage(module, rows) {
  if (!rows.length) return 0;
  if (module.id === "policy") return average(rows.map(row => Number(row.impact) + Number(row.feasibility) + Number(row.urgency))) / 3;
  if (module.id === "barriers") return average(rows.map(row => Number(row.score) + Number(row.frequency))) / 2;
  return average(rows.map(row => Number(row.score)));
}

function rangeInterpret(score, ranges) {
  const match = ranges.find(([max]) => score <= max);
  return match ? match[1] : ranges[ranges.length - 1][1];
}

function priorityInterpret(score) {
  if (score >= 8) return "high priority";
  if (score >= 5) return "moderate priority";
  if (score >= 3) return "moderate priority";
  return "low priority";
}

function average(values) {
  const filtered = values.filter(value => Number.isFinite(Number(value)));
  if (!filtered.length) return 0;
  return filtered.reduce((sum, value) => sum + Number(value), 0) / filtered.length;
}

function numericField(field) {
  return ["score", "impact", "feasibility", "urgency"].includes(field);
}

function scoreClass(score) {
  if (score >= 3) return "bg-emerald-100 text-emerald-800";
  if (score >= 2) return "bg-sky-100 text-sky-800";
  if (score >= 1) return "bg-amber-100 text-amber-800";
  return "bg-rose-100 text-rose-800";
}

function scoreLabel(value) {
  if (!Number.isFinite(value)) return "0 absent";
  const rounded = Math.round(value);
  return [`${rounded} absent`, `${rounded} weak`, `${rounded} moderate`, `${rounded} strong`][rounded] || `${rounded}`;
}

function exportModuleCsv(outputs, data) {
  const rows = [["module", "column_1", "column_2", "column_3", "column_4", "column_5", "column_6", "column_7", "column_8", "column_9", "column_10"]];
  modules.forEach(module => {
    if (module.heatmap) {
      buildFacilitatorHeatRows(data[module.id]).forEach(row => {
        rows.push([
          module.title,
          row.domain,
          ...groups.slice(0, 5).map(group => scoreLabel(row.groupScores[group])),
          Number.isFinite(row.overall) ? row.overall.toFixed(1) : "0.0",
          module.interpret(Number.isFinite(row.overall) ? row.overall : 0),
          module.recommend(Number.isFinite(row.overall) ? row.overall : 0)
        ]);
      });
      return;
    }
    outputs[module.id].rows.forEach(row => rows.push([module.title, ...row]));
  });
  downloadCsv("spm-cfir-module-data.csv", rows);
}

function buildFacilitatorHeatRows(rows) {
  const domains = [...new Set(rows.map(row => row.domain))];
  return domains.map(domain => {
    const domainRows = rows.filter(row => row.domain === domain);
    const groupScores = Object.fromEntries(groups.slice(0, 5).map(group => [group, average(domainRows.filter(row => row.stakeholderGroup === group).map(row => Number(row.score)))]));
    const overall = average(domainRows.map(row => Number(row.score)));
    return { domain, groupScores, overall };
  });
}

function exportReportCsv(outputs) {
  const rows = [
    ["report_item", "value", "interpretation"],
    ["Governance clarity", outputs.governance.average.toFixed(1), outputs.governance.interpretation],
    ["Workflow bottleneck", outputs.workflow.average.toFixed(1), outputs.workflow.recommendation],
    ["System readiness", outputs.readiness.average.toFixed(1), outputs.readiness.interpretation],
    ["Facilitator analytics", outputs.facilitators.average.toFixed(1), outputs.facilitators.interpretation],
    ["Barrier priority", outputs.barriers.average.toFixed(1), outputs.barriers.interpretation],
    ["Fidelity monitoring", outputs.fidelity.average.toFixed(1), outputs.fidelity.interpretation],
    ["Policy priority", outputs.policy.average.toFixed(1), outputs.policy.interpretation]
  ];
  downloadCsv("spm-cfir-final-report.csv", rows);
}

function downloadCsv(filename, rows) {
  const csv = rows.map(row => row.map(value => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
