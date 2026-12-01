export interface ICustomFilters {
	[key: string]: any;
}

export interface ICommonFilters {
	q: {
		selectedIds?: string[] | number[];
		pageSize?: number;
		filters?: Partial<IFilter>;
		searches?: Partial<ISearch>;
		orSearches?: Partial<ISearch>;
		includes?: Partial<IInclude>;
		selectedIdOnTop?: string[] | number[] | any[];
		sort?: ISort;
		downloadXlsx?: boolean;
		exportFields?: string;
		metaData?: Partial<IFilterMetaData>;
		loggedInStaffId?: string;
	};
	page?: number;
	sortField?: string;
	sort_by?: string;
	sortType?: string;
	sort_dir?: string;
}

export interface ISearch {
	id: string | null;
	staffId: string | null;
	staffName: string | null;
	staffType: string | null;
	title: string | null;
	firstLastName: string | null;
	firstLastName_th: string | null;
	name: string | null;
	zipcode: string | null;
	staffFirstName: string | null;
	staffLastName: string | null;
	//staff filter
	staffFullName: string | null;
	idCardNumber: string | null;
	registration: string | null;
	//register-medical-record-mgmt;
	hn: string | null;
	vnan: string | null;
	roomNo: string | null;
	firstName: string | null;
	firstName_th: string | null;
	lastName: string | null;
	lastName_th: string | null;
	middleName: string | null;
	middleName_th: string | null;
	citizenId: string | null;
	nsIdUlid: string | null;
	primaryDoctorIdUlid: string | null;
	visitOrigin: string | null;
	deptIdUlid: string | null;
	passport: string | null;
	nonThaiId: string | null;
	appointmentId: string | null;
	visitNumber: string | null;
	vnAn: string | null;
	mobile: string | null;
	employeeId: string | null;
	patientId: string | null;
	visitId: string | null;
	employeePosition: string | null;
	branchEmployee: string | null;
	occupation: string | null;
	patientName: string | null;
	borrowerName: string | null;
	renterName: string | null;
	requesterName: string | null;
	hospital: string | null;
	department: string | null;
	station: string | null;
	note: string | null;
	userName: string | null;
	showInactiveNotes: boolean | null;
	//facility resource filters
	manufacturer: string | null;

	//Radiology resource filters
	investigationName: string | null;
	AccessionNo: string | null;

	code: string;
	thaiName: string;
	[key: string]: any;
	deptIdUlids: string[];
}

export interface IFilter {
	msoCategories: number[] | null;
	msoIdUlids: string[];
	idUlids: string[];
	patientVisitIdUlids: string[];
	title: string;
	orgIdUlid: string;
	parentMsoLocationIdUlid: string;
	patientIdUlids: string[];
	parentMsoIdUlid: string | null;
	parentMsoIdUlids: string[] | null;
	departmentIds: string[];
	employeeId: string | null;
	firstName: string | null;
	lastName: string | null;
	firstName_th: string | null;
	lastName_th: string | null;
	dob: string | null;
	msoIdUlid: string | null;
	userIdUlid: string | null;
	id: string | null;
	patientId: string | null;
	toApptDatetime: string | null;
	countryIdUlid: string | null;
	provinceIdUlid: string | null;
	fromApptDatetime: string | null;
	visitId: string | null;
	parentMsoType: number;
	msoDeptTypes: number[] | null;
	organizationIdUlid: string;
	startDate: string;
	endDate: string;
	institutes: string | string[] | number | number[];
	holidayStatuses: string[] | number[];
	medicalPartyType: number;
	nonMedicalPartyType: number;
	managementCategory: number;
	position: number;
	msoServiceAreas: number[] | null;
	status: boolean | null | string;
	roleIds: string[];
	teamIds: string[];
	userIds: string[];
	appointmentStatuses: number[];
	visitStatuses: number[];
	doctorVisitStatus: number;
	nurseVisitStatus: number;
	doctorVisitStatuses: number[];
	nurseVisitStatuses: number[];
	appointmentStatus: number;
	personDetailIdUlid: string;
	orgStaffType: number;
	selectedIdOnTop: string[];
	orgStaffIdUlids: string[];
	patientIds: string[];
	department?: string | null;
	departments?: string[] | null;
	departmentIdUlids?: string[] | null;
	patientIdUlid: string;
	currentOAId: string;
	validityStartDt: string;
	patientAppointmentIdUlid: string | null;
	patientVisitIdUlid: string | null;
	validityEndDt: string;
	isStaffOnly: boolean;
	citizenIds: string[];
	passports: string[];
	nonThaiIds: string[];
	citizenId: string | null;
	passport: string | null;
	nonThaiId: string | null;
	facilityResourceType: number | null;
	resourceContainerType: number;
	stationType: number | null;
	subStationType: number[];
	staffIdUlids: string[];
	showInactiveNotes: boolean;
	paymentTypes: number[];
	fromDob: string | null;
	toDob: string | null;
	nsIdUlid: string | null;
	deptIdUlid: string | null;
	primaryDoctorIdUlid: string | null;
	visitOrigin: number[];
	fromVisitDatetime: string | null;
	toVisitDatetime: string | null;
	appointmentType: number | null;
	appointmentTypes: number[];
	isAlive: boolean;
	isActive: boolean | string | number;
	medicalRecordReqType: number | null;
	medicalRecordDocReqStatuses: number[];
	isReturnOverdue: boolean;
	startDateTime: string | null;
	endDateTime: string | null;
	msoInstitutionIdUlid: string | null;
	msoDeptIdUlid: string | null;
	msoNurseStationIdUlid: string | null;
  loggedInStaffId?: string;
	esiScore: number[];
	isBillPaid: boolean;
	hasMedicalPackage: boolean;
	visitStatus: number[];
	visitType: number;
	gender: number[];
	icdType: string;
	isActivated: boolean;
	recordedBy: string | null;
	onlyForVisit: boolean;

	[key: string]: any;
	medicalPartyTypes: any;
  currentVisitId?: string[];
  severity_module?: string;
	hospital?: string;
  msoTypes?: string[];
  nextQueueId?: string[];
}

export interface IInclude {}

export interface ISort {
	[sortBy: string]: {
		dir: "asc" | "desc" | "";
		index: number;
	};
}

export interface IFilterMetaData {
	timezone?: string;
	locale?: string;
}
