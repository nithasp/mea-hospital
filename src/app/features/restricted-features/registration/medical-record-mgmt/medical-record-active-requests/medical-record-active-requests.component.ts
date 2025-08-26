import { EMPTY, Observable, of, switchMap, tap } from "rxjs";
import { finalize, map } from "rxjs/operators";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, DIALOG_WIDTH_LG, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MedicalRecordDocStatusEnum, MedicalRecordStatusEnum } from "@shared/enums/medical-record-doc-status.enum";
import { getLocalEndOfDay, getLocalStartOfDay, getUTCDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getMedicalRecordStatusColorV2 } from "@shared/functions/medical-record-utility.function";
import { deepClone, getDefaultErrorHandlerConfig, setNullIfEmpty, setValuetoObject } from "@shared/functions/utility.functions";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig,
	IMultipleCheckboxFilterconfig
} from "@shared/models/interfaces/computed/IFilter";
import { MedicalRecordStatusPayload } from "@shared/models/payload/medical-record.payload";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { RequestPatientDocDialogComponent } from "../../../../../shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";
import { MedicalRecordDetailsDialogComponent } from "../medical-record-details-dialog/medical-record-details-dialog.component";

@Component({
	selector: "app-medical-record-approval-request",
	templateUrl: "./medical-record-active-requests.component.html",
	styleUrls: ["./medical-record-active-requests.component.scss"]
})
export class MedicalRecordActiveRequestsComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("patientAvatarTemplate") patientAvatarTemplate!: TemplateRef<any>;
	@ViewChild("nameTemplate") nameTemplate!: TemplateRef<any>;
	@ViewChild("requestedByNameTemplate") requestedByNameTemplate!: TemplateRef<any>;
	@ViewChild("patientActionTemplate") patientActionTemplate!: TemplateRef<any>;
	@ViewChild("patientStatusTemplate") patientStatusTemplate!: TemplateRef<any>;
	@ViewChild("medicalRecordRecordTypeFilterTemplate") medicalRecordRecordTypeFilterTemplate!: TemplateRef<any>;
	@ViewChild("medicalRecordFilterStatusTemplate") medicalRecordFilterStatusTemplate!: TemplateRef<any>;
	@ViewChild("requestTypeTemplate") requestTypeTemplate!: TemplateRef<any>;
	@ViewChild("requestDateTemplate") requestDateTemplate!: TemplateRef<any>;
	@ViewChild("approvedDateTemplate") approvedDateTemplate!: TemplateRef<any>;
	@ViewChild("durationTemplate") durationTemplate!: TemplateRef<any>;
  @ViewChild("nurseStationOrWardTemplate") nurseStationOrWardTemplate!: TemplateRef<any>;
	columns: ITableColumn<MedicalRecordViewModel>[] = [];
	medicalRecordRequests: Array<MedicalRecordViewModel> = [];
	selectedRequests: Array<MedicalRecordViewModel> = [];
	rowSelected: Array<MedicalRecordViewModel> = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	rowSelectionFormatter: ITableRowSelectionFormatter = {};

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading: boolean = false;
	hasWriteAccess = false;
	allowMultiple = false;

	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.REGISTRATION_MED_RECORD_MGMT_ACTIVE_REQUESTS);
	medicalRecordDocStatusEnum = MedicalRecordDocStatusEnum;
	medicalRecordStatusEnum = MedicalRecordStatusEnum;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	isStatusUpdating: boolean = false;

	cardActionTemplate: TemplateRef<any>;
	currentMedicalRecord: MedicalRecordViewModel;
	selectedFilters: IFilterData;
  selectedFilterHospital: string[];
  selectedFilterDept: string[];

	institution = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	departments = (pageConfig: ICommonFilters, search: string) => {
		if (this.selectedFilterHospital?.length) {
      setValuetoObject(pageConfig, "q.filters.parentMsoIdUlids", this.selectedFilterHospital);
			return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
		}
		return EMPTY;
	};

	stations = (pageConfig: ICommonFilters, search: string) => {
		if (this.selectedFilterDept?.length) {
			return this.autocompleteService.getMasterType(MasterDataEnum.FACILITY_RESOURCE_TYPES).pipe(
				tap(response => {
					const resourceTypeId = response.filter(value => value.value === FacilityResourceTypesEnum.NURSE_STATION)[0]
						.id;
					pageConfig.q.filters = {
						departmentIdUlids: this.selectedFilterDept,
						facilityResourceType: resourceTypeId as number,
						status: true
					};
				}),
				switchMap(response => {
					return this.nurseStationWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
				})
			);
		}
		return EMPTY;
	};

	requestStatus = (pageConfig: ICommonFilters, search: string) => {
		const includeItems = [MedicalRecordDocStatusEnum.PENDING_APPROVAL, MedicalRecordDocStatusEnum.APPROVED];
		return this.autocompleteService.getMasterType(MasterDataEnum.MEDICAL_RECORD_DOC_REQ_STATUS, {}, includeItems).pipe(
			map(response => {
				return response.map(item => {
					if (item.value === MedicalRecordDocStatusEnum.PENDING_APPROVAL) {
						return { ...item, displayValue$: this.translocoService.selectTranslate("New Request") };
					}
					return item;
				});
			})
		);
	};

	requestFrom = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.MEDICAL_RECORD_DOC_REQUEST_FROM);
	};
	constructor(
		private authenticationService: AuthenticationService,
		private route: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private medicalRecordManagementWrapperService: MedicalRecordManagementWrapperService,
		private medicalRecordMgmtWrapperService: MedicalRecordManagementWrapperService,
		private matDialog: MatDialog,
		private hospitalWrapperService: HospitalWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private autocompleteService: AutocompleteService,
		private nurseStationWrapperService: NurseStationWrapperService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	ngOnInit() {
		this.setDefaultPage(this.pageConfig);
		this.checkPermissions();
		this.checkForPreviousFilters();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.setFilterConfig();
			this.setRowSelectionFormatter();
		}, TABLE_LOAD_DELAY);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(this.route.snapshot.data["writeAccessKey"]);
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

  handleClearSelection(){
    this.selectedFilterHospital = [];
    setValuetoObject(this.filterConfig[1], "tabFilters[2].filters[1].config.dataObs$", this.departments.bind(this, this.pageConfig, ""));
    setValuetoObject(this.filterConfig[1], "tabFilters[2].filters[2].config.dataObs$", this.stations.bind(this, this.pageConfig, ""));
  }

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const modifiedSearchText = setNullIfEmpty(searchText as string);
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds || [];

		this.pageConfig.q.orSearches = {
			patientId: selectedItems.includes("patientId") ? modifiedSearchText : null,
			patientName: selectedItems.includes("patientName") ? modifiedSearchText : null,
			requesterName: selectedItems.includes("requesterName") ? modifiedSearchText : null,
			hospital: selectedItems.includes("hospital") ? modifiedSearchText : null,
			department: selectedItems.includes("department") ? modifiedSearchText : null,
			station: selectedItems.includes("station") ? modifiedSearchText : null,
			employeeId: selectedItems.includes("employeeId") ? modifiedSearchText : null,
			citizenId: selectedItems.includes("citizenId") ? modifiedSearchText : null
		};

		let requestStartDate: string | null = null;
		let requestEndDate: string | null = null;
		if (filterData.groupDate1) {
			if (filterData.groupDate1.selectedDate) {
				requestStartDate = getUTCDateTime(getLocalStartOfDay(filterData.groupDate1.selectedDate as string));
				requestEndDate = getUTCDateTime(getLocalEndOfDay(filterData.groupDate1.selectedDate as string));
			} else if (filterData.groupDate1.selectedDateRange) {
				requestStartDate = getUTCDateTime(getLocalStartOfDay(filterData.groupDate1.selectedDateRange.begin as string));
				requestEndDate = getUTCDateTime(getLocalEndOfDay(filterData.groupDate1.selectedDateRange.end as string));
			}
		}

		this.pageConfig.q.filters = {
			fromRequestedDateTime: requestStartDate,
			toRequestedDateTime: requestEndDate,
			msoInstitutions: filterData.autocompleteInput1 as string[],
			msoDepartments: filterData.autocompleteInput2 as string[],
			msoNurseStations: filterData.autocompleteInput3 as string[],
			medicalRecordDocReqStatuses: (filterData.multipleCheckbox2 as number[]) || [],
			medicalRecordReqFrom: (filterData.multipleCheckbox1 as number[]) || []
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadData();
	}

	submitFilterChange(filterData: IFilterData) {
		this.selectedFilters = filterData;
	}

	openDetailsDialog(medicalRecord: MedicalRecordViewModel) {
		const dialogRef = this.matDialog.open(MedicalRecordDetailsDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				medicalRecord
			}
		});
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
							id: "patientName",
							displayValue$: this.translocoService.selectTranslate("Patient Name", {}, "registration"),
							value: "Patient Name"
						},
						{
							id: "requesterName",
							displayValue$: this.translocoService.selectTranslate("Requester's Name", {}, "registration"),
							value: "Requester's Name"
						},
						{
							id: "hospital",
							displayValue$: this.translocoService.selectTranslate("Hospital", {}, "registration"),
							value: "Hospital"
						},
						{
							id: "department",
							displayValue$: this.translocoService.selectTranslate("Department", {}, "registration"),
							value: "Department"
						},
						{
							id: "station",
							displayValue$: this.translocoService.selectTranslate("Nurse Station", {}, "registration"),
							value: "Nurse Station"
						},
						{
							id: "employeeId",
							displayValue$: this.translocoService.selectTranslate("Employee ID", {}, "registration"),
							value: "Employee ID"
						},
						{
							id: "citizenId",
							displayValue$: this.translocoService.selectTranslate("National ID", {}, "registration"),
							value: "National ID"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				isTabFilterConfig: true,
				tabFilters: [
					{
						label$: this.translocoService.selectTranslate("Type", {}, "registration"),
						filters: [
							{
								name: FilterEnum.MULTIPLE_CHECKBOX1,
								type: "multiple_checkbox",
								config: {
									headerText$: this.translocoService.selectTranslate("Record Type :", {}, "registration"),
									isAsyncData: true,
									isPaginatedData: false,
									changeType: "submit",
									dataObs$: this.requestFrom.bind(this),
									multiple: true,
									showSelectionCount: true,
									labelTemplateRef: this.medicalRecordRecordTypeFilterTemplate
								} as IMultipleCheckboxFilterconfig
							}
						]
					},
					{
						label$: this.translocoService.selectTranslate("Date Filter", {}, "registration"),
						filters: [
							{
								name: FilterEnum.GROUP_DATE1,
								type: "group_date",
								isGroupControl: true,
								config: {
									changeType: "submit",
									displayType: "radio",
									showSelectionCount: false,
									label$: this.translocoService.selectTranslate("Request Date:", {}, "registration"),
									items: [
										{
											id: "exactDate",
											value: "Exact Date",
											data: {
												label$: this.translocoService.selectTranslate("Select Date", {}, "registration"),
												type: "date",
												placeholder$: this.translocoService.selectTranslate("Exact Date")
											}
										},
										{
											id: "dateRange",
											value: "Date Range",
											data: {
												label$: this.translocoService.selectTranslate("Select Date Range", {}, "registration"),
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
						]
					},
					{
						label$: this.translocoService.selectTranslate("Hospital / Department / Nurse Station", {}, "registration"),
						filters: [
							{
								name: FilterEnum.AUTOCOMPLETE_INPUT1,
								type: "autocomplete",
								config: {
									dataObs$: this.institution.bind(this),
									placeholder$: this.translocoService.selectTranslate("Hospital", {}, "registration"),
									headerText$: this.translocoService.selectTranslate("Hospital:", {}, "registration"),
									isPaginatedData: true,
									isAsyncData: true,
									isIndependent: true,
									searchable: true,
									showCheckbox: true,
									multiple: true,
									changeType: "submit"
								} as IFilterAutoCompleteConfig
							},
							{
								name: FilterEnum.AUTOCOMPLETE_INPUT2,
								type: "autocomplete",
								config: {
									dataObs$: this.departments.bind(this),
									placeholder$: this.translocoService.selectTranslate("Department", {}, "registration"),
									headerText$: this.translocoService.selectTranslate("Department:", {}, "registration"),
									isPaginatedData: true,
									isAsyncData: true,
									searchable: true,
									isDependent: true,
                  dependsOn: [FilterEnum.AUTOCOMPLETE_INPUT1],
                  dependencyCb: (dependencyName, value) => {
                    if(value){
                      this.selectedFilterHospital = value;
                    }
                  },
									showCheckbox: true,
									multiple: true,
									changeType: "submit"
								} as IFilterAutoCompleteConfig
							},
							{
								name: FilterEnum.AUTOCOMPLETE_INPUT3,
								type: "autocomplete",
								config: {
									dataObs$: this.stations.bind(this),
									placeholder$: this.translocoService.selectTranslate("Nurse Station:", {}, "registration"),
									headerText$: this.translocoService.selectTranslate("Nurse Station:", {}, "registration"),
									isPaginatedData: true,
									isAsyncData: true,
									searchable: true,
									isDependent: true,
                  dependsOn: [FilterEnum.AUTOCOMPLETE_INPUT2],
                  dependencyCb: (dependencyName, value) => {
                    if(value){
                      this.selectedFilterDept = value;
                    }
                  },
									isReset: false,
									showCheckbox: true,
									multiple: true,
									changeType: "submit"
								} as IFilterAutoCompleteConfig
							}
						]
					},
					{
						label$: this.translocoService.selectTranslate("Status", {}, "registration"),
						filters: [
							{
								name: FilterEnum.MULTIPLE_CHECKBOX2,
								type: "multiple_checkbox",
								config: {
									headerText$: this.translocoService.selectTranslate("Status :", {}, "registration"),
									isAsyncData: true,
									isPaginatedData: false,
									changeType: "submit",
									dataObs$: this.requestStatus.bind(this),
									multiple: true,
									showSelectionCount: true,
									labelTemplateRef: this.medicalRecordFilterStatusTemplate
								} as IMultipleCheckboxFilterconfig
							}
						]
					}
				]
			} as IFilterConfig
		];
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(ListingTileEnum.MEDICAL_RECORD_MGMT_APPROVAL);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadData();
		}
	}

	getMedicalRecordStatusColor(status: MedicalRecordStatusEnum) {
		return getMedicalRecordStatusColorV2(status);
	}
	loadData() {
		this.isLoading = true;
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.getMedicalRecordCall()
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.manageMultipleSelection(this.allowMultiple);
					this.medicalRecordRequests = response.items;
					this.medicalRecordManagementWrapperService.updateMedRecordCardCount();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	getMedicalRecordCall() {
		if (this.pageConfig.q.filters?.medicalRecordDocReqStatuses?.length) {
			this.totalItems$ = this.medicalRecordManagementWrapperService
				.getMedicalRecordDocumentRequestCount(this.pageConfig)
				.pipe(tap(count => (this.totalItems = count)));
			return this.medicalRecordManagementWrapperService.getMedicalRecordDocumentRequests(this.pageConfig);
		} else {
			const includeStatuses = [MedicalRecordDocStatusEnum.PENDING_APPROVAL, MedicalRecordDocStatusEnum.APPROVED];
			return this.autocompleteService
				.getMasterType(MasterDataEnum.MEDICAL_RECORD_DOC_REQ_STATUS, {}, includeStatuses)
				.pipe(
					tap(response => {
						this.pageConfig.q.filters = {
							...this.pageConfig.q.filters,
							medicalRecordDocReqStatuses: response.map(item => item.id)
						};
					}),
					switchMap(response => {
						this.totalItems$ = this.medicalRecordManagementWrapperService
							.getMedicalRecordDocumentRequestCount(this.pageConfig)
							.pipe(tap(count => (this.totalItems = count)));
						return this.medicalRecordManagementWrapperService.getMedicalRecordDocumentRequests(this.pageConfig);
					})
				);
		}
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadData();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadData();
	}

	rowSelectionChanged(data: MedicalRecordViewModel[]) {
		if (!data.length) {
			this.selectedRequests = [];
			return;
		}
		this.selectedRequests = data;
	}

	setRowSelectionFormatter() {
		this.rowSelectionFormatter = {
			disabled: (rowData: MedicalRecordViewModel) => rowData.status !== MedicalRecordDocStatusEnum.PENDING_APPROVAL,
			hideCheckbox: (rowData: MedicalRecordViewModel) => rowData.status !== MedicalRecordDocStatusEnum.PENDING_APPROVAL
		};
	}

	rowSelectorComparatorFn = (o1: MedicalRecordViewModel, o2: MedicalRecordViewModel) => {
		return o1.idUlid === o2.idUlid;
	};

	manageMultipleSelection(flag = false, rowData?: MedicalRecordViewModel) {
		this.allowMultiple = flag;
		if (flag && rowData) {
			this.selectedRequests.push(rowData);
			this.rowSelected.push(rowData);
			this.rowSelected = deepClone(this.rowSelected);
		}
		if (!flag) {
			this.rowSelected = deepClone([]);
		}
	}

	updateStatusDialog(medicalRecordDocStatus: MedicalRecordDocStatusEnum, index?: number, row?: MedicalRecordViewModel) {
		this.isStatusUpdating = true;
		this.masterDataService
			.getMasterTypes(MasterDataEnum.MEDICAL_RECORD_DOC_REQ_STATUS)
			.pipe(
				switchMap((response: IPageableData<IMasterData>) => {
					const statusKey = response.items.find(item => item.label === medicalRecordDocStatus)?.idInt;
					const requests = MedicalRecordStatusPayload.mapFromData(row?.idUlid as string, statusKey as number, null);
					return this.medicalRecordManagementWrapperService.updateMedicalRecordRequestStatus(row?.idUlid as string, {
						medicalRecordDocReqStatus: statusKey as number
					});
				}),
				this.pickFirstOrUntil(),
				finalize(() => (this.isStatusUpdating = false))
			)
			.subscribe({
				next: response => {
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Updated successfully", {}, "registration")
					);
					 this.loadData();
					this.medicalRecordMgmtWrapperService.cardCountUpdate$.next(null);
					this.updateList(response, index as number, medicalRecordDocStatus);
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	updateList(updatedData: MedicalRecordViewModel, index: number, medicalRecordDocStatus: MedicalRecordDocStatusEnum) {
		const data = [...this.medicalRecordRequests];
		if (
			medicalRecordDocStatus === MedicalRecordDocStatusEnum.REJECTED ||
			medicalRecordDocStatus === MedicalRecordDocStatusEnum.RECEIVED
		) {
			data.splice(index, 1);
		} else {
			data.splice(index, 1, updatedData);
		}
		this.medicalRecordRequests = [...data];
	}

	openRequestPatientDocDialog() {
		const dialogRef = this.matDialog.open(RequestPatientDocDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG
			// data: {}
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe(response => {
				if (response) {
					this.allowMultiple = false;
					this.loadData();
				}
			});
	}

	handleQRFilterSearch(qrId: string) {
		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			patientId: qrId || null
		};
		this.loadData();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Patient Name", {}, "registration"),
				valueFieldPath: null,
				fieldId: "name",
				cellTemplate: this.nameTemplate,
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
				valueFieldPath: ["hnNo"],
				fieldId: "hn"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Type", {}, "registration"),
				valueFieldPath: null,
				fieldId: "type",
				cellTemplate: this.requestTypeTemplate,
				width: "3%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Request Date", {}, "registration"),
				valueFieldPath: null,
				fieldId: "reqDate",
				cellTemplate: this.requestDateTemplate,
				type: "date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Approved Date", {}, "registration"),
				valueFieldPath: null,
				fieldId: "approvedDate",
				cellTemplate: this.approvedDateTemplate,
				type: "date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Duration", {}, "registration"),
				valueFieldPath: null,
				fieldId: "duration",
				cellTemplate: this.durationTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Hospital", {}, "registration"),
				valueFieldPath: ["institution"],
				fieldId: "institution"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Department", {}, "registration"),
				valueFieldPath: ["department"],
				fieldId: "dept"
			},
      {
        columnLabel: this.translocoService.selectTranslate("Nurse Station/Wards", {}, "registration"),
        valueFieldPath: null,
        fieldId: "nurseStationOrWard",
        cellTemplate: this.nurseStationOrWardTemplate,
    },
			{
				columnLabel: this.translocoService.selectTranslate("Requester", {}, "registration"),
				valueFieldPath: null,
				fieldId: "requester",
				cellTemplate: this.requestedByNameTemplate
			},
      {
				columnLabel: this.translocoService.selectTranslate("Note", {}, "registration"),
				valueFieldPath:["note"],
				fieldId: "note",
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				width: "150px",
				cellTemplate: this.patientActionTemplate,
				pinned: "right",
				class: "align-right"
			}
		];
	}

	onPrintMedicalInfo(medicalRecord: MedicalRecordViewModel) {
		this.currentMedicalRecord = medicalRecord;
		if (!!this.currentMedicalRecord) {
			setTimeout(() => {
				const content = document.getElementById("requestInfo")?.outerHTML;

				const newWin = window.open("");
				if (newWin) {
					newWin.document.write("<title>Document</title>");
					newWin.document.write(content as string);
					setTimeout(function () {
						newWin.onafterprint = newWin.close;
						newWin.print();
					}, 500);
				}
			}, 500);
		}
	}
}
