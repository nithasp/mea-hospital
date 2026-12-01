/* eslint-disable prettier/prettier */
export const FORBIDDEN_ROUTE = "forbidden";
export const FORBIDDEN_URL = `/${FORBIDDEN_ROUTE}`;

export const MAIN_MENU_ROUTES = {
	generalAdmin: "general-admin",
	corpSetup: "corp-setup",
	userManagement: "user-management",
	staffManagement: "staff-management",
	facilityResource: "facility-resource",
	registration: "registration",
	patientReview: "patient-review",
	// opd: "opd",
	doctorOpd: "doctor-opd",
	nurseOpd: "nurse-opd",
	patientRelations: "patient-relations",
	appointment: "appointment",
	selectInstitution: "select-institution",
	radiology: "radiology",
	queue: "queue",
	lab: "lab",
	corporateManagement: "corporate-management",
	patientReferral: "patient-referral",
	socialWork: "social-work",
	requisition: "requisition",
	healthPromotion: "health-promotion",
	setting: "setting",
	payerType: "payer-type",
	operation: "operation",
	wardSetup: "ward-setup",
	admissionCenter: "admission-center",
	ipdNurse: "ipd-nurse",
	ipdDoctor: "ipd-doctor",
	pharmacy: "pharmacy",
	billing: "billing",
	report: "report",
	inventoryMaster: "inventory-master",
	nutritionMeal: "nutrition-meal",
	inventory: "inventory",
  procurement: "procurement",
  checkUp: "check-up",
  oneStopService: "one-stop-service"
};

export const AUTH_ROUTES = {
	login: "login",
	patientLogin: "patient-login",
	forgotPassword: "forgot-password",
	createPassword: "create-password"
};

export const MAIN_MENUS_KEYS = {
	generalAdmin: "General Admin",
	corpSetup: "Corp Setup",
	staffManagement: "Staff Management",
	userManagement: "User Management",
	facilityResource: "Facility Resource",
	registration: "Registration",
	patientReview: "Patient Review",
	// opd: "OPD",
	nurseOpd: "OPD Nurse",
	doctorOpd: "OPD Doctor",
	patientRelations: "Patient Relations",
	appointment: "Appointment",
	radiology: "Radiology",
	queue: "Queue Management",
	lab: "Lab",
	corporateManagement: "Corp. Management",
	patientReferral: "Patient Referral",
	socialWork: "Social Work",
	requisition: "Requisition",
	healthPromotion: "Health Promotion",
	setting: "Setting",
	payerType: "Payer Type",
	operation: "Operation Room",
	wardSetup: "Ward Setup",
	admissionCenter: "Admission Center",
	ipdNurse: "IPD Nurse",
	ipdDoctor: "IPD Doctor",
	pharmacy: "Pharmacy",
	billing: "Billing",
	report: "Report",
	inventoryMaster: "Inventory Master",
	nutritionMeal: "Nutrition & Meal",
	inventory: "Inventory",
  procurement: "Procurement",
  checkUp: "Check Up",
  oneStopService: "One Stop Service"
};

