export enum SocketPresenceChannelTypeEnum {
	COMPANY_ACTIONS = "company.actions",
	HOSPITAL_ACTIONS = "hospital.actions",
	CLINIC_ACTIONS = "clinic.actions",
	DEPARTMENT_ACTIONS = "department.actions",
	BUILDING_ACTIONS = "building.actions",
	FLOOR_ACTIONS = "floor.actions",
	STAFF_BULK_IMPORT = "staff.bulk-upload"
}

export enum SocketDomainEnum {
	COMPANY = "company",
	HOSPITAL = "hospital",
	CLINIC = "clinic",
	DEPARTMENT = "department",
	BUILDING = "building",
	FLOOR = "floor",
	STAFF = "staff",
	PATIENT_MASS_ADD = "patient-mass-add",
	PATIENT = "patient"
}

export enum SocketSubDomainEnum {
	CONTACT_PERSON = "contact-person",
	HIS_INSTALLATION = "installation",
	ADDRESS = "address",
	SITE_DETAILS = "site-details",
	SPECIALITY = "speciality"
}

export enum SocketActionEnum {
	UPDATE = "update",
	DELETE = "delete"
}

export enum SocketChannelEventEnum {
	NOTIFY_ACTION = ".NotifyModelAction",
	BULK_UPLOAD = ".bulk-upload"
}
