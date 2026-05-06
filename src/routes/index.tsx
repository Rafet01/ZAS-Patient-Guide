import { useEffect, useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import {
  AlertCircle,
  Building2,
  CalendarDays,
  CheckCircle2,
  ChevronRight,
  ClipboardCheck,
  Ear,
  Eye,
  HeartHandshake,
  Home,
  IdCard,
  Info,
  MailWarning,
  MapPin,
  MessageCircle,
  Phone,
  Pill,
  Printer,
  Search,
  ShieldCheck,
  Sparkles,
  Speaker,
  Stethoscope,
  UserRound,
  X,
  type LucideIcon,
} from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ZAS CareVoice" },
      {
        name: "description",
        content:
          "Accessible appointment booking flow with clear steps, read aloud support, and hospital callback help.",
      },
    ],
  }),
  component: CareVoicePage,
});

type ChecklistKey = "id" | "medication" | "fasting" | "early";
type DepartmentId =
  | "cardiology"
  | "orthopedics"
  | "eyes"
  | "ent"
  | "neurology"
  | "general"
  | "children"
  | "gynecology"
  | "dermatology"
  | "pulmonology"
  | "gastroenterology"
  | "urology"
  | "endocrinology";
type CampusId =
  | "augustinus"
  | "cadix"
  | "middelheim"
  | "palfijn"
  | "sint-vincentius"
  | "hoge-beuken"
  | "sint-jozef"
  | "elisabeth";
type BookingMode = "date-first" | "doctor-first";

type PatientDetails = {
  firstName: string;
  lastName: string;
  birthDate: string;
  allergies: string;
  medication: string;
  conditions: string;
  notes: string;
};

const textSizes = [16, 18, 20, 22, 24];

const departments: Array<{
  id: DepartmentId;
  label: string;
  plainLabel: string;
  icon: LucideIcon;
  keywords: string;
}> = [
  {
    id: "cardiology",
    label: "Heart (Cardiology)",
    plainLabel: "Heart department",
    icon: HeartHandshake,
    keywords: "heart chest cardiology blood pressure",
  },
  {
    id: "orthopedics",
    label: "Bones and joints",
    plainLabel: "Bones and joints department",
    icon: ClipboardCheck,
    keywords: "bone bones joint joints knee hip arm leg orthopedics",
  },
  {
    id: "eyes",
    label: "Eyes",
    plainLabel: "Eye department",
    icon: Eye,
    keywords: "eye eyes vision glasses seeing",
  },
  {
    id: "ent",
    label: "Ear, nose and throat",
    plainLabel: "Ear, nose and throat department",
    icon: Ear,
    keywords: "ear nose throat hearing voice",
  },
  {
    id: "neurology",
    label: "Brain and nerves",
    plainLabel: "Brain and nerves department",
    icon: Sparkles,
    keywords: "brain nerve nerves headache memory neurology",
  },
  {
    id: "general",
    label: "General doctor",
    plainLabel: "General doctor",
    icon: Stethoscope,
    keywords: "general doctor checkup family doctor",
  },
  {
    id: "children",
    label: "Children",
    plainLabel: "Children department",
    icon: UserRound,
    keywords: "children child kid baby pediatric",
  },
  {
    id: "gynecology",
    label: "Women's health (Gynecology)",
    plainLabel: "Gynecology department",
    icon: UserRound,
    keywords:
      "gynecology gynaecology gynocoloog gynaecoloog gynecologist women pregnancy period uterus",
  },
  {
    id: "dermatology",
    label: "Skin (Dermatology)",
    plainLabel: "Skin department",
    icon: ShieldCheck,
    keywords: "skin rash spot mole dermatology dermatologist huid",
  },
  {
    id: "pulmonology",
    label: "Lungs and breathing",
    plainLabel: "Lung department",
    icon: Stethoscope,
    keywords: "lungs breathing breath cough asthma pulmonology longen",
  },
  {
    id: "gastroenterology",
    label: "Stomach and digestion",
    plainLabel: "Stomach and digestion department",
    icon: Pill,
    keywords: "stomach digestion belly bowel intestine gastroenterology maag darm",
  },
  {
    id: "urology",
    label: "Urinary care (Urology)",
    plainLabel: "Urology department",
    icon: IdCard,
    keywords: "urology urinary bladder kidney urine prostate plassen nier blaas",
  },
  {
    id: "endocrinology",
    label: "Diabetes and hormones",
    plainLabel: "Diabetes and hormones department",
    icon: HeartHandshake,
    keywords: "diabetes sugar hormones thyroid endocrinology suiker schildklier",
  },
];

const campuses: Array<{ id: CampusId; name: string; city: string; departments: DepartmentId[] }> = [
  {
    id: "augustinus",
    name: "ZAS Augustinus",
    city: "Wilrijk",
    departments: [
      "cardiology",
      "orthopedics",
      "gynecology",
      "urology",
      "gastroenterology",
      "pulmonology",
    ],
  },
  {
    id: "cadix",
    name: "ZAS Cadix",
    city: "Antwerp",
    departments: ["general", "eyes", "ent", "dermatology", "neurology", "endocrinology"],
  },
  {
    id: "middelheim",
    name: "ZAS Middelheim",
    city: "Antwerp",
    departments: ["cardiology", "neurology", "orthopedics", "urology", "children", "general"],
  },
  {
    id: "palfijn",
    name: "ZAS Palfijn",
    city: "Merksem",
    departments: ["general", "gynecology", "children", "eyes", "pulmonology"],
  },
  {
    id: "sint-vincentius",
    name: "ZAS Sint-Vincentius",
    city: "Antwerp",
    departments: ["cardiology", "gastroenterology", "dermatology", "ent", "gynecology"],
  },
  {
    id: "hoge-beuken",
    name: "ZAS Hoge Beuken",
    city: "Hoboken",
    departments: ["general", "orthopedics", "pulmonology", "endocrinology"],
  },
  {
    id: "sint-jozef",
    name: "ZAS Sint-Jozef",
    city: "Mortsel",
    departments: ["general", "eyes", "dermatology", "orthopedics"],
  },
  {
    id: "elisabeth",
    name: "ZAS Elisabeth",
    city: "Antwerp",
    departments: ["general", "neurology", "children", "urology"],
  },
];