export const SUB_MENU_ROUTES = {
	// NOTE: for /registration
	employeeList: "EmployeeList",

	// NOTE: for /patient review
	patientReviewPatientList: "patient-list",

	// NOTE: for /patient-referral
	patientReferralList: "referral-list",
	patientReferralReport: "patient-report",

	// NOTE: for /social-work
	accidentReferralList: "accident-referral-list",
	socialWorkRegistration: "social-work-registration",
	socialWorkConsultingServices: "social-work-consulting-services",
	socialWorkReport: "social-work-report",

	// NOTE: for /requisition
	requisitionList: "list",
	requisitionReport: "requisition-report",

	// NOTE: for /health-promotion
	competitionsManagement: "competitions",
	healthLibrary: "health-library",
	healthReward: "health-reward",
	newsAndAnnouncement: "news-and-announcement",
	communityReport: "community-report",
	meaChatBot: "mea-chat-bot",
	healthcareCenterDashboard: "healthcare-center-dashboard",
	healthcareCenterSetting: "healthcare-center-setting",
	healthTeam: "health-team",

	// NOTE: for /setting
	hospitalInformation: "hospital-information",
	hospitalType: "hospital-type",
	medicalRights: "medical-rights",
	device: "device",
	medicalTreatmentRights: "medical-treatment-rights",
	documentSigner: "document-signer",
	holiday: "holiday",
	timeoutConfiguration: "timeoutConfiguration",
	announcement: "announcement",
	roomType: "room-type",

	// Payer Type
	PAY_GOVERNMENT_MANAGEMENT: "government-management",
	PAY_SELF_PAT_MANAGEMENT: "self-pay-management",
	PAY_INSURANCE_MANAGEMENT: "insurance-management",
	PAY_COMPANY_CONTRACT_MANAGEMENT: "company-contract-management",

	OPERATION_PATIENT_LIST: "patient-list",
	OPERATION_OR_LIST: "or-list",

	// Ward Setup
	WARD_SETUP_WARD: "ward",
	WARD_SETUP_IN_PATIENT_ROOM: "in-patient-room",
	WARD_SETUP_BED: "bed",

	//Admission Center
	admissionCenterRequest: "request",
	admissionCenterBedOverview: "bed-overview",

	scheduleMaster: "schedule-master",
	appointmentMagangement: "appointment-management",

	opdNursePatientList: "patient-list",
	opdDoctorPatientList: "patient-list",

	ipdNursePatientList: "patient-list",
	ipdDoctorPatientList: "patient-list",

	//Pharmacy
	pharmacyDashboard: "dashboard",
	opdPharmacy: "opd-pharmacy",
	ipdPharmacy: "ipd-Pharmacy",

	//Billing
	opdBilling: "opd-billing",
	ipdBilling: "ipd-billing",
	invoiceManagement: "invoice-management",
	payorBilling: "payor-billing",

	//Report
	reportDownloadedReports: "downloaded-reports",
	reportRegistration: "registration",
	reportAppointment: "appointment",
	reportOPD: "opd",
	reportIPD: "ipd",
	reportADT: "adt",
	reportOpdIpd: "opd-ipd",

	inventoryMasterInventoryItems: "inventory-items",
	inventoryMasterStockOverview: "stock-overview",
	inventoryMasterSupplierManagement: "supplier-management",
	inventoryMasterApprovalCommittee: "approval-committee",
	inventoryMasterOtherSetup: "other-setup",

	//Corp. Management
	catalog: "catalog",
	incomeType: "income-type",
	patientBillingCode: "patient-billing-code",
	drugInteraction: "drug-interaction",
	pharmacyCatalog: "pharmacy-catalog",
	labCatalog: "lab-catalog",
	radiologyCatalog: "radiology-catalog",
	serviceCatalog: "service-catalog",
	supplyCatalog: "supply-catalog",
	nutritionMealCatalog: "nutrition-meal-catalog",
  medicalPackageCatalog: "medical-package-catalog",

	nutritionMealPrepareAndServe: "prepare-serve-meal",
	nutritionMealRawMaterialExpense: "raw-material-expense",

	inventoryStockBalance: "stock-balance",
	inventoryPurchaseRequest: "purchase-request",
	inventoryWaitingReceive: "waiting-receive",
	inventoryTransferStockIn: "transfer-stock-in",
	inventoryTransferStockOut: "transfer-stock-out",
	inventoryAdjustStock: "adjust-stock",
	inventoryManualReceive: "manual-receive",
	inventoryManualDispatch: "manual-dispatch",
  inventoryStockTransaction: "stock-transaction",
  inventoryPOReceive: "po-receive",

  procurementIncomingPR: "incoming-pr",
  procurementPOList: "po-list",
  patientList: "patient-list",
  projectSetup: "project-setup",

  //One Stop Service
  oneStopServicePatientList: "patient-list"
};

