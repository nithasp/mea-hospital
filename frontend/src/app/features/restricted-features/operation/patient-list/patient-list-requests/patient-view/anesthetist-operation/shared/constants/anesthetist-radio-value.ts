import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";

export const GENDER_DATA: IRadio[] = [
	{
		value: "Yes",
		label: "Yes"
	},
	{
		value: "No",
		label: "No"
	}
];
export const APP_ROLE_STATUS: Array<IRadio> = [
	{ value: "Ward", label: "Ward" },
	{ value: "OR", label: "OR" },
	{ value: "OPD", label: "OPD" },
	{ value: "RPX", label: "RPX" },
	{ value: "Other", label: "Other" }
];
export const PSYCHOLOGICAL_STATUS: Array<IRadio> = [
	{ value: "Calm", label: "Calm" },
	{ value: "Anoxious", label: "Anoxious" },
	{ value: "Depressed", label: "Depressed" },
	{ value: "Confused", label: "Confused" },
	{ value: "Other", label: "Other" }
];
export const MOCK_SELECT_OPTIONS: Array<AutoCompleteOption<any>> = [
	{
		id: 1,
		value: "Lorem ipsum dolor sit amet consectetur, adipisicing elit Eaque libero",
		data: null
	},
	{
		id: 2,
		value: "test 2",
		data: null
	},
	{
		id: 3,
		value: "test 3",
		data: null
	},
	{
		id: 4,
		value: "test 4",
		data: null
	},
	{
		id: 5,
		value: "test 5",
		data: null
	},
	{
		id: 6,
		value: "test 6",
		data: null
	},
	{
		id: 7,
		value: "test 7",
		data: null
	},
	{
		id: 8,
		value: "test 8",
		data: null
	}
];
export const YES_NO_CHOICES: IRadio[] = [
	{
		value: true,
		label: "Yes"
	},
	{
		value: false,
		label: "No"
	}
];
export const NO_CHOICE: IRadio[] = [
	{
		value: false,
		label: "No"
	}
];
export const NONE_CHOICE: IRadio[] = [
	{
		value: false,
		label: "None"
	}
];
export const GRADE_CHOICES: IRadio[] = [
	{
		value: "1",
		label: "1"
	},
	{
		value: "2",
		label: "2"
	},
	{
		value: "3",
		label: "3"
	},
	{
		value: "4",
		label: "4"
	}
];
export const THYROMENTAL_DISTANCE: IRadio[] = [
	{
		value: true,
		label: "> 6 cm"
	},
	{
		value: false,
		label: "< 6 cm"
	}
];
export const MOUTH_OPENING: IRadio[] = [
	{
		value: true,
		label: "> 3 cm"
	},
	{
		value: false,
		label: "< 3 cm"
	}
];
export const ARTIFICIAL_AIRWAY: IRadio[] = [
	{
		value: "ET tube",
		label: "ET tube"
	},
	{
		value: "Tracheostomy",
		label: "Tracheostomy"
	},
	{
		value: "Other",
		label: "Other"
	}
];
export const DENTAL: IRadio[] = [
	{
		value: "Good",
		label: "Good"
	},
	{
		value: "Poor",
		label: "Poor"
	},
	{
		value: "Denture",
		label: "Denture"
	},
	{
		value: "Implant",
		label: "Implant"
	},
	{
		value: "Bridge",
		label: "Bridge"
	}
];
export const INFORMED_CONSENT: IRadio[] = [
	{
		value: "Completed",
		label: "Completed"
	},
	{
		value: "Other",
		label: "Other"
	}
];
export const ASA_PHYSICAL_STATUS: IRadio[] = [
	{
		value: "1",
		label: "1"
	},
	{
		value: "2",
		label: "2"
	},
	{
		value: "3",
		label: "3"
	},
	{
		value: "4",
		label: "4"
	},
	{
		value: "5",
		label: "5"
	},
	{
		value: "6",
		label: "6"
	},
	{
		value: "1E",
		label: "1E"
	},
	{
		value: "2E",
		label: "2E"
	},
	{
		value: "3E",
		label: "3E"
	},
	{
		value: "4E",
		label: "4E"
	},
	{
		value: "5E",
		label: "5E"
	},
	{
		value: "6E",
		label: "6E"
	}
];
export const PLAN_OF_POST_OPERATIVE_CARE: IRadio[] = [
	{
		value: "Ward",
		label: "Ward"
	},
	{
		value: "ICU",
		label: "ICU"
	},
	{
		value: "Other",
		label: "Other"
	}
];

