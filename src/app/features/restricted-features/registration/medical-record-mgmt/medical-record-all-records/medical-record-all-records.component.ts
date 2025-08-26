import { finalize, forkJoin, Observable, of, switchMap, tap } from "rxjs";

import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { RequestPatientDocDialogComponent } from "@shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";
import { DEFAULT_PAGE_SIZE, DIALOG_WIDTH, DIALOG_WIDTH_LG, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FacilityResourceTypesEnum } from "@shared/enums/facility-resource-types.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import {
	MedicalRecordDocStatusEnum,
	MedicalRecordRequestFromEnum,
	MedicalRecordStatusEnum
} from "@shared/enums/medical-record-doc-status.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getMedicalRecordStatusColorV2 } from "@shared/functions/medical-record-utility.function";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import {
	IFilterConfig,
	IFilterData,
	IFilterGroupSelectSearchConfig,
	IMultipleCheckboxFilterconfig
} from "@shared/models/interfaces/computed/IFilter";
import { IPersonDetail } from "@shared/models/interfaces/http/IPersonDetail";
import { MedicalRecordViewModel } from "@shared/models/view/medical-record.view";
import { PersonMinified } from "@shared/models/view/person.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { MedicalRecordManagementWrapperService } from "@shared/services/local-services/wrapper/medical-record-management-wrapper.service";
import { NurseStationWrapperService } from "@shared/services/local-services/wrapper/nurse-station-wrapper.service";
import { ITableColumn, ITableRowSelectionFormatter } from "@ui/tables/generic-table/model/generic-table.model";

import { MedicalRecordDetailsDialogComponent } from "../medical-record-details-dialog/medical-record-details-dialog.component";