const doctors = [
  {
    id: "vermeulen",
    name: "Dr. Elise Vermeulen",
    role: "Senior specialist",
    departments: ["cardiology", "general", "endocrinology"],
    campuses: ["augustinus", "middelheim", "sint-vincentius", "hoge-beuken"],
  },
  {
    id: "janssens",
    name: "Dr. Samira Janssens",
    role: "Hospital physician",
    departments: ["general", "children", "pulmonology"],
    campuses: ["cadix", "palfijn", "hoge-beuken", "elisabeth"],
  },
  {
    id: "peeters",
    name: "Dr. Noah Peeters",
    role: "Specialist",
    departments: ["orthopedics", "urology", "gastroenterology"],
    campuses: ["augustinus", "middelheim", "sint-jozef"],
  },
  {
    id: "claes",
    name: "Dr. Lina Claes",
    role: "Specialist",
    departments: ["gynecology", "dermatology", "eyes", "ent"],
    campuses: ["cadix", "palfijn", "sint-vincentius", "sint-jozef"],
  },
  {
    id: "willems",
    name: "Dr. Thomas Willems",
    role: "Specialist",
    departments: ["neurology", "cardiology", "gastroenterology"],
    campuses: ["middelheim", "cadix", "sint-vincentius", "elisabeth"],
  },
] satisfies Array<{
  id: string;
  name: string;
  role: string;
  departments: DepartmentId[];
  campuses: CampusId[];
}>;

const slots = [
  {
    id: "fri-0820",
    label: "Friday 8 May 2026",
    time: "08:20",
    doctorIds: ["vermeulen", "janssens", "willems"],
  },
  {
    id: "mon-1040",
    label: "Monday 11 May 2026",
    time: "10:40",
    doctorIds: ["peeters", "claes", "willems"],
  },
  {
    id: "wed-1415",
    label: "Wednesday 13 May 2026",
    time: "14:15",
    doctorIds: ["vermeulen", "janssens", "claes"],
  },
  {
    id: "thu-0850",
    label: "Thursday 14 May 2026",
    time: "08:50",
    doctorIds: ["peeters", "claes", "willems"],
  },
  {
    id: "mon-1130",
    label: "Monday 18 May 2026",
    time: "11:30",
    doctorIds: ["janssens", "vermeulen", "willems"],
  },
  {
    id: "tue-1530",
    label: "Tuesday 19 May 2026",
    time: "15:30",
    doctorIds: ["peeters", "vermeulen", "claes"],
  },
];

const checklistItems: Array<{ key: ChecklistKey; label: string; icon: LucideIcon }> = [
  { key: "id", label: "Bring your ID card", icon: IdCard },
  { key: "medication", label: "Bring your medication list", icon: Pill },
  { key: "fasting", label: "Do not eat or drink after midnight", icon: ClipboardCheck },
  { key: "early", label: "Arrive 15 minutes early", icon: CalendarDays },
];

const quickAssistantQuestions = [
  "What should I bring?",
  "What does fasting mean?",
  "What should I do next?",
  "I need help.",
];

const defaultPatient: PatientDetails = {
  firstName: "Marcel",
  lastName: "Peeters",
  birthDate: "14/03/1953",
  allergies: "No known allergies",
  medication: "Blood pressure medicine",
  conditions: "High blood pressure",
  notes: "",
};

