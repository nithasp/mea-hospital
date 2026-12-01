import { BehaviorSubject, finalize } from "rxjs";
import { saveAs } from "file-saver";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, MAIN_MENUS_KEYS, SUB_MENU_KEYS, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { CURRENCY_SYMBOL, DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { BedOccupancyEnum } from "@shared/enums/admit-request.enum";
import { OpdVisitStatusEnum } from "@shared/enums/appointment-status.enum";
import { EnumTypesApiEnum } from "@shared/enums/enum-types-api.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { StaffTypeEnum } from "@shared/enums/staff-type.enum";
import {
	formatChipset,
	formatLocalDateTime,
	getDefaultErrorHandlerConfig,
	hasFilterDataInSessionStorage,
	removeEmptyOrNullFromObject
} from "@shared/functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { ICommonFiltersV2 } from "@shared/models/interfaces/base/IFiltersV2";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { IIPDPatientListFilters } from "@shared/models/interfaces/filters/IIPDPatientListFilters";
import { IWardFilters, IWardSetupWard } from "@shared/models/interfaces/http/IWardSetupWard";
import { IPDDoctorPatientListPayload } from "@shared/models/payload/ipd-doctor-patient-list.payload";
import { AppUserViewModel } from "@shared/models/view/app-user.view";
import { IPDDoctorPatientListViewModel } from "@shared/models/view/ipd-doctor-patient-list.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { CompanyWrapperService } from "@shared/services/local-services/wrapper/company-wrapper.service";
import { IpdWrapperService } from "@shared/services/local-services/wrapper/ipd-wrapper.service.";
import { PatientManagementWrapperService } from "@shared/services/local-services/wrapper/patient-management-wrapper.service";
import { StaffWrapperService } from "@shared/services/local-services/wrapper/staff-wrapper.service";
import { WardSetupWrapperService } from "@shared/services/local-services/wrapper/ward-setup-wrapper.service";
import { AutoCompleteOption } from "@ui/shared-resources/class/auto-complete.class";
import { Status } from "@ui/shared-resources/computed-types/status.type";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

import { consultStatusEnum } from "../../patient-management/consultation/consultation-list/consultation-list.component";

@Component({
	selector: "app-patient-list",
	templateUrl: "./patient-list.component.html",
	styleUrls: ["./patient-list.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ipd" }]
})
export class PatientListComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("paymentTypeTemplate") paymentTypeTemplate!: TemplateRef<any>;
	@ViewChild("specialityTemplate") specialityTemplate!: TemplateRef<any>;
	@ViewChild("wardTemplate") wardTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.IPD_DOCTOR_PATIENT_LIST);
	public listingTileEnum = ListingTileEnum;
	public selectedTab: string = "all-patient";

	public patientListData: IPDDoctorPatientListViewModel[] = [];
	public columns: ITableColumn<IPDDoctorPatientListViewModel>[] = [];
	public sessionFilterData: IFilterData;
	public isLoading = false;
	public isEnumLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: IIPDPatientListFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public totalItems: number = 0;
	public resetBtnFilter = { value: false };
	public organizationId: string;
	public admissionStatusEnum: any;
	public currentUser: AppUserViewModel;
	public staffTypeEnum = StaffTypeEnum;
	public wardSelectedPageConfig: IWardFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
	public statusColor: Map<string, StatusEnum> = new Map(
		Object.entries({
			[OpdVisitStatusEnum.ADMITTED]: StatusEnum.purple,
			[OpdVisitStatusEnum.PENDING]: StatusEnum.error,
			[OpdVisitStatusEnum.COMPLETED]: StatusEnum.success,
			[OpdVisitStatusEnum.CANCELLED]: StatusEnum.missed,
			[OpdVisitStatusEnum.AWAITING_DISCHARGE]: StatusEnum.danger
		})
	);
	public isDataExporting: boolean = false;
	public admissionStatusOptions: IMasterData[] = [];
	public filterPayerTypeItems: any = [];
	public isWardReset: boolean = false;
	public consultationStatus: AutoCompleteOption<any>[] = [];
	private consultStatusSubject = new BehaviorSubject<consultStatusEnum | null>(null);

	constructor(
		private router: Router,
		private utilityService: UtilityService,
		private translocoService: TranslocoService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private authenticationService: AuthenticationService,
		private ipdWrapperService: IpdWrapperService,
		private staffWrapperService: StaffWrapperService,
		private companyWrapperService: CompanyWrapperService,
		private wardSetupService: WardSetupWrapperService,
		private _masterDataService: MasterDataService,
		private patientManagementWrapperService: PatientManagementWrapperService,
		private sharedWrapperService: SharedWrapperService,
		private cdr: ChangeDetectorRef
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit(): void {
		this.getCurrentUser();
		this.getCompanyDetails();
		this.getEnumData();
		this.getConsultsatusEnumData();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.setTableConfig();
			this.setFilterConfig();
		}, TABLE_LOAD_DELAY);
	}

	public getCurrentUser() {
		this.authenticationService.currentUser$.pipe(this.pickUntil()).subscribe({
			next: userData => {
				this.currentUser = userData;
				if (this.currentUser.medType.label === this.staffTypeEnum.DOCTOR) {
					this.pageConfig.doctor_uuid = this.currentUser.staffIdUlid;
				}
			}
		});
	}

	public getEnumData() {
		this.isEnumLoading = true;
		this._masterDataService
			.getMasterTypes(MasterDataEnum.DOCTOR_VISIT_STATUS)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isEnumLoading = false))
			)
			.subscribe({
				next: res => {
					const URL = this.router.url.split("/");
					const status = URL[URL.length - 1];

					this.admissionStatusOptions = res?.items ?? [];

					let allowedStatuses: string[] = [
						OpdVisitStatusEnum.ADMITTED,
						OpdVisitStatusEnum.COMPLETED,
						OpdVisitStatusEnum.AWAITING_DISCHARGE
					];

					if (status === "admitted") {
						allowedStatuses = [OpdVisitStatusEnum.ADMITTED];
					}

					if (status === "completed") {
						allowedStatuses = [OpdVisitStatusEnum.COMPLETED];
					}

					if (status === "awaiting") {
						allowedStatuses = [OpdVisitStatusEnum.AWAITING_DISCHARGE];
					}

					this.pageConfig.doctor_visit_status = this.admissionStatusOptions
						.filter(item => allowedStatuses.includes(item.label as string))
						.map(row => row.idInt);

					this.loadPatientList();
				}
			});
	}
	private getConsultsatusEnumData(): void {
		const consultationStatusList: ICommonFiltersV2 = { enum_type: EnumTypesApiEnum.CONSULTATION_STATUS };
		this.sharedWrapperService.getEnumType(consultationStatusList).pipe(this.pickFirstOrUntil()).subscribe(response => {
			this.consultationStatus = response;
		});
	}

	onExcelPdfExport() {
		this.isDataExporting = true;
		const ENDPOINT = `patient-print/export-patient-list`;
		this.ipdWrapperService
			.exportXLSX(ENDPOINT, this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isDataExporting = false))
			)
			.subscribe({
				next: response => {
					saveAs(response);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.IPD_DOCTOR_PATIENT_LIST);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadPatientList();
		}
	}

	public filterResetCheck(event: any) {
		if (event) this.isWardReset = !this.isWardReset;
	}

	public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.ipdDoctor].PATIENT_LIST as string
		);
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadPatientList();
	}

	public pageFilterReset(filterData: any) {
		this.resetBtnFilter = { value: true };
		this.pageConfig = {
			page_no: 1,
			page_size: DEFAULT_PAGE_SIZE
		};
	}

	public loadPatientList() {
		this.isLoading = true;

		if (this.currentUser.medType.label === this.staffTypeEnum.DOCTOR) {
			this.pageConfig.doctor_uuid = this.currentUser.staffIdUlid;
		}

		this.ipdWrapperService
			.getDoctorPatientList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientListData = response.content ?? [];
					console.log(this.patientListData);

					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPatientList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPatientList();
	}

	public viewPatientData(rowData: IPDDoctorPatientListViewModel) {
		this.router.navigate(
			[`/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdNursePatientList}/${rowData.patient_uuid}/${rowData.id}`],
			{
				queryParams: {
					visitId: rowData.ipd_visit_uuid,
					bedId: rowData?.bookedBed?.bed_info?.id ?? rowData?.bed[0]?.bed_info?.id
				}
			}
		);
	}

	public transferHoldCheck(row: any) {
		let transfer: any;
		row?.forEach((ele: any) => {
			if (ele?.is_transfer === 1) {
				transfer = "Transfer";
			} else {
				transfer = null;
			}
		});

		return transfer;
	}

	public bedStatusCheck(row: any) {
		let status: any;
		row?.forEach((ele: any) => {
			if (ele?.bed_info?.bed_status?.name === BedOccupancyEnum.HOLD) {
				status = BedOccupancyEnum.HOLD;
			} else if (ele?.bed_info?.bed_status?.name === BedOccupancyEnum.OCCUPIED) {
				status = BedOccupancyEnum.OCCUPIED;
			}
		});

		return status;
	}

	public bedStatusColours(row: any) {
		let status: any;
		row?.forEach((ele: any) => {
			if (ele?.bed_info?.bed_status?.name === BedOccupancyEnum.HOLD) {
				status = "purple";
			} else if (ele?.bed_info?.bed_status?.name === BedOccupancyEnum.OCCUPIED) {
				status = "danger";
			}
		});

		return status;
	}

	public wardName(row: any) {
		let wardNames: any = [];
		row?.forEach((ele: any) => {
			wardNames.push(ele?.bed_info?.room_info?.ward?.ward_name);
		});
		return formatChipset(wardNames ?? []);
	}

	public bedIDs(row: any) {
		let bedID: any = [];
		row?.forEach((ele: any) => {
			bedID.push(ele?.bed_info?.bed_no);
		});
		let beds: any = new Set(bedID);
		return formatChipset(Array.from(beds) ?? []);
	}

	public roomIDs(row: any) {
		let roomID: any = [];
		row?.forEach((ele: any) => {
			roomID.push(ele?.bed_info?.room_info?.room_number);
		});
		let rooms: any = new Set(roomID);
		return formatChipset(Array.from(rooms) ?? []);
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("ward", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "ward",
				minWidth: "120px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "wardStatus",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("room", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "room",
				minWidth: "120px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("bed", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "bed", //minWidth: "120px",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "bedStatus",
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "ipd"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				minWidth: "120px",
				show: true,
				disabled: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("an", {}, "ipd"),
				valueFieldPath: ["an"],
				fieldId: "admission_ref",
				minWidth: "160px",
				show: true,
				disabled: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "ipd"),
				valueFieldPath: ["patient_name"],
				fieldId: "patient_name",
				minWidth: "170px",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("age", {}, "ipd"),
				valueFieldPath: ["age"],
				fieldId: "age",
				minWidth: "80px",
				sortable: true,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("date_of_birth", {}, "ipd"),
				valueFieldPath: ["date_of_birth"],
				fieldId: "date_of_birth",
				minWidth: "120px",
				show: false
			},
			{
				columnLabel: this.translocoService.selectTranslate("sex", {}, "ipd"),
				valueFieldPath: ["gender"],
				fieldId: "gender",
				minWidth: "120px",
				show: false
			},
			// {
			//   columnLabel: this.translocoService.selectTranslate("primary_diagnosis", {}, "ipd"),
			// 	valueFieldPath: ["ward"],
			// 	fieldId: "primary_diagnosis",
			// 	minWidth: "150px",
			//   show: false,
			// },
			{
				columnLabel: this.translocoService.selectTranslate("primary_doctor", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "primary_doctor",
				sortable: true,
				minWidth: "150px",
				show: true,
				disabled: true,
				formatter(rowData, colDef) {
					return rowData?.doctor_name ? rowData?.doctor_name : "Waiting...";
				}
			},
			{
				columnLabel: this.translocoService.selectTranslate("admission_date", {}, "ipd"),
				valueFieldPath: ["admission_date"],
				fieldId: "admission_date",
				minWidth: "150px",
				show: true,
				disabled: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("payment_type", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "payer_type",
				minWidth: "90px",
				cellTemplate: this.paymentTypeTemplate,
				show: true,
				disabled: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("amount", { currencySymbol: CURRENCY_SYMBOL }, "ipd"),
				valueFieldPath: ["amount"],
				fieldId: "amount",
				minWidth: "90px",
				show: true,
				disabled: true
			}, // {
			//   columnLabel: this.translocoService.selectTranslate("speciality", {}, "ipd"),
			// 	valueFieldPath: null,
			// 	fieldId: "speciality",
			// 	minWidth: "150px",
			//   cellTemplate: this.specialityTemplate,
			//   show: false,
			// },
			// {
			//   columnLabel: this.translocoService.selectTranslate("chief_complaint", {}, "ipd"),
			// 	valueFieldPath: ["ward"],
			// 	fieldId: "chief_complaint",
			// 	minWidth: "150px",
			//   show: false,
			// },
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "doctor_visit_status",
				minWidth: "130px",
				cellTemplate: this.statusTemplate,
				sortable: true,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "ipd"),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate,
				pinned: "right"
			}
		];
	}

	private setFilterConfig() {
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
							id: "patient_id",
							displayValue$: this.translocoService.selectTranslate("patient_id", {}, "ipd"),
							value: "patient_id"
						},
						{
							id: "admission_ref",
							displayValue$: this.translocoService.selectTranslate("an", {}, "ipd"),
							value: "admission_ref"
						},
						{
							id: "patient_name",
							displayValue$: this.translocoService.selectTranslate("patient_name", {}, "ipd"),
							value: "patient_name"
						},
						{
							id: "doctor_name",
							displayValue$: this.translocoService.selectTranslate("doctor", {}, "ipd"),
							value: "doctor_name"
						},
						{
							id: "employee_id",
							displayValue$: this.translocoService.selectTranslate("employee_id", {}, "ipd"),
							value: "employee_id"
						},
						{
							id: "citizen_id",
							displayValue$: this.translocoService.selectTranslate("citizen_id", {}, "ipd"),
							value: "citizen_id"
						},
						{
							id: "room_number",
							displayValue$: this.translocoService.selectTranslate("room", {}, "ipd"),
							value: "room_number"
						},
						{
							id: "bed_no",
							displayValue$: this.translocoService.selectTranslate("bed", {}, "ipd"),
							value: "bed_no"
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
					label$: this.translocoService.selectTranslate("admission_date", {}, "ipd"),
					items: [
						{
							id: "exactDate",
							displayValue$: this.translocoService.selectTranslate("exact_date", {}, "ipd"),
							data: {
								label$: this.translocoService.selectTranslate("exact_date", {}, "ipd"),
								type: "date",
								placeholder$: this.translocoService.selectTranslate("exact_date", {}, "ipd")
							}
						},
						{
							id: "dateRange",
							displayValue$: this.translocoService.selectTranslate("date_range", {}, "ipd"),
							data: {
								label$: this.translocoService.selectTranslate("date_range", {}, "ipd"),
								type: "date-range",
								dateRangePlaceholder: {
									startDate$: this.translocoService.selectTranslate("start_date", {}, "ipd"),
									endDate$: this.translocoService.selectTranslate("end_date", {}, "ipd")
								}
							}
						}
					]
				} as IFilterGroupDateConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_INPUT3,
				type: "autocomplete",
				config: {
					dataObs$: this.doctorListApi.bind(this),
					placeholder$: this.translocoService.selectTranslate("doctor", {}, "ipd"),
					headerText$: this.translocoService.selectTranslate("doctor", {}, "ipd"),
					isPaginatedData: true,
					isAsyncData: true,
					searchable: true,
					isReset: false,
					multiple: false,
					changeType: "submit"
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX3,
				type: "autocomplete",
				config: {
					items: this.filterPayerTypeItems,
					placeholder$: this.translocoService.selectTranslate("", {}, "ipd"),
					headerText$: this.translocoService.selectTranslate("Payer Type", {}, "ipd"),
					multiple: true,
					isAsyncData: false,
					searchable: false,
					isPaginatedData: false,
					changeType: "submit"
				} as IFilterGroupDateConfig | any
			}
		];

		if (this.currentUser.medType.label === this.staffTypeEnum.DOCTOR) {
			this.filterConfig.forEach((element: any) => {
				if (element.name === FilterEnum.AUTOCOMPLETE_INPUT3) {
					delete element.name;
					delete element.type;
					delete element.config;
				}
			});
		}
	}

	public doctorListApi = (pageConfig: ICommonFilters, search: string) => {
		pageConfig.q.selectedIdOnTop = [];
		if (Array.isArray(pageConfig.q.selectedIdOnTop) && pageConfig.q.selectedIdOnTop.length > 0) {
			pageConfig.q.selectedIdOnTop = pageConfig.q.selectedIdOnTop;
		}
		pageConfig.q.searches = { ...pageConfig.q.searches, staffFullName: search };
		return this.staffWrapperService.getAllDoctorListForAutocomplete(this.organizationId, pageConfig).pipe();
	};

	public selectingWard(data: Array<AutoCompleteOption<IWardSetupWard>>) {
		const selectedIds = data.map(obj => obj.id);
		if (selectedIds.length > 0) {
			this.pageConfig.ward_ids = selectedIds;
			this.loadPatientList();
		} else {
			delete this.pageConfig.ward_ids;
		}
	}

	public wardListApi = (pageConfig: IWardFilters | any) => {
		return this.wardSetupService.getAllWardForAutoComplete(pageConfig).pipe();
	};

	public payerType() {
		this.ipdWrapperService
			.getPaymentTypesNames(this.organizationId)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.filterPayerTypeItems = response;
					this.setFilterConfig();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public handleFiltersSearch(filterData: IFilterData | any) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadPatientList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		if (filterData.groupDate1.selectedItemId === "exactDate" && filterData.groupDate1.selectedDate) {
			this.pageConfig.date = {
				type: "exact",
				date: formatLocalDateTime(filterData.groupDate1.selectedDate ?? "", "DD-MM-YYYY")
			};
		} else if (filterData.groupDate1?.selectedItemId == "dateRange" && filterData.groupDate1.selectedDateRange?.begin) {
			this.pageConfig.date = {
				type: "range",
				date_from: filterData.groupDate1?.selectedDateRange
					? formatLocalDateTime(filterData.groupDate1?.selectedDateRange?.begin ?? "", "DD-MM-YYYY")
					: "",
				date_to: filterData.groupDate1?.selectedDateRange?.end
					? formatLocalDateTime(filterData.groupDate1?.selectedDateRange?.end ?? "", "DD-MM-YYYY")
					: ""
			};
		} else {
			delete this.pageConfig.date;
		}

		if (filterData.autocompleteInput3) {
			this.pageConfig.doctor_uuid = filterData.autocompleteInput3 as string;
		} else {
			delete this.pageConfig?.doctor_uuid;
		}

		// filters Payer Type
		if (filterData.multipleCheckbox3) {
			const payerTypes: any = filterData.multipleCheckbox3 || [];
			if (payerTypes.length > 0) {
				this.pageConfig.payer_types = payerTypes;
			}
		} else {
			delete this.pageConfig?.payer_types;
		}

		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public formatChipSetData(col: any) {
		let payer_types: any = [];
		col?.forEach((ele: any) => {
			payer_types.push(ele?.payment_method?.med_label);
		});
		return formatChipset(payer_types ?? []);
	}

	private getCompanyDetails() {
		this.companyWrapperService.getFirstCompanyDetails().pipe(this.pickFirstOrUntil()).subscribe({
			next: data => {
				if (!data?.idUlid) {
					return;
				}
				this.organizationId = data?.idUlid;
				this.payerType();
			}
		});
	}

	private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("ipd_doctor", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.ipdDoctor}`
				},
				{
					label: this.translocoService.selectTranslate("patient_list", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}`
				}
			]
		});
	}

	public lockPatient(data: any) {
		let action = 1;
		this.ipdWrapperService
			.toLockUnlock(data?.id, action)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(response.toString());
					this.loadPatientList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public startPatient(data: any) {
		data.isRowLoading = true;
		//Start Payload Construct
		const mappedPayload = IPDDoctorPatientListPayload.mapFromViewModel(data);
		mappedPayload.is_started_treatment = 1;

		this.ipdWrapperService
			.getDoctorStart(mappedPayload, mappedPayload?.id)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					data.isRowLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(response.toString());
					this.viewPatientData(data);
					//this.loadPatientList();
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public checkStatus(row: any): any {
		if (row === OpdVisitStatusEnum.ADMITTED) {
			return false;
		} else if (row === OpdVisitStatusEnum.COMPLETED) {
			return true;
		} else if (row === OpdVisitStatusEnum.AWAITING_DISCHARGE) {
			return true;
		} else if (row === OpdVisitStatusEnum.CANCELLED) {
			return true;
		} else if (row === OpdVisitStatusEnum.PENDING) {
			return true;
		}
	}

	public checkLockStatus(row: any): any {
		if (row === OpdVisitStatusEnum.COMPLETED || row === OpdVisitStatusEnum.AWAITING_DISCHARGE) {
			return true;
		}
	}

	public updateConsultationStatus(data: any) {
		data.isRowLoading = true;

		const relevantConsultations = data.patient_consultations_list.filter(
			(consultation: { doctor_uuid: string; consultation_status: { name: string } }) =>
				consultation.doctor_uuid === this.currentUser.staffIdUlid &&
				consultation.consultation_status.name !== consultStatusEnum.OFF_SERVICE
		);

		const withIdComesFirst = relevantConsultations[0];
		const consultStatus = withIdComesFirst.consultation_status.name;
		const patient_admission_ids = withIdComesFirst.id;
		let consultation_status: number | undefined;

		if (consultStatus === consultStatusEnum.REQUESTED) {
			consultation_status = this.consultationStatus.find(item => item.value === consultStatusEnum.ON_SERVICE)?.id;
		} else if (consultStatus === consultStatusEnum.ON_SERVICE) {
			consultation_status = this.consultationStatus.find(item => item.value === consultStatusEnum.OFF_SERVICE)?.id;
		}

		if (consultation_status !== undefined) {
			this.patientManagementWrapperService
				.updateConsultStatus({
					id: patient_admission_ids,
					consultation_status: consultation_status
				})
				.pipe(
					finalize(() => {
						data.isRowLoading = false;
					})
				)
				.subscribe({
					next: response => {
						this.utilityService.showSnackBarCloseLabel(response.data.toString());
						this.consultStatusSubject.next(consultStatus);
						this.cdr.detectChanges();
					},
					error: err => this.utilityService.displayErrorSnackbarWithMessage(err?.error?.data)
				});
		} else {
			data.isRowLoading = false;
			this.utilityService.displayErrorSnackbarWithMessage("Invalid consultation status transition");
		}
	}

	hasValidConsultation(consultations: any[]): { isValid: boolean; canUpdate: boolean } {
		const validStatuses = [consultStatusEnum.ON_SERVICE, consultStatusEnum.REQUESTED];

		if (!consultations?.length) {
			return { isValid: false, canUpdate: false };
		}

		const matchingConsultation = consultations.find(
			consultation => consultation.doctor_uuid === this.currentUser.staffIdUlid
		);

		const isValid = matchingConsultation
			? validStatuses.includes(matchingConsultation.consultation_status.name)
			: false;
		return { isValid, canUpdate: isValid };
	}

	getConsultationStatus(consultations: any[]): Status {
		const consultation = (consultations ?? []).find(consultation => consultation.doctor_uuid === this.currentUser.staffIdUlid);
		return consultation && consultation.consultation_status.name === consultStatusEnum.REQUESTED ? "cyan" : "neutral";
	}
}
