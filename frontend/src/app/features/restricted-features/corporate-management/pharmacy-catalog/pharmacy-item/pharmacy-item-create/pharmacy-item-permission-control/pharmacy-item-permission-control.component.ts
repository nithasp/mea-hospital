import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { PageEvent } from "@angular/material/paginator";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from "@shared/models/interfaces/computed/IFilter";
import { FormBuilder, FormControl, FormGroup } from "@angular/forms";
import {
	CorpPharmacyItemPermissionControlForm,
	CorpPharmacyItemPermissionControlFormModal
} from "@shared/models/forms/corp-pharmacy-item-permission-control.form";
import { FormService } from "@shared/services/global-services/base/form.service";
import { CorpPharmacyItemPermissionControlPayload } from "@shared/models/payload/corp-pharmacy-item-permission-control.payload";
import { CorpPharmacyItemWrapperService } from "@shared/services/local-services/wrapper/corp-pharmacy-item-wrapper.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { finalize } from "rxjs";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";
import { CorpPharmacyItemAuthorizedUserViewModel } from "@shared/models/view/corp-pharmacy-item-authorized-user.view";
import { FilterEnum } from "@shared/enums/filter.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { IPharmacyAuthorizedUserFilter } from "@shared/models/interfaces/filters/ICorpPharmacyItem ";
import {
	formatChipset,
	removeEmptyOrNullFromObject
} from "@shared/functions/utility.functions";
import { CorpPharmacyItemViewModel } from "@shared/models/view/corp-pharmacy-item.view";
import { PharmacyAuthorizedUserAddComponent } from "./pharmacy-authorized-user-add/pharmacy-authorized-user-add.component";
import { MatDialog } from "@angular/material/dialog";
import { MAX_MODAL_WIDTH } from "@shared/constants/utility";
import { MasterDataService } from "@shared/services/global-services/http/master-data.service";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { IMasterData } from "@shared/models/interfaces/base/IMasterData";
import { IPageableData } from "@shared/models/interfaces/base/IBase";
import { CorpPharmacyItemAuthorizedPatientViewModel } from "@shared/models/view/corp-pharmacy-item-authorized-patient.view";
import { PharmacyAuthorizedPatientAddComponent } from "./pharmacy-authorized-patient-add/pharmacy-authorized-patient-add.component";
import { formatLocalDateTime } from "@shared/functions";
import { DATETIME_DISPLAY_FORMAT } from "@shared/constants/date-time";

