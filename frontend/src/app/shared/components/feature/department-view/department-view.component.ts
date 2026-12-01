import { BehaviorSubject, EMPTY, Observable, of, tap } from "rxjs";
import { finalize, mergeAll, switchMap } from "rxjs/operators";

import { AfterViewInit, ChangeDetectorRef, Component, OnInit, TemplateRef, ViewChild } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { PageEvent } from "@angular/material/paginator";
import { Sort } from "@angular/material/sort";
import { ActivatedRoute } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { DepartmentFormModalComponent } from "@shared/components/feature/department-view/department-form-modal/department-form-modal.component";
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, MODAL_WIDTH, TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { ConcurrencyScopeEnum } from "@shared/enums/concurrency-scope.enum";
import { DepartmentEntityEnum } from "@shared/enums/department-entity.enum";
import { ErrorHandlerEnum } from "@shared/enums/error-handler.enum";
import { FilterEnum } from "@shared/enums/filter.enum";
import { ListingTileEnum } from "@shared/enums/listing-tile.enum";
import { MasterDataEnum } from "@shared/enums/master-data.enum";
import { MsoTypeEnum } from "@shared/enums/mso-type.enum";
import { hasFilterDataInSessionStorage } from "@shared/functions/filter.functions";
import { getDefaultErrorHandlerConfig, setNullIfEmpty } from "@shared/functions/utility.functions";
import { ICommonFilters } from "@shared/models/interfaces/base/IFilters";
import {
	IFilterAutoCompleteConfig,
	IFilterConfig,
	IFilterData,
	IFilterGroupCheckSelectConfig,
	IFilterGroupSelectSearchConfig
} from "@shared/models/interfaces/computed/IFilter";
import { DepartmentStatusPayload } from "@shared/models/payload/department.payload";
import { ClinicViewModel } from "@shared/models/view/clinic.view";
import { DepartmentViewModel } from "@shared/models/view/department.view";
import { HospitalViewModel } from "@shared/models/view/hospital.view";
import { AutocompleteService } from "@shared/services/global-services/base/autocomplete.service";
import { ConcurrencyService } from "@shared/services/global-services/base/concurrency.service";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { AuthenticationService } from "@shared/services/global-services/http/authentication.service";
import { BuildingWrapperService } from "@shared/services/local-services/wrapper/building-wrapper.service";
import { ClinicWrapperService } from "@shared/services/local-services/wrapper/clinic-wrapper.service";
import { DepartmentWrapperService } from "@shared/services/local-services/wrapper/department-wrapper.service";
import { HospitalWrapperService } from "@shared/services/local-services/wrapper/hospital-wrapper.service";
import { IChipStatus } from "@ui/chips/chips.interfaces";
import { ITableColumn } from "@ui/tables/generic-table/model/generic-table.model";