function CareVoicePage() {
  const [step, setStep] = useState(1);
  const [patient, setPatient] = useState<PatientDetails>(defaultPatient);
  const [patientPhone, setPatientPhone] = useState("0476 12 34 56");
  const [detailsEditable, setDetailsEditable] = useState(false);
  const [detailsConfirmed, setDetailsConfirmed] = useState(false);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState<DepartmentId | null>(null);
  const [selectedCampusId, setSelectedCampusId] = useState<CampusId | null>(null);
  const [selectedDoctorId, setSelectedDoctorId] = useState("");
  const [selectedSlotId, setSelectedSlotId] = useState("");
  const [departmentSearch, setDepartmentSearch] = useState("");
  const [bookingMode, setBookingMode] = useState<BookingMode>("date-first");
  const [urgency, setUrgency] = useState("Routine");
  const [checklist, setChecklist] = useState<Record<ChecklistKey, boolean>>({
    id: true,
    medication: true,
    fasting: false,
    early: false,
  });
  const [readAloudEnabled, setReadAloudEnabled] = useState(true);
  const [question, setQuestion] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [callbackOpen, setCallbackOpen] = useState(false);
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);
  const [textSizeIndex, setTextSizeIndex] = useState(0);
  const [assistantMessages, setAssistantMessages] = useState<string[]>([
    "Hello Marcel. I am CareVoice. I will guide you one step at a time.",
  ]);

  const totalSteps = 7;
  const textSizePercent = Math.round((textSizes[textSizeIndex] / 16) * 100);
  const selectedDepartment = departments.find(
    (department) => department.id === selectedDepartmentId,
  );
  const selectedCampus = campuses.find((campus) => campus.id === selectedCampusId);
  const selectedDoctor = doctors.find((doctor) => doctor.id === selectedDoctorId);
  const selectedSlot = slots.find((slot) => slot.id === selectedSlotId);
  const completedChecklist = Object.values(checklist).filter(Boolean).length;

  useEffect(() => {
    document.documentElement.style.fontSize = `${textSizes[textSizeIndex]}px`;
    return () => {
      document.documentElement.style.fontSize = "16px";
    };
  }, [textSizeIndex]);

  const filteredDepartments = useMemo(() => {
    const search = departmentSearch.trim().toLowerCase();
    if (!search) return departments;
    return departments.filter(
      (department) =>
        department.label.toLowerCase().includes(search) ||
        department.keywords.toLowerCase().includes(search),
    );
  }, [departmentSearch]);

  const availableCampuses = useMemo(() => {
    if (!selectedDepartmentId) return campuses;
    return campuses.filter((campus) => campus.departments.includes(selectedDepartmentId));
  }, [selectedDepartmentId]);

  const availableDoctors = useMemo(() => {
    if (!selectedDepartmentId || !selectedCampusId) return [];
    return doctors.filter(
      (doctor) =>
        doctor.departments.includes(selectedDepartmentId) &&
        doctor.campuses.includes(selectedCampusId),
    );
  }, [selectedDepartmentId, selectedCampusId]);

  const availableSlots = useMemo(() => {
    if (!availableDoctors.length) return slots;
    const doctorIds = new Set(availableDoctors.map((doctor) => doctor.id));
    return slots.filter((slot) => slot.doctorIds.some((doctorId) => doctorIds.has(doctorId)));
  }, [availableDoctors]);

  const doctorsForSelectedSlot = useMemo(() => {
    if (!selectedSlot) return availableDoctors;
    return availableDoctors.filter((doctor) => selectedSlot.doctorIds.includes(doctor.id));
  }, [availableDoctors, selectedSlot]);

  const slotsForSelectedDoctor = useMemo(() => {
    if (!selectedDoctorId) return availableSlots;
    return availableSlots.filter((slot) => slot.doctorIds.includes(selectedDoctorId));
  }, [availableSlots, selectedDoctorId]);

  const pageText = useMemo(() => {
    if (step === 1) {
      return "Check your name, date of birth, and contact number.";
    }
    if (step === 2) {
      return "Choose the hospital department you need.";
    }
    if (step === 3) {
      return "Choose the ZAS campus that works best for you.";
    }
    if (step === 4) {
      return "Choose an appointment by date or by doctor.";
    }
    if (step === 5) {
      return "Tell the doctor the most important information for this visit.";
    }
    if (step === 6) {
      return "Read the preparation instructions for your appointment.";
    }
    if (step === 7) {
      return "Complete the preparation checklist before your visit.";
    }
    return "Your appointment is booked.";
  }, [step]);

  const appointmentSummary = `${selectedSlot?.label ?? "No day selected"}, ${
    selectedSlot?.time ?? "no time selected"
  } with ${selectedDoctor?.name ?? "no doctor selected"} at ${
    selectedCampus?.name ?? "no campus selected"
  }`;

  function readText(text: string) {
    if (!readAloudEnabled || typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = 0.9;
    window.speechSynthesis.speak(utterance);
  }

  function toggleReadAloud() {
    setReadAloudEnabled((current) => {
      if (current && typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
      return !current;
    });
  }

  function getAssistantAnswer(input: string) {
    const lowered = input.toLowerCase();
    if (lowered.includes("bring")) {
      return "Please bring your ID card, your medication list, and any documents the hospital asked for.";
    }
    if (lowered.includes("fasting")) {
      return "Fasting means you should not eat or drink before your appointment. If you are unsure, call the hospital.";
    }
    if (lowered.includes("next")) {
      return "I will show you the next step. You only need to complete one step at a time.";
    }
    if (lowered.includes("help")) {
      return "You can ask the hospital to call you. You are not alone.";
    }
    if (
      lowered.includes("pain") ||
      lowered.includes("medicine advice") ||
      lowered.includes("diagnosis")
    ) {
      return "I cannot answer medical questions. Please contact your doctor or the hospital.";
    }
    return "I can explain the step, read the page aloud, or help you ask the hospital to call you.";
  }

  function submitQuestion() {
    const trimmed = question.trim();
    if (!trimmed) return;
    const answer = getAssistantAnswer(trimmed);
    setAssistantMessages((current) => [...current, answer]);
    setQuestion("");
    readText(answer);
  }

  function updatePatient(field: keyof PatientDetails, value: string) {
    setPatient((current) => ({ ...current, [field]: value }));
    if (field === "firstName" || field === "lastName" || field === "birthDate") {
      setDetailsConfirmed(false);
    }
  }

  function openCallbackModal() {
    setCallbackOpen(true);
    setCallbackSubmitted(false);
  }

  function closeCallbackModal() {
    setCallbackOpen(false);
    setCallbackSubmitted(false);
  }

  function submitCallbackRequest() {
    setCallbackSubmitted(true);
    readText("Your callback request is ready. The support team will use this number.");
  }

  function nextStep() {
    if (step === 1 && !detailsConfirmed) return;
    if (step === 2 && !selectedDepartmentId) return;
    if (step === 3 && !selectedCampusId) return;
    if (step === 4 && (!selectedDoctorId || !selectedSlotId)) return;
    if (step < totalSteps) {
      setStep((current) => current + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function previousStep() {
    if (step === 1) return;
    setStep((current) => current - 1);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="min-h-screen bg-[linear-gradient(180deg,#f7faf8_0%,#eef6f2_100%)] text-slate-950">
      <AccessibilityToolbar
        textSizePercent={textSizePercent}
        canDecrease={textSizeIndex > 0}
        canIncrease={textSizeIndex < textSizes.length - 1}
        onDecrease={() => setTextSizeIndex((current) => Math.max(0, current - 1))}
        onIncrease={() =>
          setTextSizeIndex((current) => Math.min(textSizes.length - 1, current + 1))
        }
      />

      <header className="sticky top-14 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <ZasLogo />
            <div>
              <p className="text-xl font-extrabold text-emerald-950">ZAS CareVoice</p>
              <p className="text-sm font-semibold text-slate-500">Appointment support</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge icon={Sparkles}>Simple Mode: ON</Badge>
            <HeaderButton onClick={toggleReadAloud} icon={Speaker}>
              {readAloudEnabled ? "Audio ON" : "Audio OFF"}
            </HeaderButton>
            <HeaderButton onClick={() => readText(pageText)} icon={Speaker}>
              Read page
            </HeaderButton>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-6 pb-28 sm:px-6">
        <div className="space-y-5">
          <ProgressBar current={step} total={totalSteps} label={getStepLabel(step)} />

          <div className="rounded-lg border border-emerald-900/10 bg-emerald-50 p-4">
            <p className="text-sm font-extrabold uppercase tracking-wide text-emerald-800">
              Book an appointment
            </p>
            <p className="mt-1 text-lg font-semibold text-emerald-950">
              One clear step at a time. You can ask for help whenever you need it.
            </p>
          </div>

          <SupportBanner onHospitalCall={openCallbackModal} />

          {step === 1 && (
            <Card>
              <SectionHeading
                icon={UserRound}
                title="Check your general information"
                text="Please check that this appointment is being made for the right patient."
              />
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                {detailsEditable ? (
                  <>
                    <TextField
                      label="First name"
                      value={patient.firstName}
                      onChange={(value) => updatePatient("firstName", value)}
                    />
                    <TextField
                      label="Last name"
                      value={patient.lastName}
                      onChange={(value) => updatePatient("lastName", value)}
                    />
                    <TextField
                      label="Date of birth"
                      value={patient.birthDate}
                      onChange={(value) => updatePatient("birthDate", value)}
                      helper="Example: 14/03/1953"
                    />
                    <TextField
                      label="Mobile phone number"
                      value={patientPhone}
                      onChange={setPatientPhone}
                      helper="The hospital can use this if they need to call you."
                    />
                  </>
                ) : (
                  <>
                    <ReadOnlyField label="First name" value={patient.firstName} />
                    <ReadOnlyField label="Last name" value={patient.lastName} />
                    <ReadOnlyField
                      label="Date of birth"
                      value={`${patient.birthDate} (73 years old)`}
                    />
                    <ReadOnlyField label="Mobile phone number" value={patientPhone} />
                  </>
                )}
              </div>
              <div className="mt-5 flex flex-wrap gap-3">
                <ActionButton
                  icon={CheckCircle2}
                  onClick={() => {
                    setDetailsConfirmed(true);
                    setDetailsEditable(false);
                  }}
                >
                  Yes, this is correct
                </ActionButton>
                <ActionButton
                  icon={Info}
                  variant="secondary"
                  onClick={() => {
                    setDetailsEditable(true);
                    setDetailsConfirmed(false);
                  }}
                >
                  Edit details
                </ActionButton>
              </div>
              {detailsConfirmed && (
                <div className="mt-5 rounded-lg border border-emerald-200 bg-emerald-50 p-4 font-bold text-emerald-950">
                  Confirmed. You can continue.
                </div>
              )}
            </Card>
          )}

          {step === 2 && (
            <Card>
              <SectionHeading
                icon={Stethoscope}
                title="Choose a department"
                text="Pick the type of care that matches best. You can search in normal words."
              />
              <label className="mt-6 flex h-14 items-center gap-3 rounded-lg border border-slate-300 bg-white px-4 focus-within:border-emerald-700">
                <Search className="h-5 w-5 text-slate-500" aria-hidden />
                <input
                  value={departmentSearch}
                  onChange={(event) => setDepartmentSearch(event.target.value)}
                  placeholder="Search, for example: heart, eyes, gynocoloog"
                  className="min-w-0 flex-1 bg-transparent text-lg font-semibold outline-none"
                />
              </label>
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {filteredDepartments.map((department) => {
                  const Icon = department.icon;
                  const selected = selectedDepartmentId === department.id;
                  return (
                    <ChoicePanel
                      key={department.id}
                      selected={selected}
                      onClick={() => {
                        setSelectedDepartmentId(department.id);
                        setSelectedCampusId(null);
                        setSelectedDoctorId("");
                        setSelectedSlotId("");
                      }}
                      title={department.label}
                      icon={<Icon className="h-7 w-7" aria-hidden />}
                    />
                  );
                })}
              </div>
            </Card>
          )}

          {step === 3 && (
            <Card>
              <SectionHeading
                icon={Building2}
                title="Choose a ZAS campus"
                text={
                  selectedDepartment
                    ? `These campuses are available for ${selectedDepartment.plainLabel.toLowerCase()}.`
                    : "Choose a department first."
                }
              />
              <div className="mt-5 grid gap-3 md:grid-cols-2">
                {availableCampuses.map((campus) => (
                  <ChoicePanel
                    key={campus.id}
                    selected={selectedCampusId === campus.id}
                    onClick={() => {
                      setSelectedCampusId(campus.id);
                      setSelectedDoctorId("");
                      setSelectedSlotId("");
                    }}
                    title={campus.name}
                    description={campus.city}
                    icon={<MapPin className="h-7 w-7" aria-hidden />}
                  />
                ))}
              </div>
            </Card>
          )}

          {step === 4 && (
            <Card>
              <SectionHeading
                icon={CalendarDays}
                title="Choose date or doctor"
                text={`${selectedDepartment?.label ?? "Department"} at ${selectedCampus?.name ?? "selected campus"}.`}
              />
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                <ModeButton
                  selected={bookingMode === "date-first"}
                  title="Soonest date first"
                  text="Good when you want the first available appointment."
                  onClick={() => {
                    setBookingMode("date-first");
                    setSelectedDoctorId("");
                    setSelectedSlotId("");
                  }}
                />
                <ModeButton
                  selected={bookingMode === "doctor-first"}
                  title="Choose doctor first"
                  text="Good when you prefer a specific doctor."
                  onClick={() => {
                    setBookingMode("doctor-first");
                    setSelectedDoctorId("");
                    setSelectedSlotId("");
                  }}
                />
              </div>
              <div className="mt-5 rounded-lg border border-slate-200 bg-slate-50 p-4">
                <p className="font-extrabold text-slate-950">How urgent does it feel?</p>
                <div className="mt-3 flex flex-wrap gap-2">
                  {["Routine", "Soon, but not emergency"].map((option) => (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setUrgency(option)}
                      className={`rounded-lg border px-4 py-3 text-base font-extrabold ${
                        urgency === option
                          ? "border-emerald-700 bg-white text-emerald-950"
                          : "border-slate-300 bg-white text-slate-700"
                      }`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              {bookingMode === "date-first" ? (
                <>
                  <SelectionList title="1. Pick an available day and time">
                    {availableSlots.map((slot) => (
                      <ChoiceButton
                        key={slot.id}
                        selected={selectedSlotId === slot.id}
                        title={`${slot.label}, ${slot.time}`}
                        text="Available appointment"
                        onClick={() => {
                          setSelectedSlotId(slot.id);
                          setSelectedDoctorId("");
                        }}
                      />
                    ))}
                  </SelectionList>
                  <SelectionList title="2. Pick one available doctor">
                    {selectedSlotId &&
                      doctorsForSelectedSlot.map((doctor) => (
                        <ChoiceButton
                          key={doctor.id}
                          selected={selectedDoctorId === doctor.id}
                          title={doctor.name}
                          text={doctor.role}
                          onClick={() => setSelectedDoctorId(doctor.id)}
                        />
                      ))}
                  </SelectionList>
                </>
              ) : (
                <>
                  <SelectionList title="1. Pick a doctor">
                    {availableDoctors.map((doctor) => (
                      <ChoiceButton
                        key={doctor.id}
                        selected={selectedDoctorId === doctor.id}
                        title={doctor.name}
                        text={doctor.role}
                        onClick={() => {
                          setSelectedDoctorId(doctor.id);
                          setSelectedSlotId("");
                        }}
                      />
                    ))}
                  </SelectionList>
                  <SelectionList title="2. Pick an available day and time">
                    {selectedDoctorId &&
                      slotsForSelectedDoctor.map((slot) => (
                        <ChoiceButton
                          key={slot.id}
                          selected={selectedSlotId === slot.id}
                          title={`${slot.label}, ${slot.time}`}
                          text="Available appointment"
                          onClick={() => setSelectedSlotId(slot.id)}
                        />
                      ))}
                  </SelectionList>
                </>
              )}
            </Card>
          )}

          {step === 5 && (
            <Card>
              <SectionHeading
                icon={ClipboardCheck}
                title="Information for the doctor"
                text="Add the most important details for this visit. Short answers are enough."
              />
              <div className="mt-6 grid gap-4 md:grid-cols-2">
                <TextArea
                  label="Main reason for this appointment"
                  value={patient.notes}
                  onChange={(value) => updatePatient("notes", value)}
                  helper="Example: I feel dizzy sometimes, especially when I stand up."
                />
                <TextArea
                  label="Allergies"
                  value={patient.allergies}
                  onChange={(value) => updatePatient("allergies", value)}
                  helper="Example: penicillin, latex, no known allergies"
                />
                <TextArea
                  label="Medicines you take"
                  value={patient.medication}
                  onChange={(value) => updatePatient("medication", value)}
                  helper="Example: blood pressure medicine, blood thinner, insulin"
                />
                <TextArea
                  label="Known conditions"
                  value={patient.conditions}
                  onChange={(value) => updatePatient("conditions", value)}
                  helper="Example: diabetes, asthma, high blood pressure"
                />
              </div>
            </Card>
          )}

          {step === 6 && (
            <Card>
              <SectionHeading
                icon={Info}
                title="Preparation instructions"
                text="These are the things to do before coming to the hospital."
              />
              <div className="mt-6 grid gap-3 md:grid-cols-2">
                <ExplanationCard
                  term="Fasting"
                  explanation="This means you should not eat or drink before your appointment."
                />
                <ExplanationCard
                  term="Medication list"
                  explanation="A list of the medicines you take."
                />
                <ExplanationCard
                  term="Preparation instructions"
                  explanation="Things you need to do before coming to the hospital."
                />
                <ExplanationCard
                  term="Confirmation"
                  explanation="This means your appointment is booked."
                />
              </div>
            </Card>
          )}

          {step === 7 && (
            <Card>
              <SectionHeading
                icon={ClipboardCheck}
                title="Preparation checklist"
                text="Tick each item when it is ready."
              />
              <div className="mt-6 rounded-lg bg-emerald-50 p-4 text-xl font-extrabold text-emerald-950">
                {completedChecklist} of {checklistItems.length} preparation steps completed.
              </div>
              <div className="mt-4 space-y-3">
                {checklistItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <label
                      key={item.key}
                      className="flex cursor-pointer items-center gap-4 rounded-lg border border-slate-200 bg-white p-4 hover:border-emerald-500"
                    >
                      <input
                        type="checkbox"
                        checked={checklist[item.key]}
                        onChange={(event) =>
                          setChecklist({ ...checklist, [item.key]: event.target.checked })
                        }
                        className="h-8 w-8 accent-emerald-700"
                      />
                      <Icon className="h-7 w-7 flex-none text-emerald-700" aria-hidden />
                      <span className="text-lg font-bold">{item.label}</span>
                    </label>
                  );
                })}
              </div>
              <NotificationCard />
            </Card>
          )}

          <div className="flex flex-wrap justify-between gap-3">
            <ActionButton icon={Home} variant="secondary" onClick={previousStep}>
              Back
            </ActionButton>
            {step < totalSteps ? (
              <ActionButton icon={ChevronRight} onClick={nextStep}>
                Next step
              </ActionButton>
            ) : (
              <ActionButton icon={CheckCircle2} onClick={() => setStep(totalSteps + 1)}>
                Confirm appointment
              </ActionButton>
            )}
          </div>

          {step > totalSteps && (
            <Card>
              <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-800">
                <CheckCircle2 className="h-10 w-10" aria-hidden />
              </div>
              <div className="mx-auto mt-5 max-w-2xl text-center">
                <h1 className="text-4xl font-extrabold text-emerald-950">
                  Your appointment is booked
                </h1>
                <p className="mt-4 text-xl text-slate-700">
                  Your appointment is confirmed. Your preparation checklist is complete.
                </p>
              </div>
              <div className="mx-auto mt-8 grid max-w-2xl gap-3">
                <SummaryRow label="Appointment" value={appointmentSummary} />
                <SummaryRow
                  label="Hospital department"
                  value={selectedDepartment?.label ?? "Not selected yet"}
                />
                <SummaryRow label="Campus" value={selectedCampus?.name ?? "Not selected yet"} />
                <SummaryRow label="Doctor" value={selectedDoctor?.name ?? "Not selected yet"} />
                <SummaryRow
                  label="Preparation completed"
                  value={`${completedChecklist} of 4 steps`}
                />
              </div>
              <div className="mt-6 flex flex-wrap justify-center gap-3">
                <ActionButton
                  icon={Speaker}
                  onClick={() =>
                    readText(
                      `Your appointment is booked. ${appointmentSummary}. Preparation completed: ${completedChecklist} of 4 steps.`,
                    )
                  }
                >
                  Read summary aloud
                </ActionButton>
                <ActionButton icon={Printer} variant="secondary" onClick={() => window.print()}>
                  Download or print instructions
                </ActionButton>
                <ActionButton icon={Home} variant="secondary" onClick={() => setStep(1)}>
                  Back to start
                </ActionButton>
              </div>
            </Card>
          )}
        </div>
      </main>

      {assistantOpen && (
        <div className="fixed bottom-24 right-4 z-40 w-[min(440px,calc(100vw-2rem))]">
          <VoiceAssistantPanel
            messages={assistantMessages}
            question={question}
            setQuestion={setQuestion}
            onSubmit={submitQuestion}
            onQuickQuestion={(quickQuestion) => {
              const answer = getAssistantAnswer(quickQuestion);
              setAssistantMessages((current) => [...current, answer]);
              readText(answer);
            }}
            onExplainPage={() => {
              const answer = `In simple words: ${pageText}`;
              setAssistantMessages((current) => [...current, answer]);
              readText(answer);
            }}
            onClose={() => setAssistantOpen(false)}
          />
        </div>
      )}

      <button
        type="button"
        onClick={() => setAssistantOpen((current) => !current)}
        className="fixed bottom-5 right-5 z-50 inline-flex h-16 items-center gap-3 rounded-full bg-emerald-700 px-6 text-lg font-extrabold text-white shadow-lg transition hover:bg-emerald-800"
        aria-label="Open CareVoice help chat"
      >
        <MessageCircle className="h-7 w-7" aria-hidden />
        Help
      </button>

      {callbackOpen && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-slate-950/35 p-4 backdrop-blur-sm">
          <div className="w-full max-w-4xl rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl sm:p-7">
            <div className="flex items-start justify-between gap-4">
              <SectionHeading
                icon={Phone}
                title="Need help? The hospital can call you"
                text="You do not need to call yourself. Ask for a callback and support can help with this appointment."
                compact
              />
              <button
                type="button"
                onClick={closeCallbackModal}
                className="flex h-12 w-12 flex-none items-center justify-center rounded-full border border-slate-300 bg-white text-slate-700 shadow-sm transition hover:border-emerald-700 hover:text-emerald-900"
                aria-label="Close callback window"
              >
                <X className="h-7 w-7" aria-hidden />
              </button>
            </div>

            <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-5">
              <label className="block text-lg font-extrabold text-slate-950">
                Mobile phone number
              </label>
              <input
                value={patientPhone}
                onChange={(event) => setPatientPhone(event.target.value)}
                placeholder="Example: 0476 12 34 56"
                className="mt-3 h-14 w-full rounded-lg border border-slate-300 px-4 text-xl font-semibold outline-none focus:border-emerald-700"
              />
              {patientPhone.trim().length < 8 && (
                <div className="mt-4 rounded-lg border border-rose-300 bg-rose-50 p-4">
                  <p className="text-lg font-extrabold text-rose-950">Something needs attention</p>
                  <p className="mt-1 font-semibold text-rose-950">
                    We are missing your phone number. No worries, we will fix this together.
                  </p>
                </div>
              )}
              {callbackSubmitted && (
                <div className="mt-4 rounded-lg border border-emerald-200 bg-emerald-50 p-4 font-bold text-emerald-950">
                  Callback request received. The hospital support team will use this number.
                </div>
              )}
              <div className="mt-5 flex flex-wrap gap-3">
                <ActionButton icon={Phone} onClick={submitCallbackRequest}>
                  Confirm callback request
                </ActionButton>
                <ActionButton
                  icon={Speaker}
                  variant="secondary"
                  onClick={() =>
                    readText(
                      patientPhone.trim().length < 8
                        ? "We are missing your phone number. Please enter your mobile phone number."
                        : `Please check this mobile phone number: ${patientPhone}. The hospital can call you on this number.`,
                    )
                  }
                >
                  Read aloud
                </ActionButton>
              </div>
            </div>

            <p className="mt-4 font-bold text-slate-700">
              The support team would only help with this appointment booking and preparation
              checklist. You stay in control.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}

function AccessibilityToolbar({
  textSizePercent,
  canDecrease,
  canIncrease,
  onDecrease,
  onIncrease,
}: {
  textSizePercent: number;
  canDecrease: boolean;
  canIncrease: boolean;
  onDecrease: () => void;
  onIncrease: () => void;
}) {
  return (
    <div className="sticky top-0 z-50 border-b border-emerald-900/10 bg-emerald-950 text-white">
      <div className="mx-auto flex min-h-14 max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-2 sm:px-6">
        <p className="text-sm font-extrabold sm:text-base">Accessibility</p>
        <div className="flex items-center gap-2">
          <span className="hidden text-sm font-bold text-emerald-50 sm:inline">
            Text size: {textSizePercent}%
          </span>
          <button
            type="button"
            onClick={onDecrease}
            disabled={!canDecrease}
            className="min-h-10 rounded-lg border border-white/30 bg-white/10 px-4 text-lg font-black text-white disabled:cursor-not-allowed disabled:opacity-40"
          >
            A-
          </button>
          <button
            type="button"
            onClick={onIncrease}
            disabled={!canIncrease}
            className="min-h-10 rounded-lg bg-white px-4 text-lg font-black text-emerald-950 disabled:cursor-not-allowed disabled:opacity-60"
          >
            A+
          </button>
        </div>
      </div>
    </div>
  );
}

function ProgressBar({ current, total, label }: { current: number; total: number; label: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-lg font-extrabold text-emerald-950">
          Step {Math.min(current, total)} of {total}
        </p>
        <p className="text-base font-bold text-slate-700">{label}</p>
      </div>
      <div className="mt-4 flex gap-2">
        {Array.from({ length: total }).map((_, index) => (
          <div
            key={index}
            className={`h-2 flex-1 rounded-full ${
              index < Math.min(current, total) ? "bg-emerald-700" : "bg-slate-200"
            }`}
          />
        ))}
      </div>
    </div>
  );
}

function SupportBanner({ onHospitalCall }: { onHospitalCall: () => void }) {
  return (
    <div className="rounded-lg border border-amber-300 bg-amber-50 p-4 shadow-sm">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-6 w-6 flex-none text-amber-700" aria-hidden />
          <div>
            <p className="text-lg font-extrabold text-amber-950">Need help?</p>
            <p className="mt-1 text-base font-semibold text-amber-950">
              You can ask the hospital to call you. They can help with this appointment booking.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onHospitalCall}
          className="min-h-12 rounded-lg bg-amber-900 px-5 py-3 text-base font-extrabold text-white shadow-sm hover:bg-amber-950"
        >
          Ask hospital to call me
        </button>
      </div>
    </div>
  );
}

function VoiceAssistantPanel({
  messages,
  question,
  setQuestion,
  onSubmit,
  onQuickQuestion,
  onExplainPage,
  onClose,
}: {
  messages: string[];
  question: string;
  setQuestion: (value: string) => void;
  onSubmit: () => void;
  onQuickQuestion: (question: string) => void;
  onExplainPage: () => void;
  onClose: () => void;
}) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-4 shadow-lg">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-emerald-700 text-white">
            <MessageCircle className="h-6 w-6" aria-hidden />
          </span>
          <div>
            <h2 className="text-xl font-extrabold text-emerald-950">CareVoice help</h2>
            <p className="text-sm font-semibold text-slate-600">Quick support for this step.</p>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-extrabold text-slate-700"
        >
          Close
        </button>
      </div>

      <div className="mt-4 max-h-52 space-y-3 overflow-y-auto rounded-lg bg-slate-50 p-3">
        {messages.map((message, index) => (
          <div
            key={`${message}-${index}`}
            className="rounded-lg bg-white p-3 text-base font-semibold leading-relaxed text-slate-800 shadow-sm"
          >
            {message}
          </div>
        ))}
      </div>

      <div className="mt-4 flex gap-2">
        <input
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
          onKeyDown={(event) => event.key === "Enter" && onSubmit()}
          placeholder="Type your question"
          className="h-12 min-w-0 flex-1 rounded-lg border border-slate-300 px-3 text-base font-semibold outline-none focus:border-emerald-700"
        />
        <button
          onClick={onSubmit}
          className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-700 text-white"
          aria-label="Send question"
        >
          <ChevronRight className="h-6 w-6" aria-hidden />
        </button>
      </div>

      <div className="mt-4 grid gap-2">
        {quickAssistantQuestions.map((quickQuestion) => (
          <button
            key={quickQuestion}
            onClick={() => onQuickQuestion(quickQuestion)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-left text-sm font-bold hover:border-emerald-600 hover:bg-emerald-50"
          >
            {quickQuestion}
          </button>
        ))}
        <ActionButton icon={Speaker} variant="secondary" onClick={onExplainPage}>
          Explain this page
        </ActionButton>
      </div>
    </section>
  );
}

function NotificationCard() {
  return (
    <div className="mt-5 rounded-lg border border-amber-300 bg-amber-50 p-4">
      <div className="flex items-start gap-3">
        <MailWarning className="mt-1 h-7 w-7 flex-none text-amber-700" aria-hidden />
        <div>
          <p className="text-sm font-extrabold uppercase tracking-wide text-amber-800">
            Clear notification example
          </p>
          <h3 className="mt-1 text-xl font-extrabold text-amber-950">
            Action needed: Please complete your preparation checklist before Tuesday.
          </h3>
          <p className="mt-2 font-semibold text-amber-950">
            This is clearer than "You have a new message" because Marcel knows what to do.
          </p>
        </div>
      </div>
    </div>
  );
}

function SelectionList({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="mt-6">
      <h3 className="text-lg font-extrabold text-slate-950">{title}</h3>
      <div className="mt-3 grid gap-3 md:grid-cols-2">{children}</div>
    </div>
  );
}

function ModeButton({
  selected,
  title,
  text,
  onClick,
}: {
  selected: boolean;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`rounded-lg border p-4 text-left shadow-sm ${
        selected ? "border-emerald-700 bg-emerald-50" : "border-slate-200 bg-white"
      }`}
    >
      <span className="block text-lg font-extrabold text-slate-950">{title}</span>
      <span className="mt-1 block font-semibold text-slate-600">{text}</span>
    </button>
  );
}

function ChoiceButton({
  selected,
  title,
  text,
  onClick,
}: {
  selected: boolean;
  title: string;
  text: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-center justify-between gap-4 rounded-lg border p-4 text-left shadow-sm ${
        selected ? "border-emerald-700 bg-emerald-50" : "border-slate-200 bg-white"
      }`}
    >
      <span>
        <span className="block text-lg font-extrabold">{title}</span>
        <span className="mt-1 block font-semibold text-slate-600">{text}</span>
      </span>
      {selected && <CheckCircle2 className="h-6 w-6 flex-none text-emerald-700" aria-hidden />}
    </button>
  );
}

function ChoicePanel({
  selected,
  onClick,
  title,
  description,
  icon,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  description?: string;
  icon: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex min-h-20 items-center justify-between gap-4 rounded-lg border p-4 text-left shadow-sm transition ${
        selected
          ? "border-emerald-700 bg-emerald-50"
          : "border-slate-200 bg-white hover:border-emerald-600"
      }`}
    >
      <span className="flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-lg bg-emerald-50 text-emerald-700">
          {icon}
        </span>
        <span>
          <span className="block text-lg font-extrabold">{title}</span>
          {description ? (
            <span className="mt-1 block font-semibold text-slate-600">{description}</span>
          ) : null}
        </span>
      </span>
      {selected && <CheckCircle2 className="h-6 w-6 text-emerald-700" aria-hidden />}
    </button>
  );
}

function ExplanationCard({ term, explanation }: { term: string; explanation: string }) {
  return (
    <div className="rounded-lg border border-emerald-900/10 bg-emerald-50 p-4">
      <p className="text-sm font-extrabold uppercase tracking-wide text-emerald-800">
        Difficult word
      </p>
      <h3 className="mt-1 text-xl font-extrabold text-emerald-950">{term}</h3>
      <p className="mt-2 text-lg font-semibold text-slate-800">{explanation}</p>
    </div>
  );
}

function Card({ children }: { children: React.ReactNode }) {
  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
      {children}
    </section>
  );
}

function SectionHeading({
  icon: Icon,
  title,
  text,
  compact = false,
}: {
  icon: LucideIcon;
  title: string;
  text: string;
  compact?: boolean;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
      <span className="flex h-12 w-12 flex-none items-center justify-center rounded-lg bg-emerald-50 text-emerald-800">
        <Icon className="h-7 w-7" aria-hidden />
      </span>
      <div>
        <h1 className={`${compact ? "text-2xl" : "text-3xl"} font-extrabold text-emerald-950`}>
          {title}
        </h1>
        <p className="mt-2 text-lg text-slate-700">{text}</p>
      </div>
    </div>
  );
}

function TextField({
  label,
  value,
  onChange,
  helper,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  helper?: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-extrabold text-slate-700">{label}</span>
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="mt-2 h-14 w-full rounded-lg border border-slate-300 px-3 text-lg font-bold outline-none focus:border-emerald-700"
      />
      {helper ? (
        <span className="mt-1 block text-sm font-semibold text-slate-500">{helper}</span>
      ) : null}
    </label>
  );
}

function TextArea({
  label,
  value,
  onChange,
  helper,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  helper: string;
}) {
  return (
    <label className="block">
      <span className="text-sm font-extrabold text-slate-700">{label}</span>
      <textarea
        value={value}
        onChange={(event) => onChange(event.target.value)}
        rows={4}
        className="mt-2 w-full resize-none rounded-lg border border-slate-300 px-3 py-3 text-lg font-semibold outline-none focus:border-emerald-700"
      />
      <span className="mt-1 block text-sm font-semibold text-slate-500">{helper}</span>
    </label>
  );
}

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
      <p className="text-sm font-bold text-slate-600">{label}</p>
      <p className="mt-1 text-xl font-extrabold text-slate-950">{value}</p>
    </div>
  );
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-lg border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
      <span className="font-bold text-slate-600">{label}</span>
      <span className="text-lg font-extrabold text-slate-950">{value}</span>
    </div>
  );
}