@Component({
	selector: "app-pharmacy-item-permission-control",
	templateUrl: "./pharmacy-item-permission-control.component.html",
	styleUrls: ["./pharmacy-item-permission-control.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpPharmacyCatalog" }]
})
export class PharmacyItemPermissionControlComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("staffTypeTemplate") staffTypeTemplate!: TemplateRef<any>;
	@ViewChild("specialtyTemplate") specialtyTemplate!: TemplateRef<any>;
	@ViewChild("actionTemplate") actionTemplate!: TemplateRef<any>;

	public columns: ITableColumn<CorpPharmacyItemAuthorizedUserViewModel>[] = [];
	public patientColumns: ITableColumn<CorpPharmacyItemAuthorizedPatientViewModel>[] = [];
	public hasWriteAccess = false;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public tabSetup: boolean = false;
	public totalItems: number = 0;
	public patientTotalItems: number = 0;
	public userList: CorpPharmacyItemAuthorizedUserViewModel[] = [];
	public patientList: CorpPharmacyItemAuthorizedPatientViewModel[] = [];

	public filterConfig: Array<IFilterConfig> = [];
	public patientFilterConfig: Array<IFilterConfig> = [];
	public sessionFilterData: IFilterData;
	public patientSessionFilterData: IFilterData;
	public pharmacyItemPermissionFormGroup: FormGroup<CorpPharmacyItemPermissionControlForm>;
	public pharmacyItemData: CorpPharmacyItemViewModel;

	public pharmacyId: number;
	public itemPermissionId: number;
	
	public updatedAt?: string = "";
	public updatedByName?: string = "";
	public pageConfig: IPharmacyAuthorizedUserFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		permission_control_id: 0
	};
	public resetBtnFilter = { value: false };
	public showActiveItems = new FormControl<boolean>(false);
	public listingTileEnum = ListingTileEnum;
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "authorized_user",
			icon: "staff",
			path: ""
		},
		{
			tabName: "authorized_patient",
			icon: "patient",
			path: ""
		}
	];
	public masterTypes: IPageableData<IMasterData>;
	public activeTab: string = "authorized_user";

	constructor(
		private route: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private fb: FormBuilder,
		private formService: FormService,
		private pharmacyItemWrapperService: CorpPharmacyItemWrapperService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private masterDataService: MasterDataService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	get patientPageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit() {
		this.route.params.pipe(this.pickUntil()).subscribe((params: any) => {
			if (params.id && params.id != "add-item") this.pharmacyId = params.id;
		});
		this.setDefaultPageV2(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
		this.checkForPreviousFilters();
		this.initializeForm();
		this.getMasterTypes();
		if (this.pharmacyId) this.getItemPermission();
	}

	initializeForm() {
		this.pharmacyItemPermissionFormGroup = this.fb.group<CorpPharmacyItemPermissionControlForm>(
			new CorpPharmacyItemPermissionControlForm()
		);
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			if (this.pharmacyId) this.getPharmacyItem();
			this.loadAuthorizedUserList();
		}, TABLE_LOAD_DELAY);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_PHARMACY_ITEM as string
		);
	}

	public checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(
			this.listingTileEnum.CORPORATE_MANAGEMENT_PHARMACY_AUTHORIZED_USER
		);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadAuthorizedUserList();
		}
	}

	public setFilterConfig() {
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
							id: "staff_uuid",
							displayValue$: this.translocoService.selectTranslate("staff_id", {}, "corpPharmacyCatalog"),
							value: "staff_id"
						},
						{
							id: "staff_type",
							displayValue$: this.translocoService.selectTranslate("staff_type", {}, "corpPharmacyCatalog"),
							value: "staff_type"
						},
						{
							id: "staff_full_name",
							displayValue$: this.translocoService.selectTranslate("staff_name", {}, "corpPharmacyCatalog"),
							value: "staff_full_name"
						},
						{
							id: "medical_licenses",
							displayValue$: this.translocoService.selectTranslate("medical_licenses", {}, "corpPharmacyCatalog"),
							value: "medical_licenses"
						},
						{
							id: "department_name",
							displayValue$: this.translocoService.selectTranslate("department", {}, "corpPharmacyCatalog"),
							value: "department_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];

		this.patientFilterConfig = [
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
							displayValue$: this.translocoService.selectTranslate("patient_id", {}, "corpPharmacyCatalog"),
							value: "patient_id"
						},
						{
							id: "patient_full_name",
							displayValue$: this.translocoService.selectTranslate("patient_name", {}, "corpPharmacyCatalog"),
							value: "patient_full_name"
						}
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("staff_id", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["staff_uuid"],
				fieldId: "staff_uuid",
				width: "15%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("staff_type", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["staff_type"],
				fieldId: "staff_type",
				width: "15%",
				cellTemplate: this.specialtyTemplate,
				show: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("staff_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["staff_full_name"],
				fieldId: "staff_full_name",
				width: "25%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("medical_licenses", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["medical_licenses"],
				fieldId: "medical_licenses",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("department", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["department_name"],
				fieldId: "department_name",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("specialty", {}, "corporateManagement"),
				valueFieldPath: null,
				fieldId: "specialty",
				width: "8%",
				cellTemplate: this.specialtyTemplate,
				show: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpPharmacyCatalog"),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate,
				fixed: true,
				show: true,
				disabled: true
			}
		];

		this.patientColumns = [
			{
				columnLabel: this.translocoService.selectTranslate("patient_id", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["patient_id"],
				fieldId: "patient_id",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("patient_name", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["patient_full_name"],
				fieldId: "patient_full_name",
				width: "70%",
				show: true,
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("start_date", {}, "corpPharmacyCatalog"),
				valueFieldPath: ["start_date"],
				fieldId: "start_date",
				width: "10%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpPharmacyCatalog"),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.actionTemplate,
				fixed: true,
				show: true,
				disabled: true
			}
		];
	}

	public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadAuthorizedUserList();
	}

	public handlePatientFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadAuthorizedPatientList();
	}

	private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

	public pageFilterReset(filterData: IFilterData) {
		this.resetBtnFilter = { value: true };
		this.showActiveItems.setValue(null);
		const defaultKeys = {
			page_no: this.pageConfig.page_no,
			page_size: this.pageConfig.page_size,
			sort_as: this.pageConfig.sort_as,
			sort_on: this.pageConfig.sort_on
		};
		this.pageConfig = defaultKeys;
	}

	public formatKeywordData(row: CorpPharmacyItemAuthorizedUserViewModel) {
		return formatChipset(row.speciality ?? []);
	}

	pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadAuthorizedUserList();
	}

	patientPageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadAuthorizedPatientList();
	}

	public getItemPermission() {
		this.tabSetup = false;
		this.pharmacyItemWrapperService
			.getPharmacyItemPermission({ item_id: this.pharmacyId, type: "drug_item" })
			.pipe(finalize(() => (this.isLoading = false)))
			.subscribe({
				next: response => {
					const mappedData = CorpPharmacyItemPermissionControlFormModal.mapFromViewModel(response);
					this.pharmacyItemPermissionFormGroup.patchValue(mappedData);
					this.itemPermissionId = response.id;
					this.pageConfig.permission_control_id = this.itemPermissionId;

					this.listingTabList[0].path = `/corporate-management/pharmacy-catalog/pharmacy-item/${this.pharmacyId}/permission-control/${this.itemPermissionId}/users`;
					this.listingTabList[1].path = `/corporate-management/pharmacy-catalog/pharmacy-item/${this.pharmacyId}/permission-control/${this.itemPermissionId}/patients`;
				},
				error: err => {
					this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
				},
				complete: () => {
					this.tabSetup = true;
				}
			});
	}

	public getPharmacyItem() {
		this.pharmacyItemWrapperService
			.getPharmacyItemById(this.pharmacyId)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.pharmacyItemData = response;
					this.updatedAt = response.updated_at ? formatLocalDateTime(response?.updated_at, DATETIME_DISPLAY_FORMAT) : "";
					this.updatedByName = response.updated_by_name;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	private getMasterTypes() {
		this.masterDataService
			.getMasterTypes(MasterDataEnum.ORGANIZATION_STAFF_TYPE)
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					this.masterTypes = response;
				}
			});
	}

	setActiveTab(tab: string, event?: Event): void {
		if (event) {
			event.preventDefault();
			event.stopPropagation();
		}
		this.activeTab = tab;

		if (tab === "authorized_patient") {
			this.loadAuthorizedPatientList();
		}
	}

	public loadAuthorizedUserList() {
		this.pharmacyItemWrapperService
			.getAuthorizedUserList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.userList = response.content ?? [];
					this.totalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public loadAuthorizedPatientList() {
		this.pharmacyItemWrapperService
			.getAuthorizedPatientList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.patientList = response.content ?? [];
					this.patientTotalItems = response.total_elements ?? 0;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public onRemoveUser(type: CorpPharmacyItemAuthorizedUserViewModel) {
		this.pharmacyItemWrapperService.removePharmacyItemUser(type.id).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				const successMessage = this.translocoService.translate("user_removed_successfully", {}, "corpPharmacyCatalog");
				this.utilityService.showSnackBarCloseLabel(successMessage);
				this.loadAuthorizedUserList();
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}

	public onRemovePatient(type: CorpPharmacyItemAuthorizedPatientViewModel) {
		this.pharmacyItemWrapperService.removePharmacyItemPatient(type.id).pipe(this.pickFirstOrUntil()).subscribe({
			next: res => {
				const successMessage = this.translocoService.translate(
					"patient_removed_successfully",
					{},
					"corpPharmacyCatalog"
				);
				this.utilityService.showSnackBarCloseLabel(successMessage);
				this.loadAuthorizedPatientList();
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}

	openAuthorizedUserModal() {
		const dialogRef = this.matDialog.open(PharmacyAuthorizedUserAddComponent, {
			autoFocus: false,
			width: MAX_MODAL_WIDTH,
			data: {
				masterTypes: this.masterTypes,
				permissionId: this.itemPermissionId
			},
			disableClose: true
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					this.loadAuthorizedUserList();
				}
			});
	}

	openAuthorizedPatientModal() {
		const dialogRef = this.matDialog.open(PharmacyAuthorizedPatientAddComponent, {
			autoFocus: false,
			width: MAX_MODAL_WIDTH,
			data: {
				permissionId: this.itemPermissionId
			},
			disableClose: true
		});

		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: data => {
					this.loadAuthorizedPatientList();
				}
			});
	}

	public onSubmitPermission() {
		if (this.pharmacyItemPermissionFormGroup.invalid) {
			return;
		}

		this.pharmacyItemPermissionFormGroup.controls.item_id.setValue(Number(this.pharmacyId));
		this.pharmacyItemPermissionFormGroup.controls.type.setValue("drug_item");
		const payload = CorpPharmacyItemPermissionControlPayload.mapFromFormModel(
			this.pharmacyItemPermissionFormGroup.getRawValue() as CorpPharmacyItemPermissionControlFormModal
		);

		this.pharmacyItemWrapperService.updatePharmacyItemPermission(this.itemPermissionId, payload).subscribe({
			next: res => {
				const successMessage = this.translocoService.translate(
					"permissions_updated_successfully",
					{},
					"corpPharmacyCatalog"
				);
				this.utilityService.showSnackBarCloseLabel(successMessage);
			},
			error: err => {
				this.utilityService.displayErrorSnackbarWithMessage(err.error.data);
			}
		});
	}
}
