import { EMPTY, Observable, of, tap } from "rxjs";
import { finalize, map, switchMap } from "rxjs/operators";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MedicalRecordDocStatusEnum, MedicalRecordStatusEnum } from "@shared/enums/medical-record-doc-status.enum";
import { getLocalEndOfDay, getLocalStartOfDay, getUTCDateTime } from "@shared/functions/date.functions";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getMedicalRecordStatusColorV2 } from "@shared/functions/medical-record-utility.function";
import { getDefaultErrorHandlerConfig, setNullIfEmpty, setValuetoObject } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupDateConfig,
	IFilterGroupSelectSearchConfig,
	IMultipleCheckboxFilterconfig
} from "@shared/models/interfaces/computed/IFilter";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { MedicalRecordDetailsDialogComponent } from "../medical-record-details-dialog/medical-record-details-dialog.component";
import { MedicalRecordDialogComponent } from "../medical-record-dialog/medical-record-dialog.component";

@Component({
	selector: "app-medical-record-receive-request",
	templateUrl: "./medical-record-complete-records.component.html",
	styleUrls: ["./medical-record-complete-records.component.scss"]
})
export class MedicalRecordCompleteRecordsComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("patientAvatarTemplate") patientAvatarTemplate!: TemplateRef<any>;
	@ViewChild("nameTemplate") nameTemplate!: TemplateRef<any>;
	@ViewChild("patientActionTemplate") patientActionTemplate!: TemplateRef<any>;
	@ViewChild("patientStatusTemplate") patientStatusTemplate!: TemplateRef<any>;
	@ViewChild("medicalRecordRecordTypeFilterTemplate") medicalRecordRecordTypeFilterTemplate!: TemplateRef<any>;
	@ViewChild("medicalRecordFilterStatusTemplate") medicalRecordFilterStatusTemplate!: TemplateRef<any>;
	@ViewChild("requestStartDateTemplate") requestStartDateTemplate!: TemplateRef<any>;
	@ViewChild("requestEndDateTemplate") requestEndDateTemplate!: TemplateRef<any>;
	@ViewChild("approvedDateTemplate") approvedDateTemplate!: TemplateRef<any>;
	@ViewChild("durationTemplate") durationTemplate!: TemplateRef<any>;

	columns: ITableColumn<MedicalRecordViewModel>[] = [];
	medicalRecordRequests: Array<MedicalRecordViewModel> = [];
	selectedRequests: Array<MedicalRecordViewModel> = [];
	rowSelected: Array<MedicalRecordViewModel> = [];
	totalItems$: Observable<number>;
	totalItems: number = 0;
	rowSelectionFormatter: ITableRowSelectionFormatter = {};
	currentMedicalRecord: MedicalRecordViewModel;
	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;
	filterConfig: Array<IFilterConfig> = [];
	isFilterEmpty: boolean = true;

	isLoading: boolean = false;
	hasWriteAccess = false;
	allowMultiple = false;

	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.REGISTRATION_MED_RECORD_MGMT_COMPLETE_RECORDS);
	medicalRecordDocStatusEnum = MedicalRecordDocStatusEnum;
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	cardActionTemplate: TemplateRef<any>;
	medicalRecordStatusEnum = MedicalRecordStatusEnum;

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
		const includeItems = [MedicalRecordDocStatusEnum.REJECTED, MedicalRecordDocStatusEnum.RETURNED];
		return this.autocompleteService.getMasterType(MasterDataEnum.MEDICAL_RECORD_DOC_REQ_STATUS, {}, includeItems).pipe(
			map(response => {
				return response
					.map(item => {
						if (item.value === MedicalRecordDocStatusEnum.REJECTED) {
							return {
								...item,
								displayValue$: this.translocoService.selectTranslate(MedicalRecordStatusEnum.REJECTED)
							};
						} else if (item.value === MedicalRecordDocStatusEnum.RETURNED) {
							return {
								...item,
								displayValue$: this.translocoService.selectTranslate(MedicalRecordStatusEnum.RETURNED)
							};
						}
						return item;
					})
					.reverse();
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
		private matDialog: MatDialog,
		private hospitalWrapperService: HospitalWrapperService,
		private departmentWrapperService: DepartmentWrapperService,
		private autocompleteService: AutocompleteService,
		private nurseStationWrapperService: NurseStationWrapperService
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
			this.setFilterConfig();
			this.setTableConfig();
			this.setRowSelectionFormatter();
		}, TABLE_LOAD_DELAY);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(this.route.snapshot.data["writeAccessKey"]);
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	submitFilterChange(filterData: IFilterData) {
		this.selectedFilters = filterData;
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
		let returnStartDate: string | null = null;
		let returntEndDate: string | null = null;
		if (filterData.groupDate1) {
			if (filterData.groupDate1.selectedDate) {
				requestStartDate = getUTCDateTime(getLocalStartOfDay(filterData.groupDate1.selectedDate as string));
				requestEndDate = getUTCDateTime(getLocalEndOfDay(filterData.groupDate1.selectedDate as string));
			} else if (filterData.groupDate1.selectedDateRange) {
				requestStartDate = getUTCDateTime(getLocalStartOfDay(filterData.groupDate1.selectedDateRange.begin as string));
				requestEndDate = getUTCDateTime(getLocalEndOfDay(filterData.groupDate1.selectedDateRange.end as string));
			}
		}
		if (filterData.groupDate2) {
			if (filterData.groupDate2.selectedDate) {
				returnStartDate = getUTCDateTime(getLocalStartOfDay(filterData.groupDate2.selectedDate as string));
				returntEndDate = getUTCDateTime(getLocalEndOfDay(filterData.groupDate2.selectedDate as string));
			} else if (filterData.groupDate2.selectedDateRange) {
				returnStartDate = getUTCDateTime(getLocalStartOfDay(filterData.groupDate2.selectedDateRange.begin as string));
				returntEndDate = getUTCDateTime(getLocalEndOfDay(filterData.groupDate2.selectedDateRange.end as string));
			}
		}

		this.pageConfig.q.filters = {
			fromRequestedDateTime: requestStartDate,
			toRequestedDateTime: requestEndDate,
			fromReturnedDateTime: returnStartDate,
			toReturnedDateTime: returntEndDate,
			msoInstitutions: filterData.autocompleteInput1 as string[],
			msoDepartments: filterData.autocompleteInput2 as string[],
			msoNurseStations: filterData.autocompleteInput3 as string[],
			medicalRecordDocReqStatuses: (filterData.multipleCheckbox2 as number[]) || [],
			medicalRecordReqFrom: (filterData.multipleCheckbox1 as number[]) || []
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadData();
	}

	openDetailsDialog(medicalRecord: MedicalRecordViewModel) {
		const dialogRef = this.matDialog.open(MedicalRecordDetailsDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				medicalRecord,
				isCompleteTab: true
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
									headerText$: this.translocoService.selectTranslate("Record Type", {}, "registration"),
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
								isTabFilterConfig: true,
								tabFilters: [
									{
										label$: this.translocoService.selectTranslate("Request Date", {}, "registration"),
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
										label$: this.translocoService.selectTranslate("Return Date", {}, "registration"),
										filters: [
											{
												name: FilterEnum.GROUP_DATE2,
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
									}
								]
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
									isReset: false,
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
									headerText$: this.translocoService.selectTranslate("Record Type", {}, "registration"),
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
		const filterData = hasFilterDataInSessionStorage(ListingTileEnum.MEDICAL_RECORD_MGMT_RECEIVE);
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
					// this.manageMultipleSelection(this.allowMultiple);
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
			const includeStatuses = [MedicalRecordDocStatusEnum.REJECTED, MedicalRecordDocStatusEnum.RETURNED];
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
			disabled: (rowData: MedicalRecordViewModel) => {
				return rowData.status !== MedicalRecordDocStatusEnum.PENDING_RECEIVED && !rowData.isReturnOverdue;
			},
			hideCheckbox: (rowData: MedicalRecordViewModel) => {
				return rowData.status !== MedicalRecordDocStatusEnum.PENDING_RECEIVED && !rowData.isReturnOverdue;
			}
		};
	}

	rowSelectorComparatorFn = (o1: MedicalRecordViewModel, o2: MedicalRecordViewModel) => {
		return o1.idUlid === o2.idUlid;
	};

	// manageMultipleSelection(flag = false, rowData?: MedicalRecordViewModel) {
	// 	this.allowMultiple = flag;
	// 	if (flag && rowData) {
	// 		this.selectedRequests.push(rowData);
	// 		this.rowSelected.push(rowData);
	// 		this.rowSelected = deepClone(this.rowSelected);
	// 	}
	// 	if (!flag) {
	// 		this.rowSelected = deepClone([]);
	// 		this.selectedRequests = [];
	// 	}
	// }

	updateStatusDialog(medicalRecordDocStatus: MedicalRecordDocStatusEnum, index?: number, row?: MedicalRecordViewModel) {
		this.matDialog
			.open(MedicalRecordDialogComponent, {
				autoFocus: false,
				width: DIALOG_WIDTH,
				data: {
					status: medicalRecordDocStatus,
					data: row ? row : this.selectedRequests
				}
			})
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.allowMultiple = false;
						this.loadData();
					}
				}
			});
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
				valueFieldPath: ["docReqFrom"],
				fieldId: "docreqfrom"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Request Date", {}, "registration"),
				valueFieldPath: null,
				fieldId: "reqDate",
				cellTemplate: this.requestStartDateTemplate,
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
				columnLabel: this.translocoService.selectTranslate("Return Date", {}, "registration"),
				valueFieldPath: null,
				fieldId: "retData",
				cellTemplate: this.requestEndDateTemplate,
				type: "date"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Duration", {}, "registration"),
				valueFieldPath: null,
				cellTemplate: this.durationTemplate,
				fieldId: "duration"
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
				fieldId: "nurseOrWard"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Requester", {}, "registration"),
				valueFieldPath: null,
				fieldId: "requester",
				cellTemplate: this.nameTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "registration"),
				valueFieldPath: null,
				fieldId: "status",
				cellTemplate: this.patientStatusTemplate
			},
      {
				columnLabel: this.translocoService.selectTranslate("Note", {}, "registration"),
				valueFieldPath:["note"],
				fieldId: "note",
          maxWidth:"300px",
			},
			{
				columnLabel: of(""),
				valueFieldPath: null,
				fieldId: "action",
				width: "30px",
				cellTemplate: this.patientActionTemplate,
				pinned: "right",
				class: "align-right"
			}
		];
	}

	handleQRFilterSearch(qrId: string) {
		this.pageConfig.q.filters = {
			...this.pageConfig.q.filters,
			patientId: qrId || null
		};
		this.loadData();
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
