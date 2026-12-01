import { map, Observable, of, switchMap, tap, timer } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { FormControl } from "@angular/forms";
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
	MODAL_HEIGHT_FULL,
	MODAL_WIDTH_FULL,
	TABLE_LOAD_DELAY
} from "@shared/constants/utility";
import { AgeDisplayFormatEnum } from "@shared/enums/age-display-format.enum";
import { AppointmentStatusEnum } from "@shared/enums/appointment-status.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { HistoryLogEnum } from "@shared/enums/history-log.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { PatientDetailDrawerEnum } from "@shared/enums/patient-detail-drawer.enum";
import { PatientStatusEnum } from "@shared/enums/patient-status.enum";
import { PayerTypeApi } from "@shared/enums/payer-duplication.enum";
import { PaymentTypeEnum } from "@shared/enums/payment-type.enum";
import { RegistrationStatusEnum } from "@shared/enums/registration-status.enum";
import { UserPreferenceEnum } from "@shared/enums/user-preference.enum";
import { formatDate, getLocalUTCEndDateTime, getLocalUTCStartDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { translateFirstLastName } from "@shared/functions/translation.functions";
import {
	deepClone,
	getCurrentInstitution,
	getDefaultErrorHandlerConfig,
	isEmptyObj,
	isFilterApplied,
	removeEmptyOrNullFromObject,
	setNullIfEmpty
} from "@shared/functions/utility.functions";
import { IDecodedInfo } from "@shared/models/interfaces/base/ICardReader";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { IPaymentTypes } from "@shared/models/interfaces/http/IPaymentTypes";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { PatientViewModel } from "@shared/models/view/patient.view";
import { PayerCorpPlanItemViewModel } from "@shared/models/view/payer-company-contract-mgmt.view";
import { PayerGovenmentPlanItemViewModel } from "@shared/models/view/payer-govenment-mgmt-plan";
import { PayerInsurePlanItemViewModel } from "@shared/models/view/payer-insurance-mgmt.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { NoteAlertStateService } from "@shared/services/global-services/state/note-alert-state.service";
import { NIDCardReaderService } from "@shared/services/local-services/state/nid-card-reader.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { PatientWrapperService } from "@shared/services/local-services/wrapper/patient-wrapper.service";
import { PayerTypeWrapperService } from "@shared/services/local-services/wrapper/payer-type-wrapper.service";
import { PaymentTypeWrapperService } from "@shared/services/local-services/wrapper/payment-type-wrapper.service";
import { IChipSet } from "@ui/chips/chips.interfaces";
import { IRadio } from "@ui/controls/input-radio/input-radio.interfaces";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { CardReaderDialogComponent } from "../card-reader-dialog/card-reader-dialog.component";
import { CardReaderPatientNotFoundComponent } from "../card-reader-patient-not-found/card-reader-patient-not-found.component";
import { MergePatientModalComponent } from "../merge-patient-modal/merge-patient-modal.component";

import { DeletePatientDialogComponent } from "./delete-patient-dialog/delete-patient-dialog.component";
import { VisitStatusEnum } from "@shared/enums/visit-status.enum";

@Component({
	selector: "app-registered-patient-list",
	templateUrl: "./registered-patient-list.component.html",
	styleUrls: ["./registered-patient-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "registration" }]
})
export class RegisteredPatientListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("profilePicTemplate") profilePicTemplate: TemplateRef<any>;
	@ViewChild("nameTemplate") nameTemplate: TemplateRef<any>;
	@ViewChild("patientIdTemplate") patientIdTemplate: TemplateRef<any>;
	@ViewChild("citizenPassportTemplate") citizenPassportTemplate: TemplateRef<any>;
	@ViewChild("dobUnknownTemplate") dobUnknownTemplate: TemplateRef<any>;
	@ViewChild("paymentTypeTemplate") paymentTypeTemplate: TemplateRef<any>;
	@ViewChild("paymentPlanTemplate") paymentPlanTemplate: TemplateRef<any>;
	@ViewChild("ageTemplate") ageTemplate: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;
	@ViewChild("status") status!: TemplateRef<any>;

	protected readonly RegistrationStatusEnum = RegistrationStatusEnum;

	cardActionTemplate: TemplateRef<any>;
	ageDisplayFormatEnum = AgeDisplayFormatEnum;
	patientData: PatientViewModel[] = [];
	patientDetail: PatientViewModel;
	columns: ITableColumn<PatientViewModel>[] = [];
	rowSelected: PatientViewModel[] = [];
	userData: AppUserViewModel = {} as AppUserViewModel;
	totalItems$: Observable<number>;
	totalItems: number = 0;
	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	patientStatusEnum = PatientStatusEnum;
	userPreferenceEnum = UserPreferenceEnum;
	isRowSelectable = false;
	isMultiRowSelectable = false;
	isMergePatient = true;
	rowSelectionFormatter: ITableRowSelectionFormatter = {};
	patientDetailDrawerEnum = PatientDetailDrawerEnum;
	triggerObs = true;
	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.REGISTRATION_PATIENT_LIST_PATIENTS);
	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;
	pageConfig: ICommonFilters = {
		q: {
			filters: {
				msoHospitalIdUlid: getCurrentInstitution()
			},
			searches: {},
			orSearches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};
	protected companyNameFilter: ICommonFiltersV2 | any = {
		page_no: 1,
		page_size: 15
	};
	organizationId: string;
	historyLogEnum = HistoryLogEnum;
	selectedPatientForMerge: PatientViewModel[] = [];
	appointmentTypes: number[] = [];
	appointmentStatuses: number[] = [];
	visitStatuses: number[] = [];
	selectedDrawerPanel: string;
	isCardReaderEnable: boolean = false;
	isDateFilterApplied = false;

	protected payerTypeControl = new FormControl<IPaymentTypes | null>(null);
	protected companyControl = new FormControl<
		PayerInsurePlanItemViewModel | PayerCorpPlanItemViewModel | PayerGovenmentPlanItemViewModel | null
	>(null);
	protected paymentPlanControl = new FormControl<Array<number> | null>(null);
	protected payerTypeData$: Observable<IRadio[]> = timer(0).pipe(
		switchMap(() => this._paymentTypeWrapperService.getPaymentTypes(this.organizationId)),
		map(res => {
			return res.map(element => {
				const radioData: IRadio = {
					label: element.label ?? element.value,
					thaiLabel: (element.thaiValue as string) ?? "-",
					value: element.data
				};

				return radioData;
			});
		})
	);
	protected companyResetFlag = false;
	protected ccPlanResetFlag = false;

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private utilityService: UtilityService,
		private patientWrapperService: PatientWrapperService,
		private matDialog: MatDialog,
		private companyWrapperService: CompanyWrapperService,
		private noteAlertStateService: NoteAlertStateService,
		private masterDataService: MasterDataService,
		private nidCardReaderService: NIDCardReaderService,
		private _payerTypeWrapperService: PayerTypeWrapperService,
		private _paymentTypeWrapperService: PaymentTypeWrapperService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	protected companyNameFromApi = (filters: ICommonFiltersV2 | any) => {
		delete filters.search_in;

		switch (this.payerTypeControl.value?.paymentMethod.label) {
			case PaymentTypeEnum.GOVERNMENT_MANAGEMENT: {
				filters.payer_type = PayerTypeApi.GOVERNMENT_MANAGEMENT;
				break;
			}
			case PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT: {
				filters.payer_type = PayerTypeApi.CORPORATE_COMPANY_CONTRACT;
				filters.search_in = "company_name";
				break;
			}
			case PaymentTypeEnum.INSURANCE: {
				filters.payer_type = PayerTypeApi.INSURANCE_MANAGEMENT;
				break;
			}
			default: {
				return of([]);
			}
		}

		return this._payerTypeWrapperService.getCompanyNameApi(filters);
	};

	protected companyPlanApi = (filters: ICommonFiltersV2 | any) => {
		if (!this.companyControl.value) {
			return of([]);
		}

		switch (this.payerTypeControl.value?.paymentMethod.label) {
			case PaymentTypeEnum.GOVERNMENT_MANAGEMENT: {
				filters.company_id = (this.companyControl.value as PayerGovenmentPlanItemViewModel).goverment_id;
				filters.payer_type = PayerTypeApi.GOVERNMENT_MANAGEMENT;
				break;
			}
			case PaymentTypeEnum.CORPORATE_COMPANY_CONTRACT: {
				filters.company_id = (this.companyControl.value as PayerCorpPlanItemViewModel).company_id;
				filters.payer_type = PayerTypeApi.CORPORATE_COMPANY_CONTRACT;
				break;
			}
			case PaymentTypeEnum.INSURANCE: {
				filters.company_id = (this.companyControl.value as PayerInsurePlanItemViewModel).company_id;
				filters.payer_type = PayerTypeApi.INSURANCE_MANAGEMENT;
				break;
			}
			default: {
				return of([]);
			}
		}

		return this._payerTypeWrapperService.getCompanyPlanApi(filters);
	};

	ngOnInit() {
		this._getCompanyDetails();
		this.setDefaultPage(this.pageConfig);
		this.initiateComponent();
		this.updateAlertNoteCount();
		this.getAppointmentStatus();
		this.getVisitStatus();
	}

	getAppointmentStatus() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.APPOINTMENT_STATUS, [AppointmentStatusEnum.SCHEDULED])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response.items.length) this.appointmentStatuses = response.items.map((item: IMasterData) => item.idInt);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getVisitStatus() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.VISIT_STATUS, [VisitStatusEnum.CHECKED_IN])
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response.items.length) this.visitStatuses = response.items.map((item: IMasterData) => item.idInt);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	updateAlertNoteCount() {
		this.noteAlertStateService.noteAlertCountUpdate$.pipe(this.pickUntil()).subscribe({
			next: data => {
				const patientList: PatientViewModel[] = this.patientData.filter(item => item.idUlid === data?.patientIdUlid);
				if (patientList.length) {
					patientList.forEach(item => (item.alertNoteCount = data?.noteCount));
				}
			}
		});
	}

	initiateComponent() {
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();
		this.patientWrapperService.updatePatientCardCount();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.columns = this.allPatientListTableConfig();
			this.setRowSelectionFormatter();
		}, TABLE_LOAD_DELAY);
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
							id: "id",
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
			}
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.REGISTRATION_PATIENT_LIST_PATIENTS);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		}
	}

	onPageReload() {
		this.getDataFromObs();
	}

	handleFilters(filterData: IFilterData) {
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
			this.isDateFilterApplied = true;
			fromVisitDatetime = getLocalUTCStartDateTime(filterData.groupDate2.selectedDateRange.begin as string);
			toVisitDatetime = getLocalUTCEndDateTime(filterData.groupDate2.selectedDateRange.end as string);
		} else if (filterData.groupDate2.selectedDate) {
			this.isDateFilterApplied = true;
			const date = formatDate(filterData.groupDate2.selectedDate, DATE_PAYLOAD_FORMAT);
			fromVisitDatetime = getLocalUTCStartDateTime(date);
			toVisitDatetime = getLocalUTCEndDateTime(date);
		} else {
			this.isDateFilterApplied = false;
		}

		this.pageConfig.q.orSearches = {
			id: selectedItems.includes("id") ? modifiedSearchText : null,
			firstName: selectedItems.includes("firstName") ? modifiedSearchText : null,
			firstName_th: selectedItems.includes("firstName") ? modifiedSearchText : null,
			lastName: selectedItems.includes("lastName") ? modifiedSearchText : null,
			lastName_th: selectedItems.includes("lastName") ? modifiedSearchText : null,
			middleName: selectedItems.includes("middleName") ? modifiedSearchText : null,
			middleName_th: selectedItems.includes("middleName") ? modifiedSearchText : null,
			firstLastName:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : undefined,
			firstLastName_th:
				selectedItems.includes("firstName") && selectedItems.includes("lastName") ? modifiedSearchText : undefined,
			citizenId: selectedItems.includes("citizenId") ? modifiedSearchText : null,
			passport: selectedItems.includes("passport") ? modifiedSearchText : null,
			nonThaiId: selectedItems.includes("nonThaiId") ? modifiedSearchText : null,
			employeeId: selectedItems.includes("employeeId") ? modifiedSearchText : null,
			mobile: selectedItems.includes("mobile") ? modifiedSearchText : null
		};

		this.pageConfig.q.filters = {
			// id: selectedItems.includes("id") ? modifiedSearchText : null,
			fromDob: fromDob,
			toDob: toDob,
			fromVisitDatetime: fromVisitDatetime,
			toVisitDatetime: toVisitDatetime,
			payTypeId: this.payerTypeControl.value?.paymentMethod.idInt ?? undefined,
			payCmpId: this.companyControl.value?.id ?? undefined,
			payPlanIds: this.paymentPlanControl.value ?? undefined
			// citizenIds: (filterData.autocompleteInput1 as string[]) || [],
			// passports: (filterData.autocompleteInput2 as string[]) || [],
			// nonThaiIds: (filterData.autocompleteInput3 as string[]) || []
		};

		if (
			!isEmptyObj(removeEmptyOrNullFromObject(this.pageConfig?.q?.filters)) ||
			!isEmptyObj(removeEmptyOrNullFromObject(this.pageConfig.q.orSearches))
		) {
			delete this.pageConfig.q.filters["msoHospitalIdUlid"];
		} else {
			this.pageConfig.q.filters["msoHospitalIdUlid"] = getCurrentInstitution();
		}

		this.isCardReaderEnable = false;
		this.nidCardReaderService.close();
		this.handlePageOnFiltersChange(this.pageConfig);
		this.getDataFromObs();
	}

	handleIsFilterEmpty(data: boolean) {
		if (data) {
			this.payerTypeControl.reset();
			this.companyControl.reset();
			this.paymentPlanControl.reset();

			this.resetCompanyFlag();
			this.resetCCPlanFlag();
		}

		this.isFilterEmpty = data;
	}

	applyTodayFilter() {
		let filterApplied =
			isFilterApplied(this.pageConfig, ["msoHospitalIdUlid"]) && !this.pageConfig.q.filters?.fromApptDatetime;
		if (!this.isDateFilterApplied && !filterApplied) {
			this.pageConfig.q.filters = {
				...this.pageConfig.q.filters,
				fromApptDatetime: getLocalUTCStartDateTime(),
				toApptDatetime: getLocalUTCEndDateTime(),
				fromVisitDatetime: getLocalUTCStartDateTime(),
				toVisitDatetime: getLocalUTCEndDateTime()
			};
		}
	}

	getPatientCount = (orgId: string | undefined) => {
		this.applyTodayFilter();
		return this.patientWrapperService.getPatientCount(orgId as string, this.pageConfig);
	};

	getPatientList = (orgId: string | undefined) => {
		!this.isCardReaderEnable && this.applyTodayFilter();
		return this.patientWrapperService.getAllPatients(orgId as string, this.pageConfig).pipe(
			tap(response => {
				if (this.isCardReaderEnable && !response.items.length) {
					this.openPatientNotFoundDialog();
				}
			})
		);
	};

	rowSelectorComparatorFn = (o1: PatientViewModel, o2: PatientViewModel) => {
		return o1.idUlid === o2.idUlid;
	};

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.getDataFromObs();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.getDataFromObs();
	}

	onPatientSelect(data: any[]) {
		if (!data.length) {
			this.selectedPatientForMerge = [];
			return;
		}
		this.selectedPatientForMerge = data;
	}

	onResponseReceived(data: PatientViewModel[]) {
		this.patientData = data;
	}

	createVisitRoute(patientId: string) {
		this.router.navigate(["../" + patientId + "/create-visit"], { relativeTo: this.route });
	}

	onViewPatientClick(patientId: string) {
		this.router.navigate(["../" + patientId + "/view"], { relativeTo: this.route });
	}

	onEditPatientClick(patientId: string) {
		this.router.navigate(["../" + patientId + "/edit"], { relativeTo: this.route });
	}

	onMergePatient(flag = true, patient?: PatientViewModel) {
		this.isRowSelectable = flag;
		this.isMultiRowSelectable = flag;
		this.isMergePatient = flag;
		if (flag && patient) {
			this.selectedPatientForMerge.push(patient);
			this.rowSelected.push(patient);
			this.rowSelected = deepClone(this.rowSelected);
		}
		if (!flag) {
			this.rowSelected = deepClone([]);
		}
	}

	openDeletePatientDialog(patientId: string, patient: PatientViewModel) {
		this.matDialog
			.open(DeletePatientDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					patientId: patient.patientId,
					organizationId: this.organizationId,
					// appointmentTypes: this.appointmentTypes,
					visitStatuses: this.visitStatuses,
					description: this.translocoService.selectTranslate(
						"DELETE_PATIENT_DESCRIPTION",
						{ patientName: `"${translateFirstLastName(patient, this.translocoService.getActiveLang())}"` },
						"registration"
					),
					title: this.translocoService.selectTranslate("Delete Patient", {}, "registration"),
					icon: "warning-circle",
					status: "danger"
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.deletePatient(patientId, response);
					}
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

	deletePatient(patientId: string, deleteReason: string) {
		const payload = { deletionReason: deleteReason };
		this.patientWrapperService
			.deletePatient(patientId, payload)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: () => {
					this.utilityService.showSnackBarCloseLabel(this.translocoService.translate(`Patient deleted successfully.`));
					this.getDataFromObs();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	openMergePatientModal(isMerge = true, patientId?: string) {
		if (this.selectedPatientForMerge.length > 3) {
			this.utilityService.showSnackBarCloseLabel(
				this.translocoService.translate("Maximum 3 patients can be merged", {}, "registration"),
				"error"
			);
			return;
		}
		this.matDialog
			.open(MergePatientModalComponent, {
				autoFocus: false,
				width: MODAL_WIDTH_FULL,
				height: MODAL_HEIGHT_FULL,
				panelClass: "full-screen-detail-dialog-wrapper",
				data: { selectedPatient: this.selectedPatientForMerge, isMerge: isMerge, patientId: patientId }
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (!response) return;
					this.onCancelMergePatient();
					this.patientWrapperService.updatePatientCardCount();
					this.getDataFromObs();
				}
			});
	}

	allPatientListTableConfig(): ITableColumn<PatientViewModel>[] {
		return [
			{
				columnLabel: this.translocoService.selectTranslate("Profile Pic", {}, "registration"),
				valueFieldPath: null,
				fieldId: "profilePic",
				cellTemplate: this.profilePicTemplate,
				width: "85px",
				show: true,
				clickable: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Patient Name", {}, "registration"),
				valueFieldPath: null,
				fieldId: "firstLastName",
				sortable: true,
				cellTemplate: this.nameTemplate,
				clickable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
				valueFieldPath: null,
				cellTemplate: this.patientIdTemplate,
				fieldId: "id",
				width: "100px",
				sortable: true,
				clickable: true,
				show: true,
				disabled: true
			},
			// {
			// 	columnLabel: this.translocoService.selectTranslate("VN/AN", {}, "registration"),
			// 	valueFieldPath: null,
			// 	fieldId: "vnAn",
			// 	sortable: true,
			// 	width: "15%",
			// 	show: false,
			// 	clickable: true,
			// 	disabled: true
			// },
			{
				columnLabel: this.translocoService.selectTranslate("Employee ID", {}, "registration"),
				valueFieldPath: ["employeeId"],
				fieldId: "employeeId",
				sortable: true,
				clickable: false,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("Sex", {}, "registration"),
				valueFieldPath: ["gender"],
				fieldId: "gender",
				sortable: true,
				clickable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate(["Citizen ID/ Passport"], {}, "registration"),
				valueFieldPath: null,
				fieldId: "citizenPassportId",
				cellTemplate: this.citizenPassportTemplate,
				clickable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Non-Thai ID Card", {}, "registration"),
				valueFieldPath: ["nonThaiId"],
				fieldId: "nonThai",
				width: "100px",
				sortable: true,
				clickable: true,
				show: true
			},
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Apt. Date Time", {}, "registration"),
			// 	valueFieldPath: null,
			// 	fieldId: "aptDateTime",
			// 	sortable: true,
			// 	width: "100px",
			// 	show: false,
			// 	clickable: true,
			// 	disabled: true
			// },
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Visit Type", {}, "registration"),
			// 	valueFieldPath: null,
			// 	fieldId: "visitType",
			// 	sortable: true,
			// 	width: "100px",
			// 	clickable: true,
			// 	show: false,
			// 	disabled: true
			// },
			// {
			// 	columnLabel: this.translocoService.selectTranslate("Doctor", {}, "registration"),
			// 	valueFieldPath: null,
			// 	fieldId: "doctor",
			// 	sortable: true,
			// 	width: "15%",
			// 	show: false,
			// 	clickable: true,
			// 	disabled: true
			// },
			{
				columnLabel: this.translocoService.selectTranslate("Age", {}, "registration"),
				valueFieldPath: null,
				fieldId: "age",
				cellTemplate: this.ageTemplate,
				sortable: true,
				width: "100px",
				clickable: true,
				show: true,
				disabled: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("Date of Birth", {}, "registration"),
				valueFieldPath: null,
				fieldId: "dob",
				width: "100px",
				cellTemplate: this.dobUnknownTemplate,
				clickable: true,
				type: "date",
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Payment Type", {}, "registration"),
				valueFieldPath: null,
				fieldId: "paymentType",
				cellTemplate: this.paymentTypeTemplate,
				show: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("Payor Plan", {}, "registration"),
				valueFieldPath: null,
				fieldId: "payorPlan",
				width: "100px",
				cellTemplate: this.paymentPlanTemplate,
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Action", {}, "registration"),
				valueFieldPath: null,
				fieldId: "action",
				width: "200px",
				cellTemplate: this.actionTemplate,
				pinned: "right",
				fixed: true,
				show: true,
				disabled: true
			}
		];
		//	No data from backend in vnAn,aptDateTime,doctor,visitType
	}

	setRowSelectionFormatter() {
		this.rowSelectionFormatter = {
			hideCheckbox: (rowData: PatientViewModel) => rowData.patientStatus === PatientStatusEnum.DECEASED
		};
	}

	onCancelMergePatient() {
		this.isRowSelectable = false;
		this.isMultiRowSelectable = false;
		this.isMergePatient = true;
		this.selectedPatientForMerge = [];
		this.rowSelected = deepClone([]);
	}

	openPaymentTypeDetailDialog(selectedPaymentMethod: IChipSet, patientDetail: PatientViewModel) {
		if (selectedPaymentMethod.value !== PaymentTypeEnum.SELF_PAY_SHORT_CODE) {
			this.matDialog.open(PaymentTypeDetailDialogWrapperComponent, {
				autoFocus: false,
				width: "898px",
				height: "405px",
				data: {
					patientId: patientDetail.idUlid,
					selectedPaymentMethod
				}
			});
		}
	}

	getDataFromObs() {
		this.triggerObs = !this.triggerObs;
	}

	handleQRFilterSearch(qrId: string) {
		this.pageConfig.q = { filters: { id: qrId }, pageSize: 15 };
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

	onTableRowClicked(row: any) {
		this.onEditPatientClick(row.idUlid as string);
	}

	protected paymentTypeSelectionChanged(selectedPaymentType: IPaymentTypes) {
		this.companyControl.reset();
		this.paymentPlanControl.reset();

		this.resetCompanyFlag();
		this.resetCCPlanFlag();
	}

	protected onCCCompanyChanged(selectedCompany: AutoCompleteOption<PayerCorpPlanItemViewModel>): void {
		if (selectedCompany) {
			this.companyControl.setValue(selectedCompany.data);
		} else {
			this.companyControl.reset();
		}
		this.paymentPlanControl.reset();

		this.resetCCPlanFlag();
	}

	private _getCompanyDetails() {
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

	private resetCompanyFlag(): void {
		this.companyResetFlag = !this.companyResetFlag;
	}

	private resetCCPlanFlag(): void {
		this.ccPlanResetFlag = !this.ccPlanResetFlag;
	}
}