export const BREATHING_STATUS: IRadio[] = [
	{
		value: "Spontaneous breathing",
		label: "Spontaneous breathing"
	},
	{
		value: "Assisted / Controlled ventilation",
		label: "Assisted / Controlled ventilation"
	}
];

export const TYPE_OF_ANESTHESIA_POST_OPERATION: IRadio[] = [
	{
		value: "GA",
		label: "GA"
	},
	{
		value: "RA",
		label: "RA"
	},
	{
		value: "",
		label: "GA-template"
	},
	{
		value: "",
		label: "RA-template"
	},
	{
		value: "",
		label: "RA-template-detail"
	},
	{
		value: "MAC",
		label: "MAC"
	},
	{
		value: "Combined GA + RA",
		label: "Combined GA + RA"
	},
	{
		value: "Other",
		label: ""
	}
];

export const TYPE_OF_ANESTHESIA_INTRA_OPERATION: IRadio[] = [
	{
		value: "GA",
		label: "GA",
		checked: false
	},
	{
		value: "RA",
		label: "RA",
		checked: false
	},
	{
		value: "RA",
		label: "RA-template-detail"
	},
	{
		value: "MAC",
		label: "MAC",
		checked: false
	},
	{
		value: "Combined",
		label: "Combined GA + RA",
		checked: false
	},
	{
		value: "Other",
		label: "",
		checked: false
	}
];

export const POST_ANESTHESIA_VISIT_TYPE: IRadio[] = [
	{
		value: "No anesthetic complication",
		label: "No anesthetic complication"
	},
	{
		value: "Complication",
		label: "Complication"
	}
];

export const EFFECT_DATA: IRadio[] = [
	{
		value: "Anxious",
		label: "1 = Anxious",
		checked: false
	},
	{
		value: "Calm",
		label: "2 = Calm",
		checked: false
	},
	{
		value: "Drowsy",
		label: "3 = Drowsy",
		checked: false
	},
	{
		value: "Coma",
		label: "4 = Coma",
		checked: false
	}
];

export const INTUBATION_TYPE_DATA: IRadio[] = [
	{
		value: "Awake",
		label: "Awake intubation",
		checked: false
	},
	{
		value: "Inhalation",
		label: "Inhalation intubation ",
		checked: false
	},
	{
		value: "Repid",
		label: "Repid sequence",
		checked: false
	},
	{
		value: "Depol",
		label: "Depol / Non-depol",
		checked: false
	},
	{
		value: "Already",
		label: "Already intubation ",
		checked: false
	}
];

export const AIR_WAY_TYPE_DATA: IRadio[] = [
	{
		value: "Extubation",
		label: "Extubation",
		checked: false
	},
	{
		value: "Transfer",
		label: "Transfer ",
		checked: false
	}
];

export const AIR_WAY_DATA: IRadio[] = [
	{
		value: "airway",
		label: "Oral airway",
		checked: false
	},
	{
		value: "ET",
		label: "ET tube",
		checked: false
	},
	{
		value: "Other",
		label: "Other",
		checked: false
	}
];

export const TRACH_DATA: IRadio[] = [
	{
		value: "Trach",
		label: "Trach. tube",
		checked: false
	},
	{
		value: "LMA",
		label: "LMA",
		checked: false
	}
];
