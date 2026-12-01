/* eslint-disable prettier/prettier */
import { MAIN_MENU_ROUTES, MAIN_MENUS_KEYS, SUB_MENU_OPTIONS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { IMainMenu } from "@shared/models/interfaces/base/IMenu";

export const MAIN_MENUS: IMainMenu[] = [
	{
		label: MAIN_MENUS_KEYS.patientRelations,
		link: `/${MAIN_MENU_ROUTES.patientRelations}`,
		key: MAIN_MENUS_KEYS.patientRelations,
		hasSubMenu: true,
		subMenus: [
			{
				label: "Content",
				link: "/patient-relations/content-list",
				icon: "company"
			},
			{
				label: "Hospital Information",
				link: "/patient-relations/hospital-information",
				icon: "company"
			},
			// New table Data List
			{
				label: "Pharmacy & Supply",
				link: "/patient-relations/phamarchy-prices",
				icon: "company"
			},
			{
				label: "Lab",
				link: "/patient-relations/lab-prices",
				icon: "company"
			},
			{
				label: "Radiology",
				link: "/patient-relations/radiology-prices",
				icon: "company"
			},
			{
				label: "Service",
				link: "/patient-relations/service-prices",
				icon: "company"
			},
			{
				label: "Medical Package",
				link: "/patient-relations/medical-prices",
				icon: "company"
			},
			{
				label: "Meal",
				link: "/patient-relations/meal-prices",
				icon: "company"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.registration,
		link: `/${MAIN_MENU_ROUTES.registration}`,
		key: MAIN_MENUS_KEYS.registration,
		hasSubMenu: true,
		subMenus: [
			{
				label: "Patient List",
				link: "/registration/patient-list",
				icon: "patient"
			},
			{
				label: "Medical Record Mgmt",
				link: "/registration/medical-record",
				icon: "medical-record"
			},
      {
				label: "Employee List",
				link: "/registration/employee",
				icon: "patient-management"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.patientReview,
		link: `/${MAIN_MENU_ROUTES.patientReview}`,
		key: MAIN_MENUS_KEYS.patientReview,
		hasSubMenu: true,
		subMenus: [
			{
				label: "Patient List",
				link: "/patient-review/patient-list",
				icon: "patient"
			}
		]
	},
  {
		label: MAIN_MENUS_KEYS.oneStopService,
		link: `/${MAIN_MENU_ROUTES.oneStopService}`,
		key: MAIN_MENUS_KEYS.oneStopService,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.PATIENT_LIST,
				link: `/${MAIN_MENU_ROUTES.oneStopService}/${SUB_MENU_ROUTES.oneStopServicePatientList}`,
				icon: "patient"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.nurseOpd,
		link: `/${MAIN_MENU_ROUTES.nurseOpd}`,
		key: MAIN_MENUS_KEYS.nurseOpd,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.PATIENT_LIST,
				link: `/${MAIN_MENU_ROUTES.nurseOpd}/${SUB_MENU_ROUTES.opdNursePatientList}`,
				icon: "patient"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.doctorOpd,
		link: `/${MAIN_MENU_ROUTES.doctorOpd}`,
		key: MAIN_MENUS_KEYS.doctorOpd,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.PATIENT_LIST,
				link: `/${MAIN_MENU_ROUTES.doctorOpd}/${SUB_MENU_ROUTES.opdDoctorPatientList}`,
				icon: "patient"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.appointment,
		link: `/${MAIN_MENU_ROUTES.appointment}`,
		key: MAIN_MENUS_KEYS.appointment,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.APPOINTMENT_MANAGEMENT,
				link: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.appointmentMagangement}`,
				icon: "appointment"
			},
			{
				label: SUB_MENU_OPTIONS.SCHEDULE_MASTER,
				link: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}`,
				icon: "calendar-done"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.lab,
		link: `/${MAIN_MENU_ROUTES.lab}`,
		key: MAIN_MENUS_KEYS.lab,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.LAB_LIST,
				link: "lab/patient-investigation",
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.LAB_REPORT,
				link: "lab/report-entry",
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.BLOOD_BANK,
				link: "lab/blood-bank",
				icon: "blood"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.radiology,
		link: `/${MAIN_MENU_ROUTES.radiology}`,
		key: MAIN_MENUS_KEYS.radiology,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.RADIOLOGY_LIST,
				link: "radiology/patient-investigation",
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.REPORT_ENTRY,
				link: "radiology/report-entry",
				icon: "patient"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.admissionCenter,
		link: `/${MAIN_MENU_ROUTES.admissionCenter}`,
		key: MAIN_MENUS_KEYS.admissionCenter,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.ADMISSION_CENTER_ADMIT_REQUEST,
				link: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterRequest}`,
				icon: "person-add"
			},
			{
				label: SUB_MENU_OPTIONS.ADMISSION_CENTER_BED_OVERVIEW,
				link: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterBedOverview}`,
				icon: "admission"
			}
		]
	},
	// {
	// 	label: "Bed Management",
	// 	link: "/bed-management",
	// 	key: "Bed Management",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Hospital Bed",
	// 			link: "/hospital-bed",
	// 			icon: "company"
	// 		},
	// 		{
	// 			label: "Patient Room",
	// 			link: "/patient-room",
	// 			icon: "company"
	// 		},
	// 		{
	// 			label: "Bed Pipeline",
	// 			link: "/bed-pipeline",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	{
		label: MAIN_MENUS_KEYS.ipdNurse,
		link: `/${MAIN_MENU_ROUTES.ipdNurse}`,
		key: MAIN_MENUS_KEYS.ipdNurse,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.IPD_NURSE_PATIENT_LIST,
				link: `/${MAIN_MENU_ROUTES.ipdNurse}/${SUB_MENU_ROUTES.ipdNursePatientList}`,
				icon: "patient"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.ipdDoctor,
		link: `/${MAIN_MENU_ROUTES.ipdDoctor}`,
		key: MAIN_MENUS_KEYS.ipdDoctor,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.IPD_DOCTOR_PATIENT_LIST,
				link: `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}`,
				icon: "patient"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.wardSetup,
		link: `/${MAIN_MENU_ROUTES.wardSetup}`,
		key: MAIN_MENUS_KEYS.wardSetup,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.WARD_SETUP_WARD,
				link: `/${MAIN_MENU_ROUTES.wardSetup}/${SUB_MENU_ROUTES.WARD_SETUP_WARD}`,
				icon: "ward"
			},
			{
				label: SUB_MENU_OPTIONS.WARD_SETUP_IN_PATIENT_ROOM,
				link: `/${MAIN_MENU_ROUTES.wardSetup}/${SUB_MENU_ROUTES.WARD_SETUP_IN_PATIENT_ROOM}`,
				icon: "ward-patient-room"
			},
			{
				label: SUB_MENU_OPTIONS.WARD_SETUP_BED,
				link: `/${MAIN_MENU_ROUTES.wardSetup}/${SUB_MENU_ROUTES.WARD_SETUP_BED}`,
				icon: "ward-bed"
			},
			{
				label: SUB_MENU_OPTIONS.ROOM_TYPE,
				link: `/${MAIN_MENU_ROUTES.wardSetup}/${SUB_MENU_ROUTES.roomType}`,
				icon: "ward-patient-room"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.checkUp,
		link: `/${MAIN_MENU_ROUTES.checkUp}`,
		key: "Check Up",
		hasSubMenu: true,
		subMenus: [
      {
				label: SUB_MENU_OPTIONS.CHECKUP_PATIENT_LIST,
				link: `/${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.patientList}`,
				icon: "all-patient"
			},
			{
				label: SUB_MENU_OPTIONS.PROJECT_SETUP,
				link: `/${MAIN_MENU_ROUTES.checkUp}/${SUB_MENU_ROUTES.projectSetup}`,
				icon: "settings"
			},
		]
	},
	{
		label: MAIN_MENUS_KEYS.pharmacy,
		link: `/${MAIN_MENU_ROUTES.pharmacy}`,
		key: MAIN_MENUS_KEYS.pharmacy,
		hasSubMenu: true,
		subMenus: [
			// {
			// 	label: "OPD Pharmacy",
			// 	link: "/verify-medicine",
			// 	icon: "all-patient"
			// },
			{
				label: SUB_MENU_OPTIONS.OPD_PHARMACY,
				link: `/${MAIN_MENU_ROUTES.pharmacy}/${SUB_MENU_ROUTES.opdPharmacy}`,
				icon: "all-patient"
			},
			{
				label: SUB_MENU_OPTIONS.IPD_PHARMACY,
				link: `/${MAIN_MENU_ROUTES.pharmacy}/${SUB_MENU_ROUTES.ipdPharmacy}`,
				icon: "all-patient"
			}
			// {
			// 	label: "Drug Interaction/Allergy",
			// 	link: "/drug-interaction/allergy",
			// 	icon: "company"
			// }
		]
	},
	{
		label: MAIN_MENUS_KEYS.nutritionMeal,
		link: `/${MAIN_MENU_ROUTES.nutritionMeal}`,
		key: MAIN_MENUS_KEYS.nutritionMeal,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.NUTRITION_MEAL_PREPARE_AND_SERVE,
				link: `/${MAIN_MENU_ROUTES.nutritionMeal}/${SUB_MENU_ROUTES.nutritionMealPrepareAndServe}`,
				icon: "prepare"
			},
			{
				label: SUB_MENU_OPTIONS.NUTRITION_MEAL_RAW_MATERIAL_EXPENSE,
				link: `/${MAIN_MENU_ROUTES.nutritionMeal}/${SUB_MENU_ROUTES.nutritionMealRawMaterialExpense}`,
				icon: "report-details"
			}
		]
	},
	{
		label: "Operation",
		link: `/${MAIN_MENU_ROUTES.operation}`,
		key: MAIN_MENUS_KEYS.operation,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.OPERATION_PATIENT_LIST,
				link: `/${MAIN_MENU_ROUTES.operation}/${SUB_MENU_ROUTES.OPERATION_PATIENT_LIST}`,
				icon: "all-patient"
			}
			// {
			// 	label: SUB_MENU_OPTIONS.OPERATION_OR_LIST,
			// 	link: `/${MAIN_MENU_ROUTES.operation}/${SUB_MENU_ROUTES.OPERATION_OR_LIST}`,
			// 	icon: "operation_room"
			// }
		]
	},
	{
		label: MAIN_MENUS_KEYS.billing,
		link: `/${MAIN_MENU_ROUTES.billing}`,
		key: MAIN_MENUS_KEYS.billing,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.OPD_BILLING,
				link: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.opdBilling}`,
				icon: "ic-opd"
			},
			{
				label: SUB_MENU_OPTIONS.IPD_BILLING,
				link: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.ipdBilling}`,
				icon: "ic-ipd"
			},
      {
				label: SUB_MENU_OPTIONS.INVOICE_MANAGEMENT,
				link: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.invoiceManagement}`,
				icon: "result-upload"
			},
      {
				label: SUB_MENU_OPTIONS.PAYOR_BILLING,
				link: `/${MAIN_MENU_ROUTES.billing}/${SUB_MENU_ROUTES.payorBilling}`,
				icon: "all-patient"
			}
		]
	},
	// {
	// 	label: "Medical Coding",
	// 	link: "/medical-coding",
	// 	key: "Medical Coding",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Add Codes",
	// 			link: "/add-codes",
	// 			icon: "company"
	// 		},
	// 		{
	// 			label: "Patient Review",
	// 			link: "/patient-review",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	{
		label: MAIN_MENUS_KEYS.inventoryMaster,
		link: `/${MAIN_MENU_ROUTES.inventoryMaster}`,
		key: MAIN_MENUS_KEYS.inventoryMaster,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.INVENTORY_MASTER_INVENTORY_ITEMS,
				link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterInventoryItems}`,
				icon: "inventory-items"
			},
			{
				label: SUB_MENU_OPTIONS.INVENTORY_MASTER_STOCK_OVERVIEW,
				link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}`,
				icon: "stock-overview"
			},
			{
				label: SUB_MENU_OPTIONS.INVENTORY_MASTER_SUPPLIER_MANAGEMENT,
				link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}`,
				icon: "supplier-management"
			},
			{
				label: SUB_MENU_OPTIONS.INVENTORY_MASTER_APPROVAL_COMMITTEE,
				link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterApprovalCommittee}`,
				icon: "staff"
			},
			{
				label: SUB_MENU_OPTIONS.INVENTORY_MASTER_OTHER_STEUP,
				link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterOtherSetup}`,
				icon: "settings"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.inventory,
		link: `/${MAIN_MENU_ROUTES.inventory}`,
		key: MAIN_MENUS_KEYS.inventory,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.INVENTORY_STOCK_BALANCE,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockBalance}`,
				icon: "clinic"
			},
			{
				label: SUB_MENU_OPTIONS.INVENTORY_STOCK_TRANSACTION,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryStockTransaction}`,
				icon: "subtract"
			},
      {
				label: SUB_MENU_OPTIONS.INVENTORY_ADJUST_STOCK,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryAdjustStock}`,
				icon: "ward"
			},
      {
				label: SUB_MENU_OPTIONS.INVENTORY_MANUAL_RECEIVE,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}`,
				icon: "manual-receive"
			},
      {
				label: SUB_MENU_OPTIONS.INVENTORY_MANUAL_DISPATCH,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualDispatch}`,
				icon: "manual-dispatch"
			},
      {
				label: SUB_MENU_OPTIONS.INVENTORY_TRANSFER_STOCK_IN,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockIn}`,
				icon: "item-mover"
			},
      {
				label: SUB_MENU_OPTIONS.INVENTORY_TRANSFER_STOCK_OUT,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryTransferStockOut}`,
				icon: "stock-out"
			},
      {
				label: SUB_MENU_OPTIONS.INVENTORY_PURCHASE_REQUEST,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPurchaseRequest}`,
				icon: "payment-info"
			},
      {
				label: SUB_MENU_OPTIONS.INVENTORY_PO_RECEIVE,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryPOReceive}`,
				icon: "accept-payment"
			},
			{
				label: SUB_MENU_OPTIONS.INVENTORY_WAITING_RECEIVE,
				link: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryWaitingReceive}`,
				icon: "supply-catalog"
			},
		]
	},
	{
		label: MAIN_MENUS_KEYS.procurement,
		link:`/${MAIN_MENU_ROUTES.inventory}`,
		key: MAIN_MENUS_KEYS.procurement,
		hasSubMenu: true,
		subMenus: [
      {
				label: SUB_MENU_OPTIONS.PROCUREMENT_INCOMING_PR,
				link: `/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementIncomingPR}`,
				icon: "procurement-report"
			},
      {
				label: SUB_MENU_OPTIONS.PROCUREMENT_PO_LIST,
				link: `/${MAIN_MENU_ROUTES.procurement}/${SUB_MENU_ROUTES.procurementPOList}`,
				icon: "patient-list"
			},
		]
	},
	{
		label: "Sub Stock Management",
		link: "/sub-stock-management",
		key: "Sub Stock Management",
		hasSubMenu: true,
		subMenus: [
			// {
			// 	label: "Dashboard",
			// 	link: "/dashboard",
			// 	icon: "company"
			// },
			{
				label: "Sub Stock Inventory",
				link: "/sub-stock-inventory",
				icon: "company"
			},
			{
				label: "Outgoing Transfer Request",
				link: "/outgoing-transfer-request",
				icon: "company"
			},
			{
				label: "Incoming Transfer Request",
				link: "/incoming-transfer-request",
				icon: "company"
			}
			// {
			// 	label: "Inventory Management",
			// 	link: "/inventory-management",
			// 	icon: "company"
			// },
			// {
			// 	label: "Transfer Request Management",
			// 	link: "/transfer-request-management",
			// 	icon: "company"
			// }
		]
	},
	{
		label: MAIN_MENUS_KEYS.socialWork,
		link: `/${MAIN_MENU_ROUTES.socialWork}`,
		key: MAIN_MENUS_KEYS.socialWork,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.SOCIAL_WORK_REGISTRATION,
				link: `/${MAIN_MENU_ROUTES.socialWork}/${SUB_MENU_ROUTES.socialWorkRegistration}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.SOCIAL_WORK_CONSULTING_SERVICES,
				link: `/${MAIN_MENU_ROUTES.socialWork}/${SUB_MENU_ROUTES.socialWorkConsultingServices}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.ACCIDENT_REFERRAL_LIST,
				link: `/${MAIN_MENU_ROUTES.socialWork}/${SUB_MENU_ROUTES.accidentReferralList}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.SOCIAL_WORK_REPORT,
				link: `/${MAIN_MENU_ROUTES.socialWork}/${SUB_MENU_ROUTES.socialWorkReport}`,
				icon: "document"
			}
		]
	},
	{
		label: "Health Community",
		link: `/${MAIN_MENU_ROUTES.healthPromotion}`,
		key: MAIN_MENUS_KEYS.healthPromotion,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.COMPETITIONS_MANAGEMENT,
				link: `/${MAIN_MENU_ROUTES.healthPromotion}/${SUB_MENU_ROUTES.competitionsManagement}`,
				icon: "appointment"
			},
			{
				label: SUB_MENU_OPTIONS.HEALTH_LIBRARY,
				link: `/${MAIN_MENU_ROUTES.healthPromotion}/${SUB_MENU_ROUTES.healthLibrary}`,
				icon: "plan-details"
			},
			{
				label: SUB_MENU_OPTIONS.HEALTH_REWARD,
				link: `/${MAIN_MENU_ROUTES.healthPromotion}/${SUB_MENU_ROUTES.healthReward}`,
				icon: "incoming-medical-request"
			},
			{
				label: SUB_MENU_OPTIONS.NEWS_AND_ANNOUNCEMENT,
				link: `/${MAIN_MENU_ROUTES.healthPromotion}/${SUB_MENU_ROUTES.newsAndAnnouncement}`,
				icon: "megaphone"
			},
			{
				label: SUB_MENU_OPTIONS.COMMUNITY_REPORT,
				link: `/${MAIN_MENU_ROUTES.healthPromotion}/${SUB_MENU_ROUTES.communityReport}`,
				icon: "report-details"
			},
			{
				label: SUB_MENU_OPTIONS.MEA_CHAT_BOT,
				link: `/${MAIN_MENU_ROUTES.healthPromotion}/${SUB_MENU_ROUTES.meaChatBot}`,
				icon: "department"
			},
			{
				label: SUB_MENU_OPTIONS.HEALTHCARE_CENTER_DASHBOARD,
				link: `/${MAIN_MENU_ROUTES.healthPromotion}/${SUB_MENU_ROUTES.healthcareCenterDashboard}`,
				icon: "dashboard"
			},
			{
				label: SUB_MENU_OPTIONS.HEALTHCARE_CENTER_SETTING,
				link: `/${MAIN_MENU_ROUTES.healthPromotion}/${SUB_MENU_ROUTES.healthcareCenterSetting}`,
				icon: "settings"
			},
			{
				label: SUB_MENU_OPTIONS.HEALTH_TEAM,
				link: `/${MAIN_MENU_ROUTES.healthPromotion}/${SUB_MENU_ROUTES.healthTeam}`,
				icon: "employee-group"
			}
		]
	},
	{
		label: "Requisition",
		link: `/${MAIN_MENU_ROUTES.requisition}`,
		key: MAIN_MENUS_KEYS.requisition,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.REQUISITION_LIST,
				link: `/${MAIN_MENU_ROUTES.requisition}/${SUB_MENU_ROUTES.requisitionList}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.REQUISITION_REPORT,
				link: `/${MAIN_MENU_ROUTES.requisition}/${SUB_MENU_ROUTES.requisitionReport}`,
				icon: "document"
			}
		]
	},
	// {
	// 	label: "Social Welfare",
	// 	link: "/social-welfare",
	// 	key: "Social Welfare",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Main",
	// 			link: "/main",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	{
		label: "Accounting",
		link: "/accounting",
		key: "Accounting",
		hasSubMenu: true,
		subMenus: [
			{
				label: "Main",
				link: "/main",
				icon: "company"
			}
		]
	},
	{
		label: `${MAIN_MENUS_KEYS.payerType}`,
		link: `/${MAIN_MENU_ROUTES.payerType}`,
		key: `${MAIN_MENUS_KEYS.payerType}`,
		hasSubMenu: true,
		subMenus: [
			{
				label: `${SUB_MENU_OPTIONS.PAY_SELF_PAT_MANAGEMENT}`,
				link: `/${MAIN_MENU_ROUTES.payerType}/${SUB_MENU_ROUTES.PAY_SELF_PAT_MANAGEMENT}`,
				icon: "self-pay-code-mgt"
			},
			{
				label: `${SUB_MENU_OPTIONS.PAY_COMPANY_CONTRACT_MANAGEMENT}`,
				link: `/${MAIN_MENU_ROUTES.payerType}/${SUB_MENU_ROUTES.PAY_COMPANY_CONTRACT_MANAGEMENT}`,
				icon: "company"
			},
			{
				label: `${SUB_MENU_OPTIONS.PAY_INSURANCE_MANAGEMENT}`,
				link: `/${MAIN_MENU_ROUTES.payerType}/${SUB_MENU_ROUTES.PAY_INSURANCE_MANAGEMENT}`,
				icon: "insurance-mgt"
			},
			{
				label: `${SUB_MENU_OPTIONS.PAY_GOVERNMENT_MANAGEMENT}`,
				link: `/${MAIN_MENU_ROUTES.payerType}/${SUB_MENU_ROUTES.PAY_GOVERNMENT_MANAGEMENT}`,
				icon: "employee-group"
			}
		]
	},
	{
		label: "Patient Referral",
		link: `/${MAIN_MENU_ROUTES.patientReferral}`,
		key: MAIN_MENUS_KEYS.patientReferral,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.REFERRAL_LIST,
				link: `/${MAIN_MENU_ROUTES.patientReferral}/${SUB_MENU_ROUTES.patientReferralList}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.REFERRAL_REPORT,
				link: `/${MAIN_MENU_ROUTES.patientReferral}/${SUB_MENU_ROUTES.patientReferralReport}`,
				icon: "document"
			}
		]
	},
	// {
	// 	label: "Referral and Outpatient Treatment",
	// 	link: "/referral-and-outpatient-treatment",
	// 	key: "Referral and Outpatient Treatment",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Main",
	// 			link: "/main",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	// {
	// 	label: "CSSD",
	// 	link: "/cssd",
	// 	key: "CSSD",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Main",
	// 			link: "/main",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	// {
	// 	label: "Support Center",
	// 	link: "/support-center",
	// 	key: "Support Center",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Ticket List",
	// 			link: "/ticket-list",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	{
		label: MAIN_MENUS_KEYS.report,
		link: `/${MAIN_MENU_ROUTES.report}`,
		key: MAIN_MENUS_KEYS.report,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.REPORT_DOWNLOADED_REPORTS,
				link: `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportDownloadedReports}`,
				icon: "downloaded-report"
			},
			{
				label: SUB_MENU_OPTIONS.REPORT_REGISTRATION,
				link: `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportRegistration}`,
				icon: "registration-report"
			},
			{
				label: SUB_MENU_OPTIONS.REPORT_OPD_IPD,
				link: `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportOpdIpd}`,
				icon: "opd-report"
			},

			{
				label: SUB_MENU_OPTIONS.REPORT_APPOINTMENT,
				link: `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportAppointment}`,
				icon: "appointment-report"
			},
			{
				label: SUB_MENU_OPTIONS.REPORT_ADT,
				link: `/${MAIN_MENU_ROUTES.report}/${SUB_MENU_ROUTES.reportADT}`,
				icon: "adt-report"
			}
		]
	},
	// {
	// 	label: "Insurance/SS/CC",
	// 	link: "/insurance/ss/cc",
	// 	key: "Insurance/SS/CC",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Payment Type",
	// 			link: "/payment-type",
	// 			icon: "company"
	// 		},
	// 		{
	// 			label: "Company Contract Management",
	// 			link: "/company-contract-management",
	// 			icon: "company"
	// 		},
	// 		{
	// 			label: "Insurance Plan Management",
	// 			link: "/insurance-plan-management",
	// 			icon: "company"
	// 		},
	// 		{
	// 			label: "Self Pay Code Management",
	// 			link: "/self-pay-code-management",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	{
		label: "Corp. Management",
		link: `/${MAIN_MENU_ROUTES.corporateManagement}`,
		key: MAIN_MENUS_KEYS.corporateManagement,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.CATALOG_MASTER,
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.catalog}`,
				icon: "catalog"
			},
			{
				label: SUB_MENU_OPTIONS.INCOME_TYPE,
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.incomeType}`,
				icon: "income-type"
			},
			{
				label: SUB_MENU_OPTIONS.CORP_PATIENT_BLLING_CODE,
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.patientBillingCode}`,
				icon: "plan-details"
			},
			{
				label: SUB_MENU_OPTIONS.CORP_DRUG_INTERACTION,
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.drugInteraction}`,
				icon: "drug-interaction"
			},
			// {
			// 	label: SUB_MENU_OPTIONS.MEDICAL_CODE_LIST,
			// 	link: `/${MAIN_MENU_ROUTES.corporateManagement}/medical-code-list`,
			// 	icon: "medicine"
			// },
			// {
			// 	label: "Form Management",
			// 	link: "/form-management",
			// 	icon: "company"
			// },
			{
				label: SUB_MENU_OPTIONS.CORP_PHARMACY_CATALOG,
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.pharmacyCatalog}`,
				icon: "pharmacy-catalog"
			},
			{
				label: SUB_MENU_OPTIONS.CORP_LAB_CATALOG,
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.labCatalog}`,
				icon: "lab-catalog"
			},
			{
				label: SUB_MENU_OPTIONS.CORP_RADIOLOGY_CATALOG,
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.radiologyCatalog}`,
				icon: "radiology"
			},
			{
				label: SUB_MENU_OPTIONS.CORP_SERVICE_CATALOG,
				link: `${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.serviceCatalog}`,
				icon: "service-catalog"
			},
			{
				label: SUB_MENU_OPTIONS.CORP_SUPPLY_CATALOG,
				link: `${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.supplyCatalog}`,
				icon: "supply-catalog"
			},
			{
				label: SUB_MENU_OPTIONS.CORP_NUTRITION_MEAL_CATALOG,
				link: `${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.nutritionMealCatalog}`,
				icon: "nutrition-catalog"
			},
      {
				label: SUB_MENU_OPTIONS.CORP_MEDICAL_PACKAGE_CATALOG,
				link: `${MAIN_MENU_ROUTES.corporateManagement}/${SUB_MENU_ROUTES.medicalPackageCatalog}`,
				icon: "medical-package-catalog"
			}
			// {
			// 	label: "Internal Operation Catalog",
			// 	link: "/internal-operation-catalog",
			// 	icon: "company"
			// },
			// {
			// 	label: "Medical Package",
			// 	link: "/medical-package",
			// 	icon: "company"
			// },
			// {
			// 	label: "Doctor Fee Setup",
			// 	link: "/doctor-fee-setup",
			// 	icon: "company"
			// },
			// {
			// 	label: "OPD Charge Setting",
			// 	link: "/opd-charge-setting",
			// 	icon: "company"
			// }
		]
	},
	// {
	// 	label: "Staff & Facility Schedules",
	// 	link: "/staff-&-facility-schedules",
	// 	key: "Staff & Facility Schedules",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Schedule",
	// 			link: "/schedule",
	// 			icon: "company"
	// 		},
	// 		{
	// 			label: "Holidays",
	// 			link: "/holidays",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	{
		label: "Medical Code",
		link: "/medical-code",
		key: "Medical Code",
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.MEDICAL_CODE_LIST,
				link: `/${MAIN_MENU_ROUTES.corporateManagement}/medical-code-list`,
				icon: "medicine"
			}
			// {
			// 	label: "Medical Code List",
			// 	link: "/medical-code-list",
			// 	icon: "company"
			// }
		]
	},
	// {
	// 	label: "Form Management",
	// 	link: "/form-management",
	// 	key: "Form Management",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Main",
	// 			link: "/main",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	// {
	// 	label: "Health System Management",
	// 	link: "/health-system-management",
	// 	key: "Health System Management",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Main",
	// 			link: "/main",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	// {
	// 	label: "AIM Setup",
	// 	link: "/aim-setup",
	// 	key: "AIM Setup",
	// 	hasSubMenu: true,
	// 	subMenus: [
	// 		{
	// 			label: "Data Migration",
	// 			link: "/data-migration",
	// 			icon: "company"
	// 		},
	// 		{
	// 			label: "System Integration",
	// 			link: "/system-integration",
	// 			icon: "company"
	// 		}
	// 	]
	// },
	{
		label: MAIN_MENUS_KEYS.queue,
		link: `/${MAIN_MENU_ROUTES.queue}`,
		key: MAIN_MENUS_KEYS.queue,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.QUEUE_SYSTEM,
				link: "queue/queue-system",
				icon: "settings"
			}
		]
	},
	{
		label: "Staff Management",
		link: `/${MAIN_MENU_ROUTES.staffManagement}`,
		key: MAIN_MENUS_KEYS.staffManagement,
		hasSubMenu: true,
		subMenus: [
			{
				label: "Doctor",
				link: "/staff-management/doctor",
				icon: "doctor"
			},
			{
				label: "Nurse",
				link: "/staff-management/nurse",
				icon: "nurse"
			},
			{
				label: "Other Medical Staff",
				link: "/staff-management/other-medical-staff",
				icon: "staff"
			},
			{
				label: "Non Medical Staff",
				link: "/staff-management/non-medical-staff",
				icon: "staff"
			}
		]
	},
	{
		label:  MAIN_MENUS_KEYS.userManagement,
		link: `/${MAIN_MENU_ROUTES.userManagement}`,
		key: MAIN_MENUS_KEYS.userManagement,
		hasSubMenu: true,
		subMenus: [
			{
				label: "Users",
				link: "/user-management/app-users",
				icon: "department"
			},
			{
				label: "Teams",
				link: "/user-management/team",
				icon: "hospital"
			},
			{
				label: "Roles",
				link: "/user-management/app-roles",
				icon: "company"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.facilityResource,
		link: `/${MAIN_MENU_ROUTES.facilityResource}`,
		key: MAIN_MENUS_KEYS.facilityResource,
		hasSubMenu: true,
		subMenus: [
			{
				label: "Hospital Room",
				link: "/facility-resource/hospital-room",
				icon: "company"
				/*icon: "room"*/
			},
			{
				label: "Station Management",
				link: "/facility-resource/nurse-station",
				icon: "company"
				/*icon: "nurse-station"*/
			},
			{
				label: "Equipment Management",
				link: "/facility-resource/equipment-management",
				icon: "company"
				/*icon: "equipment-management"*/
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.corpSetup,
		link: `/${MAIN_MENU_ROUTES.corpSetup}`,
		key: MAIN_MENUS_KEYS.corpSetup,
		hasSubMenu: true,
		subMenus: [
			{
				label: "Company",
				link: "/corp-setup/company",
				icon: "company"
			},
			{
				label: "Hospital",
				link: "/corp-setup/hospital",
				icon: "hospital"
			},
			{
				label: "Clinic",
				link: "/corp-setup/clinic",
				icon: "clinic"
			},
			{
				label: "Department",
				link: "/corp-setup/department",
				icon: "department"
			},
			{
				label: "Seed Configuration",
				link: "/corp-setup/seed-configuration",
				icon: "department"
			}
		]
	},
	{
		label: "General Admin",
		link: `/${MAIN_MENU_ROUTES.generalAdmin}`,
		key: MAIN_MENUS_KEYS.generalAdmin,
		hasSubMenu: true,
		subMenus: [
			{
				label: "Holiday",
				link: "/general-admin/holiday",
				icon: "appointment"
			},
			{
				label: "Timeout Config.",
				link: "/general-admin/timeout-config",
				icon: "stop-watch"
			}
		]
	},
	{
		label: MAIN_MENUS_KEYS.setting,
		link: `/${MAIN_MENU_ROUTES.setting}`,
		key: MAIN_MENUS_KEYS.setting,
		hasSubMenu: true,
		subMenus: [
			{
				label: SUB_MENU_OPTIONS.HOSPITAL_INFORMATION,
				link: `/${MAIN_MENU_ROUTES.setting}/${SUB_MENU_ROUTES.hospitalInformation}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.HOSPITAL_TYPE,
				link: `/${MAIN_MENU_ROUTES.setting}/${SUB_MENU_ROUTES.hospitalType}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.DEVICE,
				link: `/${MAIN_MENU_ROUTES.setting}/${SUB_MENU_ROUTES.device}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.MEDICAL_RIGHTS,
				link: `/${MAIN_MENU_ROUTES.setting}/${SUB_MENU_ROUTES.medicalRights}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.MEDICAL_TREATMENT_RIGHTS,
				link: `/${MAIN_MENU_ROUTES.setting}/${SUB_MENU_ROUTES.medicalTreatmentRights}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.DOCUMENT_SIGNER,
				link: `/${MAIN_MENU_ROUTES.setting}/${SUB_MENU_ROUTES.documentSigner}`,
				icon: "patient"
			},
			{
				label: SUB_MENU_OPTIONS.HOLIDAY,
				link: `/${MAIN_MENU_ROUTES.setting}/${SUB_MENU_ROUTES.holiday}`,
				icon: "appointment"
			},
			{
				label: SUB_MENU_OPTIONS.TIMEOUT_CONFIG,
				link: `/${MAIN_MENU_ROUTES.setting}/${SUB_MENU_ROUTES.timeoutConfiguration}`,
				icon: "stop-watch"
			},
			{
				label: SUB_MENU_OPTIONS.ANNOUNCEMENT,
				link: `/${MAIN_MENU_ROUTES.setting}/${SUB_MENU_ROUTES.announcement}`,
				icon: "notification"
			}
		]
	}
];
