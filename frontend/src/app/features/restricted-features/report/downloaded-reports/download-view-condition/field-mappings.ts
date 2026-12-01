export const FIELD_MAPPINGS: { [reportType: string]: { [key: string]: string } } = {
	"All Registered Patient Report": {
		thai: "thai_language",
		registerStartDate: "register_start_date",
		registerEndDate: "register_end_date",
		visitDateStart: "last_visit_date_start",
		visitDateEnd: "last_visit_date_end"
	},
	"Medical Record": {
		thlang: "thai_language",
		requestedFromDate: "register_start_date",
		requestedToDate: "register_end_date",
		approvedFromDate: "approved_date_from",
		approvedToDate: "approved_date_to",
		returnedFromDate: "returned_date_from",
		returnedToDate: "returned_date_to",
		requestStatus: "request_status"
	},
	"Vn Report": {
		thai: "thai_language",
		visitDateStart: "visit_date_start",
		visitDateEnd: "visit_date_end",
		institution: "institution",
		department: "department",
		station: "station",
		doctorName: "doctor",
		patientType: "patient_type",
		visitPriority: "priority",
		visitStatus: "visit_status",
		completeStatus: "complete_type",
		patientBillingCode: "patient_billing_code",
		billingStatus: "billing_status",
		payerPlanName: "payor_plan_name",
		payerType: "payment_type"
	},
	"ICD Summary Report": {
		thlang: "thai_language",
		date: "visit_date_and_time",
		hospitalUuid: "institution",
		departmentUuid: "department",
		stationUuid: "station",
		payorPlanId: "payor_plan_name",
		gender: "sex",
		doctorUuid: "doctor",
		serviceType: "service_type",
		icdName: "icd_main_disease_name"
	},
	"Icd Detail Report": {
		thlang: "thai_language",
		serviceType: "service_type",
		paymentType: "payment_type",
		payerPlanType: "payer_plan_type",
		visitDateTimeStart: "visit_date_time_start",
		visitDateTimeEnd: "visit_date_time_end",
		doctorUuid: "doctor",
		icdType: "ICD Type",
		mainDiseaseName: "main_disease_name",
		institutionUuid: "institution",
		departmentUuid: "department",
		nursingStationUuid: "station"
	},
	"Order Item Detail Report": {
		thlang: "thai_language",
		checkedInDate: "visit_date_and_time",
		institutionUuid: "institution",
		departmentUuid: "department",
		stationUuid: "station",
		orderDate: "order_date_time",
		orderSources: "order_sources",
		orderStatus: "order_status",
		itemTypes: "item_type",
		itemTypeOrderStatus: "item_type_order_status",
		billingDate: "billing_date",
		billingStatus: "billing_status",
		paymentMethods: "payment_type"
	},
	"Order Item Summary Report": {
		thlang: "thai_language",
		visitDate: "visit_date_and_time",
		orderDate: "order_date_time",
		doctorUuid: "doctor",
		orderSources: "order_sources",
		institutionUuid: "institution",
		departmentUuid: "department"
	},
	"Appointment Report": {
		thlang: "thai_language",
		appointmentDate: "appointment_date",
		hospitalUuid: "institution",
		departmentUuid: "department",
		stationUuid: "station",
		appointmentStatus: "appointment_status",
		visitDate: "visit_date"
	},
	"Appointment Statistics": {
		appointmentDate: "appointment_date",
		hospitalUuid: "institution"
	},
	"An Report": {
		thai: "thai_language",
		// visitDateStart: "admit_date_time",
		admitDateTimeStart: "admitDateTimeStart",
		admitDateTimeEnd: "admitDateTimeEnd",
		institution: "institution",
		department: "department",
		ward: "ward",
		doctorName: "doctor",
		patientType: "patient_type",
		admitRequestStatus: "ward_status",
		patientBillingCode: "patient_billing_code",
		payerType: "payment_type",
		billingStatus: "billing_status",
		payerPlanName: "payerPlanName"
	},
	"Bed Occupancy Report": {
		thlang: "thai_language",
		institutionUuid: "institution",
		departmentUuid: "department",
		wardIds: "ward",
		bedOccupancy: "occupancy_status",
		bedStatus: "bed_status"
	},
	"Admit Statistics By Department Report": {
		thlang: "thai_language",
		admitDateStart: "visit_date_time_start",
		admitDateEnd: "visit_date_time_end",
		ageGroupStart: "age_group_from",
		ageGroupEnd: "age_group_to",
		patientType: "patient_type"
	},
	"Visit Statistics": {
		thlang: "thai_language",
		reportType: "report_condition_by",
		visitDateStart: "visit_date_start",
		visitDateEnd: "visit_date_end",
		institution: "institution",
		department: "department",
		doctorName: "doctor",
		payerPlanName: "payor_plan_name",
		ageStart: "age_group_from",
		ageEnd: "age_group_to",
		visitType: "visit_type",
		patientType: "patient_type",
		visitPriority: "priority"
	}
	// Add more mappings for other report types as needed
};