function ZasLogo() {
  return (
    <span className="flex h-12 w-16 flex-none items-center justify-center rounded-[45%] bg-[linear-gradient(135deg,#76c8b5,#0f6f5d)] text-lg font-black tracking-tight text-white shadow-sm">
      ZAS
    </span>
  );
}

function HeaderButton({
  icon: Icon,
  children,
  onClick,
}: {
  icon: LucideIcon;
  children: React.ReactNode;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="hidden min-h-11 items-center justify-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-extrabold text-emerald-950 shadow-sm transition hover:border-emerald-700 hover:bg-emerald-50 sm:inline-flex"
    >
      <Icon className="h-5 w-5" aria-hidden />
      {children}
    </button>
  );
}

function Badge({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-lg bg-emerald-100 px-3 py-2 text-sm font-extrabold text-emerald-900">
      <Icon className="h-4 w-4" aria-hidden />
      {children}
    </span>
  );
}

function ActionButton({
  icon: Icon,
  children,
  onClick,
  variant = "primary",
}: {
  icon: LucideIcon;
  children: React.ReactNode;
  onClick: () => void;
  variant?: "primary" | "secondary";
}) {
  const styles = {
    primary: "bg-emerald-700 text-white hover:bg-emerald-800",
    secondary:
      "border border-slate-300 bg-white text-emerald-950 hover:border-emerald-700 hover:bg-emerald-50",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-lg px-5 py-3 text-base font-extrabold shadow-sm transition ${styles[variant]}`}
    >
      <Icon className="h-5 w-5" aria-hidden />
      <span>{children}</span>
    </button>
  );
}

function getStepLabel(step: number) {
  if (step === 1) return "General information";
  if (step === 2) return "Department";
  if (step === 3) return "Campus";
  if (step === 4) return "Date or doctor";
  if (step === 5) return "Information for the doctor";
  if (step === 6) return "Preparation";
  if (step === 7) return "Checklist";
  return "Confirmation";
}