@Component({
	selector: "app-department-view",
	templateUrl: "./department-view.component.html",
	styleUrls: ["./department-view.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "shared" }]
})
export class DepartmentViewComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("serviceAreaTemplate") serviceAreaTemplate!: TemplateRef<any>;
	@ViewChild("specialityTemplate") specialityTemplate!: TemplateRef<any>;
	@ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("departmentActionTemplate")
	departmentActionTemplate!: TemplateRef<any>;

	departmentEntity: DepartmentEntityEnum;
	departmentEntityEnum = DepartmentEntityEnum;

	listingTileEnum = ListingTileEnum;
	sessionFilterData: IFilterData;

	id: string | null = null;
	entityName: string;

	isLoading = true;
	departmentList: DepartmentViewModel[] = [];

	hasWriteAccess = false;
	errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORP_SETUP_DEPARTMENT_LIST);
	filterConfig: Array<IFilterConfig> = [];

	totalItems$: Observable<number>;
	totalItems: number;
	columns: ITableColumn<DepartmentViewModel>[] = [];

	masterDataEnum = MasterDataEnum;

	departmentStatus: IChipStatus[] = [
		{
			id: true,
			value$: this.translocoService.selectTranslate("Active", {}, "shared"),
			status: "active"
		},
		{
			id: false,
			value$: this.translocoService.selectTranslate("Inactive", {}, "shared"),
			status: "inactive"
		}
	];
	pageConfig: ICommonFilters = {
		q: { filters: {}, searches: {}, pageSize: DEFAULT_PAGE_SIZE },
		page: 1
	};
	isFilterEmpty: boolean = true;
	departmentCount$ = new BehaviorSubject<number>(0);

	constructor(
		private route: ActivatedRoute,
		private authenticationService: AuthenticationService,
		private departmentWrapperService: DepartmentWrapperService,
		private translocoService: TranslocoService,
		private autocompleteService: AutocompleteService,
		private hospitalWrapperService: HospitalWrapperService,
		private clinicWrapperService: ClinicWrapperService,
		private concurrencyService: ConcurrencyService,
		private utilityService: UtilityService,
		private matDialog: MatDialog,
		private changeDetectorRef: ChangeDetectorRef,
		private buildingWrapperService: BuildingWrapperService
	) {
		super();
	}

	get pageNumber(): number {
		return (this.pageConfig.page as number) || 1;
	}

	hospitalsDropdown = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.hospitalWrapperService.getAllHospitalsForAutoComplete(pageConfig);
	};

	clinicDropdown = (pageConfig: ICommonFilters, search: string) => {
    pageConfig.q.filters = {
      status: true
    }
		return this.clinicWrapperService.getAllClinicsForAutoComplete(pageConfig);
	};

	getParentMsoType = (pageConfig: ICommonFilters, search: string) => {
		return this.autocompleteService.getMasterType(MasterDataEnum.MSO_TYPES, pageConfig);
	};

	ngOnInit() {
		this.checkPermissions();
		this.handleRouteData();
		this.handleConcurrency();
		this.setFilterConfig();
		// if (this.departmentEntity === DepartmentEntityEnum.ALL) {
		// 	this.checkForPreviousFilters();
		// } else {
		// 	if (this.pageConfig?.q?.filters) {
		// 		this.pageConfig.q.filters.parentMsoIdUlid = this.id as string;
		// 	}
		// 	this.loadDepartmentDetails();
		// 	this.loadEntityDetails();
		// }
		if (this.pageConfig?.q?.filters) {
			this.pageConfig.q.filters.parentMsoIdUlid = this.id as string;
		}
		this.loadDepartmentDetails();
		this.loadEntityDetails();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
		}, TABLE_LOAD_DELAY);
	}

	checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(SUB_MENU_KEYS[MAIN_MENUS_KEYS.corpSetup].HOSPITAL);
	}

	handleConcurrency() {
		this.concurrencyService.handler(
			[
				{
					scope: ConcurrencyScopeEnum.UPDATE_DEPARTMENT_INFO,
					refreshDataHandler: this.loadDepartmentDetails.bind(this)
				},
				{
					scope: ConcurrencyScopeEnum.UPDATE_DEPARTMENT_STATUS,
					refreshDataHandler: this.loadDepartmentDetails.bind(this)
				}
			],
			this.unsubscribe$
		);
	}

	setFilterConfig() {
		const filterConfig: IFilterConfig[] = [
			{
				name: FilterEnum.GROUP_SELECT_SEARCH1,
				type: "group_select_search",
				config: {
					inputType: "text",
					items: [
						{
							id: "departmentId",
							displayValue$: this.translocoService.selectTranslate("Department ID", {}, "shared"),
							value: "Department ID"
						},
						{
							id: "departmentName",
							displayValue$: this.translocoService.selectTranslate("Department Name", {}, "shared"),
							value: "Department Name"
						}
					]
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			},
			{
				name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT1,
				type: "autocomplete",
				config: {
					type: MasterDataEnum.DEPARTMENT_TYPES,
					multiple: true,
					placeholder$: this.translocoService.selectTranslate("Department Type", {}, "shared"),
					isPaginatedData: false
				} as IFilterAutoCompleteConfig
			},
			{
				name: FilterEnum.AUTOCOMPLETE_MASTER_INPUT2,
				type: "autocomplete",
				config: {
					type: MasterDataEnum.DEPARTMENT_SERVICE_AREA,
					multiple: true,
					placeholder$: this.translocoService.selectTranslate("Service Area", {}, "shared"),
					isPaginatedData: false
				} as IFilterAutoCompleteConfig
			}
		];
		this.filterConfig = filterConfig;
	}

	loadEntityDetails() {
		let obs$: Observable<HospitalViewModel | ClinicViewModel> = EMPTY;
		if (this.departmentEntity === DepartmentEntityEnum.HOSPITAL) {
			obs$ = this.hospitalWrapperService.getHospital(this.id as string, false);
		} else if (this.departmentEntity === DepartmentEntityEnum.CLINIC) {
			obs$ = this.clinicWrapperService.getClinic(this.id as string, false);
		}
		obs$.pipe(this.pickFirstOrUntil()).subscribe({
			next: entityDetails => (this.entityName = entityDetails?.title)
		});
	}

	checkForPreviousFilters() {
		const filterData = hasFilterDataInSessionStorage(this.listingTileEnum.CORP_SETUP_DEPARTMENT);
		if (filterData && filterData.data) {
			this.sessionFilterData = filterData.data;
			this.isFilterEmpty = filterData.isFilterEmpty;
		} else {
			this.loadDepartmentDetails();
		}
	}

	handleRouteData() {
		this.departmentEntity = this.route.snapshot.data["departmentEntity"];
		this.id =
			(this.departmentEntity === DepartmentEntityEnum.HOSPITAL
				? this.route.parent?.snapshot.paramMap.get("hospitalId")
				: this.route.parent?.snapshot.paramMap.get("clinicId")) || null;
	}

	handleFilters(filterData: IFilterData) {
		if (filterData.groupCheckSelect1) {
			this.pageConfig.q.filters = {
				parentMsoIdUlid: this.id ? (this.id as string) : (filterData.groupCheckSelect1.selectedDropdown as string),
				parentMsoType: filterData.groupCheckSelect1.selectedCheckbox as number
			};
		}
		const departmentSearchText = setNullIfEmpty(filterData.groupSelectSearch1.searchText as string);
		this.pageConfig = {
			...this.pageConfig,
			q: {
				...this.pageConfig.q,
				filters: {
					...this.pageConfig.q.filters,
					msoDeptTypes: filterData.autocompleteMasterInput1 ? (filterData.autocompleteMasterInput1 as number[]) : null,
					msoServiceAreas: filterData.autocompleteMasterInput2
						? (filterData.autocompleteMasterInput2 as number[])
						: null
				},
				searches: {
					...this.pageConfig.q.searches,
					id: filterData.groupSelectSearch1?.selectedItemId === "departmentId" ? departmentSearchText : null,
					title: filterData.groupSelectSearch1?.selectedItemId === "departmentName" ? departmentSearchText : null
				}
			}
		};
		this.pageConfig.page = 1;
		this.loadDepartmentDetails();
	}

	loadDepartmentDetails() {
		this.totalItems$ = this.departmentWrapperService.getDepartmentCount(this.pageConfig).pipe(
			tap(count => (this.totalItems = count)),
			tap(count => {
				if (count !== this.departmentCount$.value) {
					this.departmentCount$.next(count);
				}
			})
		);
		this.unsubscribeSubscriptionList();
		this.subscriptionList = this.departmentWrapperService
			.getDepartmentsForEntity(this.departmentEntity, this.pageConfig)
			.pipe(
				switchMap(response => {
					this.departmentList = [...response.items];
					let obs$ = [];
					if (
						// this.departmentEntity === DepartmentEntityEnum.ALL ||
						this.departmentEntity === DepartmentEntityEnum.HOSPITAL
					) {
						obs$.push(this.departmentWrapperService.getDeptHospitalName(response.items));
					}
					if (
						// this.departmentEntity === DepartmentEntityEnum.ALL ||
						this.departmentEntity === DepartmentEntityEnum.CLINIC
					) {
						obs$.push(this.departmentWrapperService.getDeptClinicName(response.items));
					}
					if (!obs$.length) {
						return EMPTY;
					}
					return of(...obs$);
				})
			)
			.pipe(mergeAll(), this.pickUntil())
			.pipe(
				tap({
					subscribe: () => (this.isLoading = true),
					finalize: () => (this.isLoading = false)
				})
			)
			.subscribe({
				next: value => {
					this.departmentList = [...value];
					this.changeDetectorRef.detectChanges();
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			});
	}

	openDepartmentModal(isEditMode: boolean, department: DepartmentViewModel | null = null) {
		const dialogRef = this.matDialog.open(DepartmentFormModalComponent, {
			width: MODAL_WIDTH,
			autoFocus: false,
			data: {
				isEditMode,
				id: this.id,
				departmentEntity: this.departmentEntity,
				selectedDepartment: department
			}
		});
		dialogRef
			.afterClosed()
			.pipe(this.pickFirstOrUntil())
			.subscribe({
				next: response => {
					if (response) {
						this.loadDepartmentDetails();
					}
				}
			});
	}

	public checkInactiveCondition(department: DepartmentViewModel, index: number, isActive: string | number | boolean) {
		if(isActive as boolean) {
			this.updateDepartmentStatus(department, index, isActive);
			return;
		}

		department.isUpdatingStatus = true;

		this.departmentWrapperService
			.checkDepartmentAssociation(department.idUlid)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.departmentList[index].isUpdatingStatus = false;
					this.changeDetectorRef.detectChanges();
				})
			)
			.subscribe({
				next: res => {
					if(!res.canInactivate) {
						const message = this.translocoService.translate(
							"cant_inactivate_dept_schedule_available",
							{},
							"shared"
						);
						this.utilityService.showSnackBarCloseLabel(message, "error");
						this.departmentList[index].isUpdatingStatus = false;
						this.changeDetectorRef.detectChanges();
					} else {
						this.updateDepartmentStatus(department, index, isActive);
					}
				},
				error: err => this.utilityService.displayErrorSnackbar(err)
			})
	}

	private updateDepartmentStatus(department: DepartmentViewModel, index: number, isActive: string | number | boolean) {
		department.isUpdatingStatus = true;
		const payload = DepartmentStatusPayload.mapFromViewModel(department, isActive as boolean);
		this.departmentWrapperService
			.updateDepartmentStatus(department.idUlid, payload)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.departmentList[index] = {
						...this.departmentList[index],
						isUpdatingStatus: false
					};
					this.changeDetectorRef.detectChanges();
				})
			)
			.subscribe({
				next: response => {
					const departmentList = [...this.departmentList];
					departmentList[index] = {
						...departmentList[index],
						isActiveDept: response.isActiveDept,
						recordVersion: response.recordVersion
					};
					this.departmentList = [...departmentList];
					this.utilityService.showSnackBarCloseLabel(
						this.translocoService.translate("Status updated successfully", {}, "shared")
					);
				},
				error: err => {
					department.isUpdatingStatus = false;
					this.utilityService.displayErrorSnackbar(err);
				}
			});
	}

	pageChanged(data: PageEvent) {
		this.setFilterPage(this.pageConfig, data);
		this.loadDepartmentDetails();
	}

	sortChanged(data: Sort) {
		this.setSortFields(this.pageConfig, data);
		this.loadDepartmentDetails();
	}

	private setTableConfig() {
		this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("Department ID", {}, "shared"),
				valueFieldPath: ["departmentId"],
				fieldId: "id",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Department Name", {}, "shared"),
				valueFieldPath: ["departmentName"],
				fieldId: "title",
				width: "20%",
				sortable: true
			},
      {
				columnLabel: this.translocoService.selectTranslate("Institution Type", {}, "shared"),
				valueFieldPath: ["parentMsoTypeValue"],
				fieldId: "institutionType",
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Department Type", {}, "shared"),
				valueFieldPath: ["departmentTypeValue"],
				fieldId: "msoDeptType",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("Service Area", {}, "shared"),
				valueFieldPath: null,
				fieldId: "serviceArea",
				cellTemplate: this.serviceAreaTemplate,
				width: "15%"
			},
			{
				columnLabel: this.translocoService.selectTranslate("Speciality / Subspeciality", {}, "shared"),
				valueFieldPath: null,
				fieldId: "speciality",
				cellTemplate: this.specialityTemplate,
				width: "255px"
			},
      {
          columnLabel: this.translocoService.selectTranslate("cost_center", {}, "shared"),
          valueFieldPath: ["costCenter"],
          fieldId: "cost_center",
          width: "255px"
      },
			{
				columnLabel: this.translocoService.selectTranslate("Status", {}, "shared"),
				valueFieldPath: null,
				fieldId: "status",
				width: "140px",
				cellTemplate: this.statusTemplate
			},
			{
				columnLabel: of(" "),
				valueFieldPath: null,
				fieldId: "action",
				cellTemplate: this.departmentActionTemplate,
				pinned: "right",
				width: "50px",
				class: "align-right"
			}
		];
	}
}
