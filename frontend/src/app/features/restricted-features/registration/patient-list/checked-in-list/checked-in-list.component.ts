import { EMPTY, Observable, switchMap, tap } from "rxjs";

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
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PatientDetailDrawerEnum } from "@shared/enums/patient-detail-drawer.enum";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
import { UserPreferenceEnum } from "@shared/enums/user-preference.enum";
import { formatDate, getLocalUTCEndDateTime, getLocalUTCStartDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getCurrentInstitution, getDefaultErrorHandlerConfig, isEmptyObj, removeEmptyOrNullFromObject, setNullIfEmpty } from "@shared/functions/utility.functions";
import { IDecodedInfo } from "@shared/models/interfaces/base/ICardReader";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig,
	IMultipleCheckboxFilterconfig
} from "@shared/models/interfaces/computed/IFilter";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { VisitViewModel } from "@shared/models/view/visit.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";
import { AppointmentWrapperService } from "@shared/services/local-services/wrapper/appointment-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { CardReaderDialogComponent } from "../card-reader-dialog/card-reader-dialog.component";
import { CardReaderPatientNotFoundComponent } from "../card-reader-patient-not-found/card-reader-patient-not-found.component";
import { VisitCancelPayload } from "@shared/models/payload/appointment.payload";
import { CancelVisitDialogComponent } from "../register-patient/creat-visit-form/cancel-visit-dialog/cancel-visit-dialog.component";
import { translateFirstLastName } from "@shared/functions/translation.functions";