export const SUB_MENU_OPTIONS = {
	HOLIDAY: "Holiday",
	TIMEOUT_CONFIG: "Timeout Configuration",
	ANNOUNCEMENT: "Announcement",
	COMPANY: "Company",
	HOSPITAL: "Hospital",
	CLINIC: "Clinic",
	DEPARTMENT: "Department",
	SEED_CONFIGURATION: "Seed Configuration",
	DOCTOR: "Doctor",
	NURSE: "Nurse",
	OTHER_MEDICAL_STAFF: "Other Medical Staff",
	NON_MEDICAL_STAFF: "Non Medical Staff",

	APP_ROLE: "Roles",
	TEAM: "Teams", // TODO: need to update title when roles api available
	TEAM_ROLE_ASSOCIATION: "Team Role Association",
	OA_ACCESS: "Operational Area Access", // TODO: need to update title when roles api available
	APP_USERS: "Users",

	HOSPITAL_ROOM: "Hospital Room",
	STATION_MANAGEMENT: "Station Management",
	EQUIPMENT_MANAGEMENT: "Equipment Management",

	PATIENT_LIST: "Patient List",
	MEDICAL_RECORD_MGMT: "Medical Record Mgmt",
	EMPLOYEE_LIST: "Employee List",

	REQUEST_MEDICAL_RECORD_FORM: "Request Medical Record Form",

	CONTENT_LIST: "Content",
	HOSPITAL_INFO: "Hospital Information",
	PHARMA_CATALOG: "Pharmacy & Supply",
	RADIOLOGY_CATALOG: "Radiology",
	LAB_CATALOG: "Lab",
	MEAL_CATALOG: "Meal",
	SERVICE_CATALOG: "Service",
	MEDICAL_PACKAGE: "Medical Package",

	SCHEDULE_MASTER: "Schedule Master",
	SCHEDULE_MASTER_ADMIN: "Schedule Master Admin",
	PATIENT: "Patient",

	RADIOLOGY_LIST: "Radiology List",

	// patientReferral
	REFERRAL_LIST: "Referral List",
	REFERRAL_REPORT: "Referral Report",

	// socialWork
	ACCIDENT_REFERRAL_LIST: "Accident Referral List",
	SOCIAL_WORK_REGISTRATION: "Social Work Registration",
	SOCIAL_WORK_CONSULTING_SERVICES: "Social Work Consulting Services",
	SOCIAL_WORK_REPORT: "Social Work Report",

	// requisition
	REQUISITION_LIST: "Requisition List",
	REQUISITION_REPORT: "Requisition Report",

	// healthPromotion
	COMPETITIONS_MANAGEMENT: "Competitions Management",
	HEALTH_LIBRARY: "Health Library",
	HEALTH_REWARD: "Health Reward",
	NEWS_AND_ANNOUNCEMENT: "News Announcement",
	COMMUNITY_REPORT: "Community Report",
	MEA_CHAT_BOT: "MEA Chat Bot",
	HEALTHCARE_CENTER_DASHBOARD: "Healthcare Center Dashboard",
	HEALTHCARE_CENTER_SETTING: "Healthcare Center Setting",
	HEALTH_TEAM: "Health Team",

	// setting
	HOSPITAL_INFORMATION: "Hospital Information Setting",
	MEDICAL_TREATMENT_RIGHTS: "Medical Treatment Rights",
	DOCUMENT_SIGNER: "Document Signer",
	HOSPITAL_TYPE: "Hospital Type",
	MEDICAL_RIGHTS: "Medical Rights",
	DEVICE: "Device",
	ROOM_TYPE: "Room Type",

	LAB_LIST: "Lab Request",
	LAB_REPORT: "Lab Report",
	REPORT_ENTRY: "Report Entry",
	BLOOD_BANK: "Blood Bank",
	BLOOD_STOCK: "Blood Stock",
	BLOOD_RESERVED: "Blood Reserved",
	BLOOD_DISPATCHED: "Blood Dispatched",

	INCOME_TYPE: "Income Type",

	QUEUE_SYSTEM: "Queue List",

	MEDICAL_CODE_LIST: "Medical Code List",
	MEDICAL_CODE: "Medical Code",
	CREATE_MEDICAL_CODE: "Create Medical Code",

	CORP_LAB_CATALOG: "Lab Catalog",
	CORP_LAB_ITEM: "Lab Item",
	CORP_LAB_GROUP: "Lab Group",
	CORP_RADIOLOGY_CATALOG: "Radiology Catalog",
	CORP_RADIOLOGY_ITEM: "Radiology Item",
	CORP_RADIOLOGY_GROUP: "Radiology Group",
	CORP_SERVICE_CATALOG: "Service Catalog",
	CORP_SERVICE_ITEM: "Service Item",
	CORP_SUPPLY_CATALOG: "Supply Catalog",
	CORP_SUPPLY_ITEM: "Supply Item",
	CORP_PHARMACY_CATALOG: "Pharmacy Catalog",
	CORP_PHARMACY_ITEM: "Pharmacy Item",
	CORP_PATIENT_BLLING_CODE: "Patient Billing Code",
	CORP_DRUG_INTERACTION: "Drug Interaction",
	CORP_NUTRITION_MEAL_CATALOG: "Nutrition & Meal Catalog",
	CORP_NUTRITION_MEAL_ITEM: "Nutrition Item",
	CORP_NUTRITION_MEAL_GROUP: "Nutrition Group",
  CORP_MEDICAL_PACKAGE_CATALOG: "Medical Package",

	CATALOG_MASTER: "Catalogs",

	// payerType
	PAY_GOVERNMENT_MANAGEMENT: "Government Management",
	PAY_SELF_PAT_MANAGEMENT: "Self Pay Management",
	PAY_INSURANCE_MANAGEMENT: "Insurance Management",
	PAY_COMPANY_CONTRACT_MANAGEMENT: "Company Contract Management",

	// Operation
	OPERATION_PATIENT_LIST: "Patient List",
	OPERATION_OR_LIST: "OR List",

	WARD_SETUP_WARD: "Ward",
	WARD_SETUP_IN_PATIENT_ROOM: "In-Patient Room",
	WARD_SETUP_BED: "Bed",

	//Admission Center
	ADMISSION_CENTER_ADMIT_REQUEST: "Admit Request",
	ADMISSION_CENTER_BED_OVERVIEW: "Bed Overview",

	APPOINTMENT_MANAGEMENT: "Apt.management",

	IPD_NURSE_PATIENT_LIST: "Patient Data",
	IPD_DOCTOR_PATIENT_LIST: "Patient Data",

	//Pharmacy
	PHARMACY_DASHBOARD: "Dashboard",
	OPD_PHARMACY: "OPD Pharmacy",
	IPD_PHARMACY: "IPD Pharmacy",

	// Billing
	OPD_BILLING: "OPD Billing",
	IPD_BILLING: "IPD Billing",
	INVOICE_MANAGEMENT: "Invoice Mng",
	PAYOR_BILLING: "Payor Billing",
	BILLING_DASHBOARD: "Dashboard",

	//Report
	REPORT_DOWNLOADED_REPORTS: "Downloaded Reports",
	REPORT_REGISTRATION: "Registration",
	REPORT_APPOINTMENT: "Appointment",
	REPORT_OPD: "OPD",
	REPORT_IPD: "IPD",
	REPORT_ADT: "ADT",
	REPORT_OPD_IPD: "OPD/IPD",

	INVENTORY_MASTER_INVENTORY_ITEMS: "Inventory Items",
	INVENTORY_MASTER_STOCK_OVERVIEW: "Stock Overview",
	INVENTORY_MASTER_SUPPLIER_MANAGEMENT: "Supplier Management",
	INVENTORY_MASTER_APPROVAL_COMMITTEE: "Approval Committee",
	INVENTORY_MASTER_OTHER_STEUP: "Other Set-up",

	NUTRITION_MEAL_PREPARE_AND_SERVE: "Prepare & Serve Meal",
	NUTRITION_MEAL_RAW_MATERIAL_EXPENSE: "Raw material expense",

	INVENTORY_STOCK_BALANCE: "Stock Balance",
	INVENTORY_PURCHASE_REQUEST: "Purchase Request",
	INVENTORY_WAITING_RECEIVE: "Waiting Receive",
	INVENTORY_TRANSFER_STOCK_IN: "TR Stock In",
	INVENTORY_TRANSFER_STOCK_OUT: "TR Stock Out",
	INVENTORY_ADJUST_STOCK: "Adjust Stock",
	INVENTORY_MANUAL_RECEIVE: "Manual Receive",
	INVENTORY_MANUAL_DISPATCH: "Manual Dispatch",
  INVENTORY_STOCK_TRANSACTION: "Stock Transaction",
  INVENTORY_PO_RECEIVE: "PO Receive",

  PROCUREMENT_INCOMING_PR: "Incoming PR",
  PROCUREMENT_PO_LIST: "PO List",

  CHECKUP_PATIENT_LIST: "Patient List",
  PROJECT_SETUP: "Project Setup"
};

