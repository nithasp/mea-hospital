import { EMPTY, Observable, switchMap, tap } from "rxjs";
import { saveAs } from "file-saver";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { PaymentTypeDetailDialogWrapperComponent } from "@shared/components/wrapper/payment-type-detail-dialog-wrapper/payment-type-detail-dialog-wrapper.component";
import { DATE_PAYLOAD_FORMAT } from "@shared/constants/date-time";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import {
	DEFAULT_PAGE_SIZE,
	DIALOG_WIDTH,
	PDF_MIME_TYPE,
	TABLE_LOAD_DELAY,
	XLSX_MIME_TYPE
} from "@shared/constants/utility";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { AppointmentStatusEnum } from "@shared/enums/appointment-status.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PatientDetailDrawerEnum } from "@shared/enums/patient-detail-drawer.enum";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
import { RegistrationStatusEnum } from "@shared/enums/registration-status.enum";
import { UserPreferenceEnum } from "@shared/enums/user-preference.enum";
import { currentTimeZone, formatDate, getLocalUTCEndDateTime, getLocalUTCStartDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import {
	getCurrentInstitution,
	getDefaultErrorHandlerConfig,
	isEmptyObj,
	removeEmptyOrNullFromObject,
	setNullIfEmpty
} from "@shared/functions/utility.functions";
import { IDecodedInfo } from "@shared/models/interfaces/base/ICardReader";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { AppointmentViewModel } from "@shared/models/view/appointment.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { NoteAlertWrapperService } from "@shared/services/local-services/wrapper/note-alert-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { CardReaderDialogComponent } from "../card-reader-dialog/card-reader-dialog.component";
import { CardReaderPatientNotFoundComponent } from "../card-reader-patient-not-found/card-reader-patient-not-found.component";

@Component({
	selector: "app-appointment-list",
	templateUrl: "./appointment-list.component.html",
	styleUrls: ["./appointment-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class AppointmentListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("profilePicTemplate") profilePicTemplate: TemplateRef<any>;
	@ViewChild("nameTemplate") nameTemplate: TemplateRef<any>;
	@ViewChild("patientIdTemplate") patientIdTemplate: TemplateRef<any>;
	@ViewChild("citizenPassportTemplate") citizenPassportTemplate: TemplateRef<any>;
	@ViewChild("paymentTypeTemplate") paymentTypeTemplate: TemplateRef<any>;
	@ViewChild("registrationStatusTemplate") registrationStatusTemplate: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("ageTemplate") ageTemplate: TemplateRef<any>;
	@ViewChild("status") status!: TemplateRef<any>;

	@ViewChild("dobUnknownTemplate") dobUnknownTemplate: TemplateRef<any>;

	cardActionTemplate: TemplateRef<any>;
	organizationId: string;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.APPOINTMENT_PATIENT_LIST_PATIENTS);
	sessionFilterData: IFilterData;
	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;
	isDateFilterSet = false;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	pageConfig: ICommonFilters = {
		q: {
			filters: {
				appointmentStatuses: [],
				fromApptDatetime: getLocalUTCStartDateTime(),
				toApptDatetime: getLocalUTCEndDateTime(),
			},
			orSearches: {
				msoHospitalIdUlid: getCurrentInstitution(),
				msoClinicIdUlid: getCurrentInstitution()
			},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	patientDetail: PatientViewModel;
	patientId: string;
	hasWriteAccess: boolean;
	selectedDrawerPanel: string;
	listingTileEnum = ListingTileEnum;
	userPreferenceEnum = UserPreferenceEnum;
	patientDetailDrawerEnum = PatientDetailDrawerEnum;
	totalItems$: Observable<number>;
	totalItems: number = 0;
	triggerObs = true;
	patientData: AppointmentViewModel[] = [];
	columns: ITableColumn<AppointmentViewModel>[] = [];
	isApplyTodayFilter = true;
	patientStatusEnum = PatientStatusEnum;
	RegistrationStatusEnum = RegistrationStatusEnum;
	isCardReaderEnable: boolean = false;
	appointmentStatus: any[] = [];

	constructor(
		private companyWrapperService: CompanyWrapperService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private masterDataService: MasterDataService,
		private appointmentWrapperService: AppointmentWrapperService,
		private noteAlertStateService: NoteAlertStateService,
		private noteAlertWrapperService: NoteAlertWrapperService,
		private staffWrapperService: StaffWrapperService,
		private patientWrapperService: PatientWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private matDialog: MatDialog,
		private nidCardReaderService: NIDCardReaderService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	ngOnInit() {
		this.getCompanyDetails();
		this.updateAlertNoteCount();
		this.initComponent();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.columns = this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	doctorList = (pageConfig: ICommonFilters, search: string) => {
		if (!search) {
			return EMPTY;
		}
		pageConfig.q.searches = { staffFullName: search };
		return this.staffWrapperService.getAllDoctorListForAutocomplete(this.organizationId as string, pageConfig);
	};

	departmentList = (pageConfig: ICommonFilters, search: string) => {
		if (!search) {
			return EMPTY;
		}
		pageConfig.q.searches = { title: search };
		return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	updateAlertNoteCount() {
		this.noteAlertStateService.noteAlertCountUpdate$.pipe(this.pickUntil()).subscribe({
			next: data => {
				const patientList: AppointmentViewModel[] = this.patientData.filter(
					item => item.idUlid === data?.patientIdUlid
				);
				if (patientList.length) {
					patientList.forEach(item => (item.alertNoteCount = data?.noteCount));
				}
			}
		});
	}

	getAppointmentStatus() {
		return this.masterDataService
			.getMasterTypes(MasterDataEnum.APPOINTMENT_STATUS, [AppointmentStatusEnum.SCHEDULED, AppointmentStatusEnum.RE_SCHEDULED])
			.pipe(
				this.pickFirstOrUntil(),
				tap(response => {
					this.appointmentStatus = response.items.map((item: IMasterData) => item.idInt);
					this.pageConfig = {
						...this.pageConfig,
						q: {
							...this.pageConfig.q,
							filters: { ...this.pageConfig.q.filters, appointmentStatuses: this.appointmentStatus }
						}
					};
				})
			);
	}

	initComponent() {
		this.patientId = this.route.snapshot.queryParams["patientId"];
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();
		if (this.patientId) this.pageConfig.q = { filters: { patientId: this.patientId } };
		this.patientWrapperService.updatePatientCardCount();
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.registration].PATIENT_LIST
		);
	}

	setFilterConfig() {
		this.filterConfig = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					isMultiple: true,
					hasPlaceholder: true,
					showCheckbox: true,
					items: [
						{
							id: "patientId",
							displayValue$: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
							value: "Patient ID"
						},
						{
							id: "firstName",
							displayValue$: this.translocoService.selectTranslate("First Name", {}, "registration"),
							value: "First Name"
						},
						{
							id: "middleName",
							displayValue$: this.translocoService.selectTranslate("Middle Name", {}, "registration"),
							value: "Middle Name"
						},
						{
							id: "lastName",
							displayValue$: this.translocoService.selectTranslate("Last Name", {}, "registration"),
							value: "Last Name"
						},
						{
							id: "appointmentId",
							displayValue$: this.translocoService.selectTranslate("Appointment ID", {}, "registration"),
							value: "Appointment ID"
						},
						{
							id: "mobile",
							displayValue$: this.translocoService.selectTranslate("Contact No.", {}, "registration"),
							value: "Contact No."
						},
						{
							id: "citizenId",
							displayValue$: this.translocoService.selectTranslate("Citizen ID", {}, "registration"),
							value: "Citizen ID"
						},
						{
							id: "passport",
							displayValue$: this.translocoService.selectTranslate("Passport", {}, "registration"),
							value: "Passport"
						},
						{
							id: "nonThaiId",
							displayValue$: this.translocoService.selectTranslate("Non-Thai ID", {}, "registration"),
							value: "Non-Thai ID"
						},
						{
							id: "employeeId",
							displayValue$: this.translocoService.selectTranslate("Employee ID", {}, "registration"),
							value: "Employee ID"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			// {
			// 	name: FilterEnum.GROUP_DATE1,
			// 	type: "group_date",
			// 	isGroupControl: true,
			// 	config: {
			// 		changeType: "submit",
			// 		displayType: "radio",
			// 		showSelectionCount: true,
			// 		label$: this.translocoService.selectTranslate("Date Of Birth:", {}, "registration"),
			// 		items: [
			// 			{
			// 				id: "exactDate",
			// 				displayValue$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
			// 				data: {
			// 					label$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
			// 					type: "date",
			// 					placeholder$: this.translocoService.selectTranslate("Select Date", {}, "registration")
			// 				}
			// 			},
			// 			{
			// 				id: "dateRange",
			// 				displayValue$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
			// 				data: {
			// 					label$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
			// 					type: "date-range",
			// 					dateRangePlaceholder: {
			// 						startDate$: this.translocoService.selectTranslate("Start Date", {}, "registration"),
			// 						endDate$: this.translocoService.selectTranslate("End Date", {}, "registration")
			// 					}
			// 				}
			// 			}
			// 		]
			// 	} as IFilterGroupDateConfig
			// },
			{
				name: FilterEnum.GROUP_DATE2,
				type: "group_date",
				isGroupControl: true,
				config: {
					changeType: "submit",
					displayType: "radio",
					showSelectionCount: true,
					label$: this.translocoService.selectTranslate("Appointment Date", {}, "registration"),
					items: [
						{
							id: "exactDate",
							value: "Exact Date",
							data: {
								label$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("Select Date")
							}
						},
						{
							id: "dateRange",
							value: "Date Range",
							data: {
								label$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
								type: "date-range",
								dateRangePlaceholder: {
									startDate$: this.translocoService.selectTranslate("Start Date", {}, "registration"),
									endDate$: this.translocoService.selectTranslate("End Date", {}, "registration")
								}
							}
						}
					]
				} as IFilterGroupDateConfig
			}
		];
	}

	onReloadPage() {
		this.getDataFromObs();
	}

	handleIsFilterEmpty(data: boolean) {
		this.isFilterEmpty = data;
	}

	handleFilters(filterData: IFilterData) {
		if (this.isFilterEmpty) delete this.pageConfig.q.filters?.patientId;
		const searchText = filterData.groupSelectSearch1.searchText;
		const modifiedSearchText = setNullIfEmpty(searchText as string);
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds || [];

		let fromDob: string | null = null;
		let toDob: string | null = null;
		if (filterData.groupDate1?.selectedDateRange) {
			fromDob = filterData.groupDate1.selectedDateRange.begin as string;
			toDob = filterData.groupDate1.selectedDateRange.end as string;
		} else if (filterData.groupDate1?.selectedDate) {
			const date = formatDate(filterData.groupDate1.selectedDate, DATE_PAYLOAD_FORMAT);
			fromDob = date;
			toDob = date;
		}

		let toApptDatetime: string | null = null;
		let fromApptDatetime: string | null = null;
		if (filterData.groupDate2?.selectedDateRange) {
			this.isDateFilterSet = true;
			fromApptDatetime = getLocalUTCStartDateTime(filterData.groupDate2.selectedDateRange.begin as string);
			toApptDatetime = getLocalUTCEndDateTime(filterData.groupDate2.selectedDateRange.end as string);
		} else if (filterData.groupDate2?.selectedDate) {
			this.isDateFilterSet = true;
			const date = formatDate(filterData.groupDate2.selectedDate, DATE_PAYLOAD_FORMAT);
			fromApptDatetime = getLocalUTCStartDateTime(date);
			toApptDatetime = getLocalUTCEndDateTime(date);
		} else {
			this.isDateFilterSet = false;
		}

		this.pageConfig.q.orSearches = {
			parentAppointmentId: selectedItems.includes("appointmentId") ? [modifiedSearchText] : null,
			patientId: selectedItems.includes("patientId") ? modifiedSearchText : null,
			firstName: selectedItems.includes("firstName") ? modifiedSearchText : null,
			firstName_th: selectedItems.includes("firstName") ? modifiedSearchText : null,
			lastName: selectedItems.includes("lastName") ? modifiedSearchText : null,
			lastName_th: selectedItems.includes("lastName") ? modifiedSearchText : null,
			firstLastName:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : null,
			firstLastName_th:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : null,
			middleName: selectedItems.includes("middleName") ? modifiedSearchText : null,
			middleName_th: selectedItems.includes("middleName") ? modifiedSearchText : null,
			citizenId: selectedItems.includes("citizenId") ? modifiedSearchText : null,
			passport: selectedItems.includes("passport") ? modifiedSearchText : null,
			nonThaiId: selectedItems.includes("nonThaiId") ? modifiedSearchText : null,
			employeeId: selectedItems.includes("employeeId") ? modifiedSearchText : null,
			mobile: selectedItems.includes("mobile") ? modifiedSearchText : null
		};

		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			fromApptDatetime: fromApptDatetime,
			toApptDatetime: toApptDatetime,
			fromDob: fromDob,
			toDob: toDob,
			// id: selectedItems.includes("appointmentId") ? modifiedSearchText : null,
			// patientId: selectedItems.includes("patientId") ? modifiedSearchText : null,
			appointmentTypes: (filterData.autocompleteMasterInput1 as number[]) || [],
			primaryDoctorIdUlid: (filterData.autocompleteInput2 as string) || null,
			deptIdUlid: (filterData.autocompleteInput1 as string) || null
		};

		if (
			!isEmptyObj(removeEmptyOrNullFromObject(this.pageConfig.q.orSearches)) ||
			(this.pageConfig.q.filters.fromApptDatetime === getLocalUTCStartDateTime() &&
				this.pageConfig.q.filters.toApptDatetime === getLocalUTCEndDateTime())
		) {
			delete this.pageConfig.q.orSearches["msoHospitalIdUlid"];
			delete this.pageConfig.q.orSearches["msoClinicIdUlid"];
		} else {
			this.pageConfig.q.orSearches["msoHospitalIdUlid"] = getCurrentInstitution();
			this.pageConfig.q.orSearches["msoClinicIdUlid"] = getCurrentInstitution();
		}

		this.handlePageOnFiltersChange(this.pageConfig);
		this.getDataFromObs();
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.APPOINTMENT_PATIENT_LIST_PATIENTS);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
	}

	onExcelPdfExport(isPdf = false) {
		const excelPageConfig = {
			...this.pageConfig.q,
			downloadXlsx: true,
			exportFields: [
				"patientId",
				"patientName",
				"appointmentId",
				"appointmentDate",
				"appointmentStartTime",
				"appointmentStatus",
				"appointmentEndTime",
				"age",
				"citizenId",
				"nonthaiId",
				"passport",
				"doctor",
				"paymentType",
				"appointmentType"
			],
			metaData: {
				timezone: "UTC"
			}
		};

		delete excelPageConfig.pageSize;

		const endpoint = `export-appointments/organizations/${this.organizationId}`;
		this.masterDataService
			.getDocuments(isPdf ? PDF_MIME_TYPE : XLSX_MIME_TYPE, endpoint, { q: excelPageConfig })
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					saveAs(response, "Appointments");
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	applyTodayFilter() {
		if (!this.isDateFilterSet) {
			this.pageConfig.q.filters = {
				...this.pageConfig.q.filters,
				fromApptDatetime: getLocalUTCStartDateTime(),
				toApptDatetime: getLocalUTCEndDateTime()
			};
		}
	}

	getAppointmentPatientCount = (orgId: string | undefined) => {
		if (this.isApplyTodayFilter) this.applyTodayFilter();
		return this.getAppointmentStatus().pipe(
			this.pickFirstOrUntil(),
			switchMap(response => {
				return this.appointmentWrapperService.getAppointmentPatientCount(orgId as string, this.pageConfig);
			})
		);
	};

	getAppointmentList = (orgId: string | undefined) => {
		this.applyTodayFilter();
		return this.getAppointmentStatus()
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(() => {
					return this.appointmentWrapperService.getAppointments(orgId as string, this.pageConfig);
				})
			)
			.pipe(
				tap(response => {
					if (this.isCardReaderEnable && !response.items.length) {
						this.openPatientNotFoundDialog();
					}
				})
			);
	};

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.getDataFromObs();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getDataFromObs();
	}

	setTableConfig() {
		return [
			{
				columnLabel: this.translocoService.selectTranslate("Profile Pic", {}, "registration"),
				valueFieldPath: null,
				fieldId: "profilePic",
				cellTemplate: this.profilePicTemplate,
				width: "85px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Patient Name", {}, "registration"),
				valueFieldPath: null,
				fieldId: "firstLastName",
				sortable: true,
				cellTemplate: this.nameTemplate,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
				valueFieldPath: null,
				cellTemplate: this.patientIdTemplate,
				fieldId: "patientId",
				width: "100px",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Appointment ID", {}, "registration"),
				valueFieldPath: ["parentAppointmentId"],
				fieldId: "parentAppointmentId",
				sortable: true,
				width: "150px",
				show: true,
				disabled: true,
			},
			{
				columnLabel: this.translocoService.selectTranslate("VN/AN", {}, "registration"),
				valueFieldPath: ["visitNumber"],
				fieldId: "vnAn",
				sortable: true,
				width: "150px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Sex", {}, "registration"),
				valueFieldPath: ["gender"],
				fieldId: "gender",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate(["Citizen ID/ Passport"], {}, "registration"),
				valueFieldPath: null,
				fieldId: "citizenPassportId",
				cellTemplate: this.citizenPassportTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Non-Thai ID Card", {}, "registration"),
				valueFieldPath: ["nonThaiId"],
				fieldId: "nonThai",
				sortable: true,
				width: "100px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Apt. Date Time", {}, "registration"),
				valueFieldPath: null,
				fieldId: "aptDateTime",
				sortable: true,
				width: "150px",
				show: true
			},
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Visit Type", {}, "registration"),
			// 	valueFieldPath: ["appointmentTypeValue"],
			// 	fieldId: "visitType",
			// 	sortable: true,
			// 	width: "100px",
			// 	show: true
			// },
			{
				columnLabel: this.translocoService.selectTranslate("Doctor", {}, "registration"),
				valueFieldPath: null,
				fieldId: "doctor",
				sortable: true,
				width: "15%",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Age", {}, "registration"),
				valueFieldPath: null,
				fieldId: "age",
				cellTemplate: this.ageTemplate,
				sortable: true,
				width: "100px",
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("Date of Birth", {}, "registration"),
				valueFieldPath: null,
				fieldId: "dob",
				width: "100px",
				cellTemplate: this.dobUnknownTemplate,
				type: "date",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Payment Type", {}, "registration"),
				valueFieldPath: null,
				fieldId: "paymentType",
				width: "100px",
				cellTemplate: this.paymentTypeTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Appointment Type", {}, "registration"),
				valueFieldPath: ["appointmentTypeValue"],
				fieldId: "appointmentType",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Appointment Status", {}, "registration"),
				valueFieldPath: null,
				fieldId: "createdAt",
				cellTemplate: this.status,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Registraion Status", {}, "registration"),
				valueFieldPath: null,
				fieldId: "registrationStatus",
				width: "100px",
				cellTemplate: this.registrationStatusTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Action", {}, "registration"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			}
		] as ITableColumn<AppointmentViewModel>[];
	}

	getDataFromObs() {
		this.triggerObs = !this.triggerObs;
	}

	onResponseReceived(data: AppointmentViewModel[]) {
		this.patientData = data;
	}

	openPaymentTypeDetailDialog(selectedPaymentMethod: IChipSet, appoitmentViewModel: AppointmentViewModel) {
		const dialogRef = this.matDialog.open(PaymentTypeDetailDialogWrapperComponent, {
			autoFocus: false,
			width: "898px",
			height: "405px",
			data: {
				patientId: appoitmentViewModel.patientIdUlid,
				selectedPaymentMethod
			}
		});
	}

	openPatientNotFoundDialog() {
		const cardData = this.nidCardReaderService.getCurrentCardData();
		this.matDialog
			.open(CardReaderPatientNotFoundComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					cardData
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: (response: { addNew: boolean; tryAgain: boolean }) => {
					if (response) {
						if (response.addNew && !response.tryAgain)
							this.router.navigate(["../register-patient"], {
								relativeTo: this.route,
								state: { isCardReaderEnable: this.isCardReaderEnable }
							});
						else if (!response.addNew && response.tryAgain) {
							this.nidCardReaderService.close();
							this.openCardReaderDialog();
						} else this.nidCardReaderService.close();
					}
				}
			});
	}

	openCardReaderDialog() {
		this.matDialog
			.open(CardReaderDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH
				// data: {}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: NIDData => {
					if (!NIDData) return;
					this.pageConfig.page = 1;
					this.handleNIDCardSearch(NIDData);
				}
			});
	}

	private getCompanyDetails() {
		this.companyWrapperService
			.getFirstCompanyDetails()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					if (!data.idUlid) return;
					this.organizationId = data.idUlid;
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	handleQRFilterSearch(qrId: string) {
		if (this.pageConfig.q.filters?.fromApptDatetime || this.pageConfig.q.filters?.toApptDatetime) {
			this.isApplyTodayFilter = false;
			const date = {
				fromApptDatetime: this.pageConfig.q.filters?.fromApptDatetime,
				toApptDatetime: this.pageConfig.q.filters?.toApptDatetime
			};
			this.pageConfig.q = {
				filters: { fromApptDatetime: date?.fromApptDatetime, toApptDatetime: date?.toApptDatetime, patientId: qrId },
				pageSize: 15
			};
		} else {
			this.pageConfig.q = { filters: { patientId: qrId }, pageSize: 15 };
		}
		this.getDataFromObs();
	}

	handleNIDCardSearch(NIDData: IDecodedInfo) {
		this.isCardReaderEnable = true;
		this.pageConfig.q = {
			filters: {
				citizenId: NIDData.NID_Number,
				firstName: NIDData.English.FirstName,
				lastName: NIDData.English.LastName,
				dob: NIDData.BirthDate,
				firstName_th: NIDData.Thai.FirstName,
				lastName_th: NIDData.Thai.LastName
			},
			pageSize: 15
		};
		this.getDataFromObs();
	}

	createVisitRoute(patientId: string, appointmentId: string) {
		this.router.navigate(["..", patientId, "appointments", appointmentId, "create-visit"], { relativeTo: this.route });
	}

	protected addNewPatient(idUlid: string, appointmentId: string): void {
		this.router.navigate([`../${idUlid}/edit`], {
			relativeTo: this.route,
			queryParams: {
				isAppointmentVisit: true,
				appointmentId: appointmentId
			}
		});
	}
}