@Component({
	selector: "app-checked-in-list",
	templateUrl: "./checked-in-list.component.html",
	styleUrls: ["./checked-in-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class CheckedInListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("profilePicTemplate") profilePicTemplate: TemplateRef<any>;
	@ViewChild("nameTemplate") nameTemplate: TemplateRef<any>;
	@ViewChild("ageTemplate") ageTemplate: TemplateRef<any>;
	@ViewChild("patientIdTemplate") patientIdTemplate: TemplateRef<any>;
	@ViewChild("citizenPassportTemplate") citizenPassportTemplate: TemplateRef<any>;
	@ViewChild("paymentTypeTemplate") paymentTypeTemplate: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("status") status!: TemplateRef<any>;
	@ViewChild("dobUnknownTemplate") dobUnknownTemplate: TemplateRef<any>;

	cardActionTemplate: TemplateRef<any>;
	organizationId: string;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CHECKED_IN_PATIENT_LIST_PATIENTS);
	sessionFilterData: IFilterData;
	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;
	patientStatusEnum = PatientStatusEnum;
	pageConfig: ICommonFilters = {
		q: {
			filters: {
				appointmentStatuses: [],
				fromVisitDatetime: getLocalUTCStartDateTime(),
				toVisitDatetime: getLocalUTCEndDateTime(),
        msoHospitalIdUlid: getCurrentInstitution()
			},
			searches: {},
			orSearches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	hasWriteAccess: boolean;
	listingTileEnum = ListingTileEnum;
	userPreferenceEnum = UserPreferenceEnum;
	totalItems$: Observable<number>;
	totalItems: number = 0;
	triggerObs = true;
	isDateFilterSet = false;
	isApplyTodayFilter = true;
  filterDepartmentId: string | null;

	patientData: VisitViewModel[] = [];
	columns: ITableColumn<VisitViewModel>[] = [];
	patientDetail: PatientViewModel;
	selectedDrawerPanel: string;
	patientDetailDrawerEnum = PatientDetailDrawerEnum;
	isCardReaderEnable: boolean = false;
  checkedId: number;
  patientId: string;

	constructor(
		private companyWrapperService: CompanyWrapperService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private router: Router,
		private route: ActivatedRoute,
		private masterDataService: MasterDataService,
		private appointmentWrapperService: AppointmentWrapperService,
		private patientWrapperService: PatientWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private staffWrapperService: StaffWrapperService,
		private autocompleteService: AutocompleteService,
		private noteAlertStateService: NoteAlertStateService,
		private matDialog: MatDialog,
		private nidCardReaderService: NIDCardReaderService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	departmentList = (pageConfig: ICommonFilters, search: string) => {
		
		pageConfig.q.searches = { title: search };
		return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	stations = (pageConfig: ICommonFilters, search: string) => {
		
		return this.autocompleteService.getMasterType(MasterDataEnum.FACILITY_RESOURCE_TYPES).pipe(
			tap(response => {
				const resourceTypeId = response.filter(value => value.value === FacilityResourceTypesEnum.NURSE_STATION)[0].id;
        if(this.filterDepartmentId){
          pageConfig.q.filters = {
            facilityResourceType: resourceTypeId as number,
            status: true,
            departmentIdUlids : [this.filterDepartmentId]
          };
        }else{
          pageConfig.q.filters = {
            facilityResourceType: resourceTypeId as number,
            status: true,
          };
        }
				
				pageConfig.q.searches = { title: search };
			}),
			switchMap(response => {
				return this.nurseStationWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
			})
		);
	};

	doctorList = (pageConfig: ICommonFilters, search: string) => {
		
		pageConfig.q.searches = { staffFullName: search };
    if(this.filterDepartmentId){
      pageConfig.q.filters = {
        department : this.filterDepartmentId
      }
    }
    
		return this.staffWrapperService.getAllDoctorListForAutocomplete(this.organizationId as string, pageConfig);
	};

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

	updateAlertNoteCount() {
		this.noteAlertStateService.noteAlertCountUpdate$.pipe(this.pickUntil()).subscribe({
			next: data => {
				const patientList: VisitViewModel[] = this.patientData.filter(item => item.idUlid === data?.patientIdUlid);
				if (patientList.length) {
					patientList.forEach(item => (item.alertNoteCount = data?.noteCount));
				}
			}
		});
	}

	getAppointmentStatus() {
		return this.masterDataService
			.getMasterTypes(MasterDataEnum.VISIT_STATUS, [
				OpdVisitStatusEnum.DOCTOR_CHECKED_IN,
				OpdVisitStatusEnum.FORWARD_TO_DOCTOR,
				OpdVisitStatusEnum.NURSE_CHECKED_IN,
        OpdVisitStatusEnum.CHECKED_IN
			])
			.pipe(
				this.pickFirstOrUntil(),
				tap(response => {
					const statuses = response.items.map(item => item.idInt);
          this.checkedId = response.items.find(item => item.label === OpdVisitStatusEnum.CHECKED_IN)?.idInt ?? 0
					this.pageConfig = {
						...this.pageConfig,
						q: { ...this.pageConfig.q, filters: { ...this.pageConfig.q.filters, visitStatuses: statuses } }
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
							id: "visitId",
							displayValue$: this.translocoService.selectTranslate("Visit ID", {}, "registration"),
							value: "Visit ID"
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
			{
				name: FilterEnum.GROUP_DATE1,
				type: "group_date",
				isGroupControl: true,
				config: {
					changeType: "submit",
					displayType: "radio",
					showSelectionCount: true,
					label$: this.translocoService.selectTranslate("Date Of Birth:", {}, "registration"),
					items: [
						{
							id: "exactDate",
							displayValue$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
							data: {
								label$: this.translocoService.selectTranslate("Exact Date", {}, "registration"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("Select Date", {}, "registration")
							}
						},
						{
							id: "dateRange",
							displayValue$: this.translocoService.selectTranslate("Date Range", {}, "registration"),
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
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT1,
				type: "autocomplete",
				config: {
					dataObs$: this.departmentList.bind(this),
					placeholder$: this.translocoService.selectTranslate("", {}, "registration"),
					isPaginatedData: true,
					isAsyncData: true,
					headerText$: this.translocoService.selectTranslate("Department", {}, "registration"),
					multiple: false,
					changeType: "submit",
					searchable: true
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT2,
				type: "autocomplete",
				config: {
					dataObs$: this.doctorList.bind(this),
					placeholder$: this.translocoService.selectTranslate("", {}, "registration"),
					isPaginatedData: true,
					isAsyncData: true,
					headerText$: this.translocoService.selectTranslate("Primary Doctor", {}, "registration"),
          isDependent: true,
          dependsOn: [FilterEnum.AUTOCOMPLETE_INPUT1],
          dependencyCb: (dependencyName, value) => {
            if(value){
              this.filterDepartmentId = value;
            }
          },
					multiple: false,
					changeType: "submit",
					searchable: true
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT3,
				type: "autocomplete",
				config: {
					dataObs$: this.stations.bind(this),
					placeholder$: this.translocoService.selectTranslate("", {}, "registration"),
					isPaginatedData: true,
					isAsyncData: true,
					headerText$: this.translocoService.selectTranslate("Station", {}, "registration"),
          isDependent: true,
          dependsOn: [FilterEnum.AUTOCOMPLETE_INPUT1],
          dependencyCb: (dependencyName, value) => {
            if(value){
              this.filterDepartmentId = value;
            }
          },
					multiple: false,
					changeType: "submit",
					searchable: true
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.GROUP_DATE2,
				type: "group_date",
				isGroupControl: true,
				config: {
					changeType: "submit",
					displayType: "radio",
					showSelectionCount: true,
					label$: this.translocoService.selectTranslate("Visit Date:", {}, "registration"),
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
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX1,
				type: "multiple_checkbox",
				config: {
					headerText$: this.translocoService.selectTranslate("Payer Type:", {}, "registration"),
					isAsyncData: true,
					isPaginatedData: false,
					changeType: "submit",
					type: MasterDataEnum.PAYMENT_TYPES,
					multiple: true,
					showSelectionCount: true
				} as IMultipleCheckboxFilterconfig
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CHECKED_IN_PATIENT_LIST_PATIENTS);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
	}

	handleFilters(filterData: IFilterData) {
		if (this.isFilterEmpty) {
			delete this.pageConfig.q.filters?.patientId;
			this.isApplyTodayFilter = true;
		}
		const searchText = filterData.groupSelectSearch1.searchText;
		const modifiedSearchText = setNullIfEmpty(searchText as string);
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds || [];

		let fromDob: string | null = null;
		let toDob: string | null = null;
		if (filterData.groupDate1.selectedDateRange) {
			fromDob = filterData.groupDate1.selectedDateRange.begin as string;
			toDob = filterData.groupDate1.selectedDateRange.end as string;
		} else if (filterData.groupDate1.selectedDate) {
			const date = formatDate(filterData.groupDate1.selectedDate, DATE_PAYLOAD_FORMAT);
			fromDob = date;
			toDob = date;
		}

		let fromVisitDatetime: string | null = null;
		let toVisitDatetime: string | null = null;
		if (filterData.groupDate2.selectedDateRange) {
			this.isDateFilterSet = true;
			fromVisitDatetime = getLocalUTCStartDateTime(filterData.groupDate2.selectedDateRange.begin as string);
			toVisitDatetime = getLocalUTCEndDateTime(filterData.groupDate2.selectedDateRange.end as string);
		} else if (filterData.groupDate2.selectedDate) {
			this.isDateFilterSet = true;
			const date = formatDate(filterData.groupDate2.selectedDate, DATE_PAYLOAD_FORMAT);
			fromVisitDatetime = getLocalUTCStartDateTime(date);
			toVisitDatetime = getLocalUTCEndDateTime(date);
		} else {
			this.isDateFilterSet = false;
		}

		this.pageConfig.q.orSearches = {
			patientId: selectedItems.includes("patientId") ? modifiedSearchText : null,
			firstName: selectedItems.includes("firstName") ? modifiedSearchText : null,
			firstName_th: selectedItems.includes("firstName") ? modifiedSearchText : null,
			lastName: selectedItems.includes("lastName") ? modifiedSearchText : null,
			lastName_th: selectedItems.includes("lastName") ? modifiedSearchText : null,
			middleName: selectedItems.includes("middleName") ? modifiedSearchText : null,
			middleName_th: selectedItems.includes("middleName") ? modifiedSearchText : null,
      firstLastName:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : null,
			firstLastName_th:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : null,
			visitId: selectedItems.includes("visitId") ? modifiedSearchText : null,
			citizenId: selectedItems.includes("citizenId") ? modifiedSearchText : null,
			passport: selectedItems.includes("passport") ? modifiedSearchText : null,
			nonThaiId: selectedItems.includes("nonThaiId") ? modifiedSearchText : null,
			employeeId: selectedItems.includes("employeeId") ? modifiedSearchText : null,
			mobile: selectedItems.includes("mobile") ? modifiedSearchText : null
		};

		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			// patientId: selectedItems.includes("patientId") ? modifiedSearchText : null,
			// visitId: selectedItems.includes("visitId") ? modifiedSearchText : null,
			paymentTypes: (filterData.multipleCheckbox1 as number[]) || [],
			fromVisitDatetime: fromVisitDatetime,
			toVisitDatetime: toVisitDatetime,
			fromDob: fromDob,
			toDob: toDob,
			deptIdUlid: (filterData.autocompleteInput1 as string) || null,
			primaryDoctorIdUlid: (filterData.autocompleteInput2 as string) || null,
			nsIdUlid: (filterData.autocompleteInput3 as string) || null
		};

		if (!isEmptyObj(removeEmptyOrNullFromObject(this.pageConfig.q.orSearches))) {
      delete this.pageConfig.q.filters['msoHospitalIdUlid'];
    } else {
			this.pageConfig.q.filters['msoHospitalIdUlid'] = getCurrentInstitution();
		}

		this.handlePageOnFiltersChange(this.pageConfig);
		this.getDataFromObs();
	}

	handleIsFilterEmpty(data: boolean) {
		this.isFilterEmpty = data;
	}

	applyTodayFilter() {
		if (!this.isDateFilterSet) {
			this.pageConfig.q.filters = {
				...this.pageConfig.q.filters,
				fromVisitDatetime: getLocalUTCStartDateTime(),
				toVisitDatetime: getLocalUTCEndDateTime()
			};
		}
	}

	getAppointmentPatientCount = (orgId: string | undefined) => {
		if (this.isApplyTodayFilter) this.applyTodayFilter();
		return this.getAppointmentStatus().pipe(
			this.pickFirstOrUntil(),
			switchMap(response => this.appointmentWrapperService.getVisitPatientCount(orgId as string, this.pageConfig))
		);
	};

	onResponseReceived(data: VisitViewModel[]) {
		this.patientData = data;
	}

	getCheckedInnList = (orgId: string | undefined) => {
		this.applyTodayFilter();
		return this.getAppointmentStatus()
			.pipe(
				this.pickFirstOrUntil(),
				switchMap(response => {
					return this.appointmentWrapperService.getVisits(orgId as string, this.pageConfig);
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

	onReloadPage() {
		this.getDataFromObs();
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.getDataFromObs();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getDataFromObs();
	}

  handleClearSelection(){
    this.filterDepartmentId = null;
    (this.filterConfig[3].config as IFilterAutoCompleteConfig).dataObs$ = this.doctorList.bind(this, this.pageConfig, "");
    (this.filterConfig[4].config as IFilterAutoCompleteConfig).dataObs$ = this.stations.bind(this,this.pageConfig, "");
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
				columnLabel: this.translocoService.selectTranslate("VN/AN", {}, "registration"),
				valueFieldPath: ["visitId"],
				fieldId: "vnAn",
				sortable: true,
				width: "15%",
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
				width: "100px",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Apt. Date Time", {}, "registration"),
				valueFieldPath: ["startDateTime"],
				fieldId: "startDateTime",
				sortable: true,
				width: "100px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Visit Type", {}, "registration"),
				valueFieldPath: ["visitTypeValue"],
				fieldId: "visitType",
				sortable: true,
				width: "100px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Doctor", {}, "registration"),
				valueFieldPath: null,
				fieldId: "doctor",
				sortable: true,
				width: "150px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("OPD/IPD", {}, "registration"),
				valueFieldPath: ["visitOriginValue"],
				fieldId: "stationType",
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Nurse Station", {}, "registration"),
				valueFieldPath: ["nurseStationValue"],
				fieldId: "nurseStation",
				width: "150px",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Age", {}, "registration"),
				valueFieldPath: null,
				fieldId: "age",
				cellTemplate: this.ageTemplate,
				sortable: true,
				width: "15%",
				show: false,
				disabled: true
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
				cellTemplate: this.paymentTypeTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Arrive By", {}, "registration"),
				valueFieldPath: ["arrivedByValue"],
				fieldId: "arrivedByValue",
				sortable: true,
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
		] as ITableColumn<VisitViewModel>[];
	}

	getDataFromObs() {
		this.triggerObs = !this.triggerObs;
	}

	openPaymentTypeDetailDialog(selectedPaymentMethod: IChipSet, appoitmentViewModel: VisitViewModel) {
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

	handleQRFilterSearch(qrId: string) {
		if (this.pageConfig.q.filters?.fromVisitDatetime || this.pageConfig.q.filters?.toVisitDatetime) {
			this.isApplyTodayFilter = false;
			const date = {
				fromVisitDatetime: this.pageConfig.q.filters?.fromVisitDatetime,
				toVisitDatetime: this.pageConfig.q.filters?.toVisitDatetime
			};
			this.pageConfig.q = {
				filters: {
					fromVisitDatetime: date?.fromVisitDatetime,
					toVisitDatetime: date?.toVisitDatetime,
					patientId: qrId
				},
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

	editVisitRoute(patientId: string , visitId: string) {
		this.router.navigate([`../${patientId}/visit/${visitId}/view-visit`], { relativeTo: this.route });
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


  openCancelVisitDialog(visit: VisitViewModel) {
		const cancelVisitChips =
	      [
					{
						id: visit.visitIdUlid,
						value: visit.visitId
					} as IChipSet
			  ];
	this.matDialog.open(CancelVisitDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				cancelVisitChips,
				description: this.translocoService.selectTranslate(
					"CANCEL_VISIT_DESCRIPTION",
					{ patientName: `"${translateFirstLastName(visit?.patientData, this.translocoService.getActiveLang())}"` },
					"registration"
				)
			}
		}).afterClosed()
    .pipe(this.pickFirstOrUntil())
    .subscribe({
      next: response => {
        if (response) {
          const message = this.translocoService.translate("Patient visit cancelled successfully", {}, "registration");
          this.utilityService.showSnackBarCloseLabel(message);
          this.getDataFromObs();
        }
      }
    });
}
}