export const SUB_MENU_KEYS = {
	[MAIN_MENUS_KEYS.generalAdmin]: {
		//TODO: CHANGE KEY
		HOLIDAY: MAIN_MENUS_KEYS.generalAdmin + "_" + SUB_MENU_OPTIONS.HOLIDAY,
		TIMEOUT_CONFIG: MAIN_MENUS_KEYS.generalAdmin + "_" + SUB_MENU_OPTIONS.TIMEOUT_CONFIG
	},
	[MAIN_MENUS_KEYS.patientReferral]: {
		REFERRAL_LIST: MAIN_MENUS_KEYS.patientReferral + "_" + SUB_MENU_OPTIONS.REFERRAL_LIST,
		REFERRAL_REPORT: MAIN_MENUS_KEYS.patientReferral + "_" + SUB_MENU_OPTIONS.REFERRAL_REPORT
	},
	[MAIN_MENUS_KEYS.socialWork]: {
		ACCIDENT_REFERRAL_LIST: MAIN_MENUS_KEYS.socialWork + "_" + SUB_MENU_OPTIONS.ACCIDENT_REFERRAL_LIST,
		SOCIAL_WORK_REGISTRATION: MAIN_MENUS_KEYS.socialWork + "_" + SUB_MENU_OPTIONS.SOCIAL_WORK_REGISTRATION,
		SOCIAL_WORK_CONSULTING_SERVICES:
			MAIN_MENUS_KEYS.socialWork + "_" + SUB_MENU_OPTIONS.SOCIAL_WORK_CONSULTING_SERVICES,
		SOCIAL_WORK_REPORT: MAIN_MENUS_KEYS.socialWork + "_" + SUB_MENU_OPTIONS.SOCIAL_WORK_REPORT
	},
	[MAIN_MENUS_KEYS.requisition]: {
		REQUISITION: MAIN_MENUS_KEYS.requisition + "_" + SUB_MENU_OPTIONS.REQUISITION_LIST,
		REQUISITION_REPORT: MAIN_MENUS_KEYS.requisition + "_" + SUB_MENU_OPTIONS.REQUISITION_REPORT
	},
	[MAIN_MENUS_KEYS.healthPromotion]: {
		COMPETITIONS_MANAGEMENT: MAIN_MENUS_KEYS.healthPromotion + "_" + SUB_MENU_OPTIONS.COMPETITIONS_MANAGEMENT,
		HEALTH_LIBRARY: MAIN_MENUS_KEYS.healthPromotion + "_" + SUB_MENU_OPTIONS.HEALTH_LIBRARY,
		HEALTH_REWARD: MAIN_MENUS_KEYS.healthPromotion + "_" + SUB_MENU_OPTIONS.HEALTH_REWARD,
		NEWS_AND_ANNOUNCEMENT: MAIN_MENUS_KEYS.healthPromotion + "_" + SUB_MENU_OPTIONS.NEWS_AND_ANNOUNCEMENT,
		COMMUNITY_REPORT: MAIN_MENUS_KEYS.healthPromotion + "_" + SUB_MENU_OPTIONS.COMMUNITY_REPORT,
		MEA_CHAT_BOT: MAIN_MENUS_KEYS.healthPromotion + "_" + SUB_MENU_OPTIONS.MEA_CHAT_BOT,
		HEALTHCARE_CENTER_DASHBOARD: MAIN_MENUS_KEYS.healthPromotion + "_" + SUB_MENU_OPTIONS.HEALTHCARE_CENTER_DASHBOARD,
		HEALTHCARE_CENTER_SETTING: MAIN_MENUS_KEYS.healthPromotion + "_" + SUB_MENU_OPTIONS.HEALTHCARE_CENTER_SETTING,
		HEALTH_TEAM: MAIN_MENUS_KEYS.healthPromotion + "_" + SUB_MENU_OPTIONS.HEALTH_TEAM
	},
	[MAIN_MENUS_KEYS.setting]: {
		HOSPITAL_INFORMATION: MAIN_MENUS_KEYS.setting + "_" + SUB_MENU_OPTIONS.HOSPITAL_INFORMATION,
		HOSPITAL_TYPE: MAIN_MENUS_KEYS.setting + "_" + SUB_MENU_OPTIONS.HOSPITAL_TYPE,
		DEVICE: MAIN_MENUS_KEYS.setting + "_" + SUB_MENU_OPTIONS.DEVICE,
		MEDICAL_RIGHTS: MAIN_MENUS_KEYS.setting + "_" + SUB_MENU_OPTIONS.MEDICAL_RIGHTS,
		MEDICAL_TREATMENT_RIGHTS: MAIN_MENUS_KEYS.setting + "_" + SUB_MENU_OPTIONS.MEDICAL_TREATMENT_RIGHTS,
		DOCUMENT_SIGNER: MAIN_MENUS_KEYS.setting + "_" + SUB_MENU_OPTIONS.DOCUMENT_SIGNER,
		ROOM_TYPE: MAIN_MENUS_KEYS.setting + "_" + SUB_MENU_OPTIONS.ROOM_TYPE
	},
	[MAIN_MENUS_KEYS.corpSetup]: {
		COMPANY: MAIN_MENUS_KEYS.corpSetup + "_" + SUB_MENU_OPTIONS.COMPANY,
		HOSPITAL: MAIN_MENUS_KEYS.corpSetup + "_" + SUB_MENU_OPTIONS.HOSPITAL,
		CLINIC: MAIN_MENUS_KEYS.corpSetup + "_" + SUB_MENU_OPTIONS.CLINIC,
		DEPARTMENT: MAIN_MENUS_KEYS.corpSetup + "_" + SUB_MENU_OPTIONS.DEPARTMENT,
		SEED_CONFIGURATION: MAIN_MENUS_KEYS.corpSetup + "_" + SUB_MENU_OPTIONS.SEED_CONFIGURATION
	},
	[MAIN_MENUS_KEYS.staffManagement]: {
		DOCTOR: MAIN_MENUS_KEYS.staffManagement + "_" + SUB_MENU_OPTIONS.DOCTOR,
		NURSE: MAIN_MENUS_KEYS.staffManagement + "_" + SUB_MENU_OPTIONS.NURSE,
		OTHER_MEDICAL_STAFF: MAIN_MENUS_KEYS.staffManagement + "_" + SUB_MENU_OPTIONS.OTHER_MEDICAL_STAFF,
		NON_MEDICAL_STAFF: MAIN_MENUS_KEYS.staffManagement + "_" + SUB_MENU_OPTIONS.NON_MEDICAL_STAFF
	},
	[MAIN_MENUS_KEYS.userManagement]: {
		APP_USERS: MAIN_MENUS_KEYS.userManagement + "_" + SUB_MENU_OPTIONS.APP_USERS,
		TEAM: MAIN_MENUS_KEYS.userManagement + "_" + SUB_MENU_OPTIONS.TEAM,
		APP_ROLE: MAIN_MENUS_KEYS.userManagement + "_" + SUB_MENU_OPTIONS.APP_ROLE
	},
	[MAIN_MENUS_KEYS.facilityResource]: {
		HOSPITAL_ROOM: MAIN_MENUS_KEYS.facilityResource + "_" + SUB_MENU_OPTIONS.HOSPITAL_ROOM,
		STATION_MANAGEMENT: MAIN_MENUS_KEYS.facilityResource + "_" + SUB_MENU_OPTIONS.STATION_MANAGEMENT,
		EQUIPMENT_MANAGEMENT: MAIN_MENUS_KEYS.facilityResource + "_" + SUB_MENU_OPTIONS.EQUIPMENT_MANAGEMENT
	},
	[MAIN_MENUS_KEYS.registration]: {
		PATIENT_LIST: MAIN_MENUS_KEYS.registration + "_" + SUB_MENU_OPTIONS.PATIENT_LIST,
		MEDICAL_RECORD_MGMT: MAIN_MENUS_KEYS.registration + "_" + SUB_MENU_OPTIONS.MEDICAL_RECORD_MGMT,
		EMPLOYEE_LIST: MAIN_MENUS_KEYS.registration + "_" + SUB_MENU_OPTIONS.EMPLOYEE_LIST
	},
	[MAIN_MENUS_KEYS.patientReview]: {
		PATIENT_LIST: MAIN_MENUS_KEYS.patientReview + "_" + SUB_MENU_OPTIONS.PATIENT_LIST
	},
	[MAIN_MENUS_KEYS.patientRelations]: {
		CONTENT_LIST: MAIN_MENUS_KEYS.patientRelations + "_" + SUB_MENU_OPTIONS.CONTENT_LIST,
		HOSPITAL_INFO: MAIN_MENUS_KEYS.patientRelations + "_" + SUB_MENU_OPTIONS.HOSPITAL_INFO,
		PHARMA_CATALOG: MAIN_MENUS_KEYS.patientRelations + "_" + SUB_MENU_OPTIONS.PHARMA_CATALOG,
		RADIOLOGY_CATALOG: MAIN_MENUS_KEYS.patientRelations + "_" + SUB_MENU_OPTIONS.RADIOLOGY_CATALOG,
		LAB_CATALOG: MAIN_MENUS_KEYS.patientRelations + "_" + SUB_MENU_OPTIONS.LAB_CATALOG,
		MEAL_CATALOG: MAIN_MENUS_KEYS.patientRelations + "_" + SUB_MENU_OPTIONS.MEAL_CATALOG,
		SERVICE_CATALOG: MAIN_MENUS_KEYS.patientRelations + "_" + SUB_MENU_OPTIONS.SERVICE_CATALOG,
		MEDICAL_PACKAGE: MAIN_MENUS_KEYS.patientRelations + "_" + SUB_MENU_OPTIONS.MEDICAL_PACKAGE
	},
	[MAIN_MENUS_KEYS.nurseOpd]: {
		PATIENT_LIST: MAIN_MENUS_KEYS.nurseOpd + "_" + SUB_MENU_OPTIONS.PATIENT_LIST
	},
	[MAIN_MENUS_KEYS.doctorOpd]: {
		PATIENT_LIST: MAIN_MENUS_KEYS.doctorOpd + "_" + SUB_MENU_OPTIONS.PATIENT_LIST
	},
	[MAIN_MENUS_KEYS.appointment]: {
		SCHEDULE_MASTER: MAIN_MENUS_KEYS.appointment + "_" + SUB_MENU_OPTIONS.SCHEDULE_MASTER,
		APPOINTMENT_MANAGEMENT: MAIN_MENUS_KEYS.appointment + "_" + SUB_MENU_OPTIONS.APPOINTMENT_MANAGEMENT
	},
	[MAIN_MENUS_KEYS.radiology]: {
		RADIOLOGY_LIST: MAIN_MENUS_KEYS.radiology + "_" + SUB_MENU_OPTIONS.RADIOLOGY_LIST,
		REPORT_ENTRY: MAIN_MENUS_KEYS.radiology + "_" + SUB_MENU_OPTIONS.REPORT_ENTRY
	},
	[MAIN_MENUS_KEYS.queue]: {
		QUEUE_SYSTEM: MAIN_MENUS_KEYS.queue + "_" + SUB_MENU_OPTIONS.QUEUE_SYSTEM
	},
	[MAIN_MENUS_KEYS.lab]: {
		LAB_LIST: MAIN_MENUS_KEYS.lab + "_" + SUB_MENU_OPTIONS.LAB_LIST,
		LAB_REPORT: MAIN_MENUS_KEYS.lab + "_" + SUB_MENU_OPTIONS.LAB_REPORT,
		BLOOD_BANK: MAIN_MENUS_KEYS.lab + "_" + SUB_MENU_OPTIONS.BLOOD_BANK,
		BLOOD_STOCK: MAIN_MENUS_KEYS.lab + "_" + SUB_MENU_OPTIONS.BLOOD_STOCK,
		BLOOD_RESERVED: MAIN_MENUS_KEYS.lab + "_" + SUB_MENU_OPTIONS.BLOOD_RESERVED,
		BLOOD_DISPATCHED: MAIN_MENUS_KEYS.lab + "_" + SUB_MENU_OPTIONS.BLOOD_DISPATCHED
	},
	[MAIN_MENUS_KEYS.corporateManagement]: {
		INCOME_TYPE: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.INCOME_TYPE,
		MEDICAL_CODE_LIST: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.MEDICAL_CODE_LIST,
		MEDICAL_CODE: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.MEDICAL_CODE,
		CORP_LAB_CATALOG: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_LAB_CATALOG,
		CORP_LAB_ITEM: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_LAB_ITEM,
		CORP_LAB_GROUP: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_LAB_GROUP,
		CATALOG_MASTER: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CATALOG_MASTER,
		CORP_RADIOLOGY_CATALOG: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_RADIOLOGY_CATALOG,
		CORP_RADIOLOGY_ITEM: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_RADIOLOGY_ITEM,
		CORP_RADIOLOGY_GROUP: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_RADIOLOGY_GROUP,
		CORP_SERVICE_CATALOG: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_SERVICE_CATALOG,
		CORP_SERVICE_ITEM: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_SERVICE_ITEM,
		CORP_SUPPLY_CATALOG: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_SUPPLY_CATALOG,
		CORP_SUPPLY_ITEM: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_SUPPLY_ITEM,
		CORP_PHARMACY_CATALOG: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_PHARMACY_CATALOG,
		CORP_PHARMACY_ITEM: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_PHARMACY_ITEM,
		CORP_PATIENT_BILLING_CODE: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_PATIENT_BLLING_CODE,
		CORP_DRUG_INTERACTION: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_DRUG_INTERACTION,
		CORP_NUTRITION_MEAL_CATALOG:
			MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_NUTRITION_MEAL_CATALOG,
		CORP_NUTRITION_MEAL_ITEM: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_NUTRITION_MEAL_ITEM,
		CORP_NUTRITION_MEAL_GROUP: MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_NUTRITION_MEAL_GROUP,
    CORP_MEDICAL_PACKAGE_CATALOG:
			MAIN_MENUS_KEYS.corporateManagement + "_" + SUB_MENU_OPTIONS.CORP_MEDICAL_PACKAGE_CATALOG,
	},
	[MAIN_MENUS_KEYS.payerType]: {
		PAY_GOVERNMENT_MANAGEMENT: MAIN_MENUS_KEYS.payerType + "_" + SUB_MENU_OPTIONS.PAY_GOVERNMENT_MANAGEMENT,
		PAY_SELF_PAT_MANAGEMENT: MAIN_MENUS_KEYS.payerType + "_" + SUB_MENU_OPTIONS.PAY_SELF_PAT_MANAGEMENT,
		PAY_INSURANCE_MANAGEMENT: MAIN_MENUS_KEYS.payerType + "_" + SUB_MENU_OPTIONS.PAY_INSURANCE_MANAGEMENT,
		PAY_COMPANY_CONTRACT_MANAGEMENT: MAIN_MENUS_KEYS.payerType + "_" + SUB_MENU_OPTIONS.PAY_COMPANY_CONTRACT_MANAGEMENT
	},
	[MAIN_MENUS_KEYS.operation]: {
		PATIENT_LIST: MAIN_MENUS_KEYS.operation + "_" + SUB_MENU_OPTIONS.OPERATION_PATIENT_LIST,
		OR_LIST: MAIN_MENUS_KEYS.operation + "_" + SUB_MENU_OPTIONS.OPERATION_OR_LIST
	},
	[MAIN_MENUS_KEYS.wardSetup]: {
		WARD_SETUP_WARD: MAIN_MENUS_KEYS.wardSetup + "_" + SUB_MENU_OPTIONS.WARD_SETUP_WARD,
		WARD_SETUP_IN_PATIENT_ROOM: MAIN_MENUS_KEYS.wardSetup + "_" + SUB_MENU_OPTIONS.WARD_SETUP_IN_PATIENT_ROOM,
		WARD_SETUP_BED: MAIN_MENUS_KEYS.wardSetup + "_" + SUB_MENU_OPTIONS.WARD_SETUP_BED
	},
	[MAIN_MENUS_KEYS.admissionCenter]: {
		ADMIT_REQUEST: MAIN_MENUS_KEYS.admissionCenter + "_" + SUB_MENU_OPTIONS.ADMISSION_CENTER_ADMIT_REQUEST,
		BED_OVERVIEW: MAIN_MENUS_KEYS.admissionCenter + "_" + SUB_MENU_OPTIONS.ADMISSION_CENTER_BED_OVERVIEW
	},
	[MAIN_MENUS_KEYS.ipdNurse]: {
		PATIENT_LIST: MAIN_MENUS_KEYS.ipdNurse + "_" + SUB_MENU_OPTIONS.IPD_NURSE_PATIENT_LIST
	},
	[MAIN_MENUS_KEYS.ipdDoctor]: {
		PATIENT_LIST: MAIN_MENUS_KEYS.ipdDoctor + "_" + SUB_MENU_OPTIONS.IPD_DOCTOR_PATIENT_LIST
	},
	[MAIN_MENUS_KEYS.pharmacy]: {
		PHARMACY_DASHBOARD: MAIN_MENUS_KEYS.pharmacy + "_" + SUB_MENU_OPTIONS.PHARMACY_DASHBOARD,
		OPD_PHARMACY: MAIN_MENUS_KEYS.pharmacy + "_" + SUB_MENU_OPTIONS.OPD_PHARMACY
	},
	[MAIN_MENUS_KEYS.report]: {
		DOWNLOADED_REPORTS: MAIN_MENUS_KEYS.report + "_" + SUB_MENU_OPTIONS.REPORT_DOWNLOADED_REPORTS,
		REGISTRATION: MAIN_MENUS_KEYS.report + "_" + SUB_MENU_OPTIONS.REPORT_REGISTRATION,
		APPOINTMENT: MAIN_MENUS_KEYS.report + "_" + SUB_MENU_OPTIONS.REPORT_APPOINTMENT,
		OPD: MAIN_MENUS_KEYS.report + "_" + SUB_MENU_OPTIONS.REPORT_OPD,
		IPD: MAIN_MENUS_KEYS.report + "_" + SUB_MENU_OPTIONS.REPORT_IPD,
		ADT: MAIN_MENUS_KEYS.report + "_" + SUB_MENU_OPTIONS.REPORT_ADT,
		OPD_IPD: MAIN_MENUS_KEYS.report + "_" + SUB_MENU_OPTIONS.REPORT_OPD_IPD
	},
	[MAIN_MENUS_KEYS.inventoryMaster]: {
		INVENTORY_ITEMS: MAIN_MENUS_KEYS.inventoryMaster + "_" + SUB_MENU_OPTIONS.INVENTORY_MASTER_INVENTORY_ITEMS,
		STOCK_OVERVIEW: MAIN_MENUS_KEYS.inventoryMaster + "_" + SUB_MENU_OPTIONS.INVENTORY_MASTER_STOCK_OVERVIEW,
		SUPPLIER_MANAGEMENT: MAIN_MENUS_KEYS.inventoryMaster + "_" + SUB_MENU_OPTIONS.INVENTORY_MASTER_SUPPLIER_MANAGEMENT,
		APPROVAL_COMMITTEE: MAIN_MENUS_KEYS.inventoryMaster + "_" + SUB_MENU_OPTIONS.INVENTORY_MASTER_APPROVAL_COMMITTEE,
		OTHER_STEUP: MAIN_MENUS_KEYS.inventoryMaster + "_" + SUB_MENU_OPTIONS.INVENTORY_MASTER_OTHER_STEUP
	},
	[MAIN_MENUS_KEYS.billing]: {
		OPD_BILLING: MAIN_MENUS_KEYS.billing + "_" + SUB_MENU_OPTIONS.OPD_BILLING,
		IPD_BILLING: MAIN_MENUS_KEYS.billing + "_" + SUB_MENU_OPTIONS.IPD_BILLING,
		INVOICE_MANAGEMENT: MAIN_MENUS_KEYS.billing + "_" + SUB_MENU_OPTIONS.INVOICE_MANAGEMENT,
		PAYOR_BILLING: MAIN_MENUS_KEYS.billing + "_" + SUB_MENU_OPTIONS.PAYOR_BILLING
	},
	[MAIN_MENUS_KEYS.inventory]: {
		STOCK_BALANCE: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_STOCK_BALANCE,
		PURCHASE_REQUEST: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_PURCHASE_REQUEST,
		WAITING_RECEIVE: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_WAITING_RECEIVE,
		TRANSFER_STOCK_IN: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_TRANSFER_STOCK_IN,
		TRANSFER_STOCK_OUT: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_TRANSFER_STOCK_OUT,
		INVENTORY_ADJUST_STOCK: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_ADJUST_STOCK,
		INVENTORY_MANUAL_RECEIVE: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_MANUAL_RECEIVE,
		INVENTORY_MANUAL_DISPATCH: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_MANUAL_DISPATCH,
    INVENTORY_STOCK_TRANSACTION: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_STOCK_TRANSACTION,
    INVENTORY_PO_RECEIVE: MAIN_MENUS_KEYS.inventory + "_" + SUB_MENU_OPTIONS.INVENTORY_PO_RECEIVE,
	},
  [MAIN_MENUS_KEYS.procurement]: {
		INCOMING_PR: MAIN_MENUS_KEYS.procurement + "_" + SUB_MENU_OPTIONS.PROCUREMENT_INCOMING_PR,
		PO_LIST: MAIN_MENUS_KEYS.procurement + "_" + SUB_MENU_OPTIONS.PROCUREMENT_PO_LIST,
	},
  [MAIN_MENUS_KEYS.checkUp] : {
    PATIENT_LIST: MAIN_MENUS_KEYS.checkUp + "_" + SUB_MENU_OPTIONS.CHECKUP_PATIENT_LIST,
    PROJECT_SETUP: MAIN_MENUS_KEYS.checkUp + "_" + SUB_MENU_OPTIONS.PROJECT_SETUP
  },
  [MAIN_MENUS_KEYS.oneStopService] : {
    PATIENT_LIST: MAIN_MENUS_KEYS.oneStopService + "_" + SUB_MENU_OPTIONS.PATIENT_LIST
  }
};