@Component({
	selector: "app-medical-record-all-request",
	templateUrl: "./medical-record-all-records.component.html",
	styleUrls: ["./medical-record-all-records.component.scss"]
})
export class MedicalRecordAllRecordsComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("patientAvatarTemplate") patientAvatarTemplate!: TemplateRef<any>;
	@ViewChild("patientNameTemplate") patientNameTemplate!: TemplateRef<any>;
	@ViewChild("patientActionTemplate") patientActionTemplate!: TemplateRef<any>;
	@ViewChild("opdMedicalRecordStatusTemplate") opdMedicalRecordStatusTemplate!: TemplateRef<any>;
	@ViewChild("ipdMedicalRecordStatusTemplate") ipdMedicalRecordStatusTemplate!: TemplateRef<any>;
	@ViewChild("medicalRecordFilterStatusTemplate") medicalRecordFilterStatusTemplate!: TemplateRef<any>;

	columns: ITableColumn<PersonMinified>[] = [];
	medicalRecordRequests: Array<MedicalRecordViewModel> = [];
	patientsMedicalRecords: Array<PersonMinified> = [];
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
	currentSelectedRecordStatus: string | null = null;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.REGISTRATION_MED_RECORD_MGMT_ALL_RECORDS);
	medicalRecordDocStatusEnum = MedicalRecordDocStatusEnum;
	medicalRecordDocStatusData: Array<IMasterData> = [];
	medicalRecordFromData: Array<IMasterData> = [];
	pageConfig: ICommonFilters = {
		q: {
			filters: {},
			searches: {},
			pageSize: DEFAULT_PAGE_SIZE
		},
		page: 1
	};

	medicalRecordStatusEnum = MedicalRecordStatusEnum;
	requestFromEnum = MedicalRecordRequestFromEnum;

	isReporting: boolean = false;

	cardActionTemplate: TemplateRef<any>;

	institution = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	departments = (pageConfig: ICommonFilters, search: string) => {
		if (pageConfig.q.filters) {
			pageConfig.q.filters.parentMsoIdUlid = null;
		}
		return this.departmentWrapperService.getDepartmentForAutoComplete(pageConfig);
	};

	stations = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.FACILITY_RESOURCE_TYPES).pipe(
			tap(response => {
				const resourceTypeId = response.filter(value => value.value === FacilityResourceTypesEnum.NURSE_STATION)[0].id;
				pageConfig.q.filters = {
					msoIdUlid: null,
					facilityResourceType: resourceTypeId as number,
					status: true
				};
			}),
			switchMap(response => {
				return this.nurseStationWrapperService.getAllNurseStationsForAutoComplete(pageConfig);
			})
		);
	};

	opdStatus = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.MEDICAL_RECORD_DOC_STATUS);
	};
	ipdStatus = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.MEDICAL_RECORD_DOC_STATUS);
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
		private nurseStationWrapperService: NurseStationWrapperService,
		private masterDataService: MasterDataService
	) {
		super();
	}

	ngOnInit() {
		this.getMasterData();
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

	handleFilters(filterData: IFilterData) {
		const searchText = filterData.groupSelectSearch1.searchText;
		const modifiedSearchText = setNullIfEmpty(searchText as string);
		const selectedItems = filterData.groupSelectSearch1.selectedItemIds || [];

		
		this.pageConfig.q.orSearches = {
			patientId: selectedItems.includes("patientId") ? modifiedSearchText : null,
			patientName: selectedItems.includes("patientName") ? modifiedSearchText : null,
			employeeId: selectedItems.includes("employeeId") ? modifiedSearchText : null,
			citizenId: selectedItems.includes("citizenId") ? modifiedSearchText : null
		};

		this.pageConfig.q.filters = {
			opdMedicalDocStatuses: (filterData.multipleCheckbox1 as number[]) || [],
			ipdMedicalDocStatuses: (filterData.multipleCheckbox2 as number[]) || []
		};
		this.handlePageOnFiltersChange(this.pageConfig);
		this.loadData();
	}

	getMasterData() {
		const obs$ = [
			this.masterDataService.getMasterTypes(MasterDataEnum.MEDICAL_RECORD_DOC_REQUEST_FROM),
			this.masterDataService.getMasterTypes(MasterDataEnum.MEDICAL_RECORD_DOC_STATUS)
		];
		forkJoin(obs$)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.medicalRecordFromData = response[0].items;
					this.medicalRecordDocStatusData = response[1].items;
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
							id: "citizenId",
							displayValue$: this.translocoService.selectTranslate("Citizen ID", {}, "registration"),
							value: "Citizen ID"
						},
						{
							id: "employeeId",
							displayValue$: this.translocoService.selectTranslate("Employee ID", {}, "registration"),
							value: "Employee ID"
						},
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX1,
				type: "multiple_checkbox",
				config: {
					headerText$: this.translocoService.selectTranslate("OPD Medical Record Status", {}, "registration"),
					isAsyncData: true,
					isPaginatedData: false,
					changeType: "submit",
					dataObs$: this.opdStatus.bind(this),
					multiple: true,
					showSelectionCount: true,
					labelTemplateRef: this.medicalRecordFilterStatusTemplate
				} as IMultipleCheckboxFilterconfig
			},
			{
				name: FilterEnum.MULTIPLE_CHECKBOX2,
				type: "multiple_checkbox",
				config: {
					headerText$: this.translocoService.selectTranslate("IPD Medical Record Status", {}, "registration"),
					isAsyncData: true,
					isPaginatedData: false,
					changeType: "submit",
					dataObs$: this.ipdStatus.bind(this),
					multiple: true,
					showSelectionCount: true,
					labelTemplateRef: this.medicalRecordFilterStatusTemplate
				} as IMultipleCheckboxFilterconfig
			}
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
		this.patientsMedicalRecords = [];
		this.unsubscribeSubscriptionList();
		this.totalItems$ = this.medicalRecordManagementWrapperService
			.getAllPatientMedicalRecordsCount(this.pageConfig)
			.pipe(tap(count => (this.totalItems = count)));
		this.subscriptionList = this.medicalRecordManagementWrapperService
			.getAllPatientMedicalRecords(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					// this.manageMultipleSelection(this.allowMultiple);
					this.patientsMedicalRecords = response.items;
					this.medicalRecordManagementWrapperService.updateMedRecordCardCount();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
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
		const { PENDING_APPROVAL, PENDING_RECEIVED, RETURN_OVER_DUE } = MedicalRecordDocStatusEnum;

		const shouldDisableOrHideCheckbox = (rowData: MedicalRecordViewModel): boolean => {
			if (this.currentSelectedRecordStatus === PENDING_APPROVAL) {
				return rowData.status !== PENDING_APPROVAL;
			}

			if (
				this.currentSelectedRecordStatus === PENDING_RECEIVED ||
				this.currentSelectedRecordStatus === RETURN_OVER_DUE
			) {
				return rowData.status !== PENDING_RECEIVED && !rowData.isReturnOverdue;
			}

			return true;
		};

		this.rowSelectionFormatter = {
			disabled: shouldDisableOrHideCheckbox,
			hideCheckbox: shouldDisableOrHideCheckbox
		};
	}

	// rowSelectorComparatorFn = (o1: MedicalRecordViewModel, o2: MedicalRecordViewModel) => {
	// 	return o1.idUlid === o2.idUlid;
	// };

	// manageMultipleSelection(flag = false, rowData?: MedicalRecordViewModel) {
	// 	this.allowMultiple = flag;
	// 	if (flag && rowData) {
	// 		this.selectedRequests.push(rowData);
	// 		this.rowSelected.push(rowData);
	// 		this.rowSelected = deepClone(this.rowSelected);
	// 		this.currentSelectedRecordStatus = rowData.status;
	// 	}
	// 	if (!flag) {
	// 		this.selectedRequests = [];
	// 		this.rowSelected = deepClone([]);
	// 		this.currentSelectedRecordStatus = null;
	// 	}
	// }

	allowManageMultiple(data: MedicalRecordViewModel) {
		const { APPROVED, RECEIVED, REJECTED } = MedicalRecordDocStatusEnum;
		return data.status === APPROVED || data.status === RECEIVED || data.status === REJECTED;
	}

	// updateStatusDialog(medicalRecordDocStatus: MedicalRecordDocStatusEnum, index?: number, row?: MedicalRecordViewModel) {
	// 	this.matDialog
	// 		.open(MedicalRecordDialogComponent, {
	// 			autoFocus: false,
	// 			width: DIALOG_WIDTH,
	// 			data: {
	// 				status: medicalRecordDocStatus,
	// 				data: row ? row : this.selectedRequests
	// 			}
	// 		})
	// 		.afterClosed()
	// 		.pipe(this.pickFirstOrUntil())
	// 		.subscribe({
	// 			next: response => {
	// 				if (response) {
	// 					this.allowMultiple = false;
	// 					this.loadData();
	// 				}
	// 			}
	// 		});
	// }

	reportMedicalRecord(
		status: MedicalRecordStatusEnum,
		from: MedicalRecordRequestFromEnum,
		patientId: string,
		index?: number
	) {
		const statusId = this.medicalRecordDocStatusData.find(item => item.label === status)?.idInt;
		const fromId = this.medicalRecordFromData.find(item => item.label === from)?.idInt;

		this.isReporting = true;
		this.medicalRecordManagementWrapperService
			.updateRequestDocStatus(patientId, {
				medicalRecordDocReqFrom: fromId as number,
				medicalRecordDocStatus: statusId as number
			})
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isReporting = false))
			)
			.subscribe({
				next: response => {
					if (response) {
						this.updateList(response, index as number);
						// this.loadData();
					}
				}
			});
	}

	updateList(updatedData: IPersonDetail, index: number) {
		const data = [...this.patientsMedicalRecords];
		const updatedPersonData = PersonMinified.mapFromPersonDetail(updatedData);
		data.splice(index, 1, updatedPersonData);
		this.patientsMedicalRecords = [...data];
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
					this.loadData();
				}
			});
	}

	openDetailsDialog(patient: PersonMinified) {
		const dialogRef = this.matDialog.open(MedicalRecordDetailsDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH,
			data: {
				patient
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
				columnLabel: this.translocoService.selectTranslate("Patient ID", {}, "registration"),
				valueFieldPath: ["id"],
				fieldId: "id",
				width: "12%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Patient Name", {}, "registration"),
				valueFieldPath: null,
				fieldId: "name",
				cellTemplate: this.patientNameTemplate,
				width: "20%"
			},
      {
          columnLabel: this.translocoService.selectTranslate("Citizen ID", {}, "registration"),
          valueFieldPath: ["citizenId"],
          fieldId: "citizenId",
          width: "15%"
      },
      {
        columnLabel: this.translocoService.selectTranslate("Employee ID", {}, "registration"),
        valueFieldPath: ["employeeId"],
        fieldId: "employeeId",
        width: "15%"
      },
			{
				columnLabel: this.translocoService.selectTranslate("OPD Medical Record", {}, "registration"),
				valueFieldPath: null,
				fieldId: "opdStatus",
				width: "16%",
				cellTemplate: this.opdMedicalRecordStatusTemplate
			},
			{
				columnLabel: this.translocoService.selectTranslate("IPD Medical Record", {}, "registration"),
				valueFieldPath: null,
				fieldId: "ipdStatus",
				width: "16%",
				cellTemplate: this.ipdMedicalRecordStatusTemplate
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
				width: "6%",
				cellTemplate: this.patientActionTemplate,
				pinned: "right",
				class: "align-right"
			}
		];
	}
}
