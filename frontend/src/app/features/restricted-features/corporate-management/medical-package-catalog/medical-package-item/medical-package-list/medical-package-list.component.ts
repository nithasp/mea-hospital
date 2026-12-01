import { AfterViewInit, Component, OnInit, TemplateRef, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { PageEvent } from '@angular/material/paginator';
import { Sort } from '@angular/material/sort';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENUS_KEYS, SUB_MENU_KEYS } from '@shared/constants/menu-routes';
import { DEFAULT_PAGE_SIZE, TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { ErrorHandlerEnum } from '@shared/enums/error-handler.enum';
import { FilterEnum } from '@shared/enums/filter.enum';
import { ListingTileEnum } from '@shared/enums/listing-tile.enum';
import { getDefaultErrorHandlerConfig, removeEmptyOrNullFromObject } from '@shared/functions';
import { IBtnCheckboxFilterConfig, IFilterConfig, IFilterData, IFilterGroupSelectSearchConfig } from '@shared/models/interfaces/computed/IFilter';
import { ICorpServiceItemFilter } from '@shared/models/interfaces/filters/ICorpServiceItemFilters';
import { CorpMedicalPackageItemViewModel } from '@shared/models/view/corp-medical-package-item.view';
import { AutocompleteService } from '@shared/services/global-services/base/autocomplete.service';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { AuthenticationService } from '@shared/services/global-services/http/authentication.service';
import { CatalogMedicalPackageStateService } from '@shared/services/local-services/state/catalog-medical-package-state.service';
import { CatalogPricingStateService } from '@shared/services/local-services/state/catalog-pricing-state.service';
import { CorpCatalogMasterWrapperService } from '@shared/services/local-services/wrapper/corp-catalog-master-wrapper.service';
import { CorpMedicalPackageItemWrapperService } from '@shared/services/local-services/wrapper/corp-medical-package-catalog-wrapper.service';
import { StatusEnum } from '@ui/shared-resources/enum/status.enum';
import { ITableColumn } from '@ui/tables/generic-table/model/generic-table.model';
import { finalize } from 'rxjs';

@Component({
  selector: 'app-medical-package-list',
  templateUrl: './medical-package-list.component.html',
  styleUrl: './medical-package-list.component.scss'
})
export class MedicalPackageListComponent extends BaseComponent implements OnInit, AfterViewInit {
  @ViewChild("statusTemplate") statusTemplate!: TemplateRef<any>;
	@ViewChild("viewActionTemplate") viewActionTemplate!: TemplateRef<any>;
	@ViewChild("keywordTemplate") keywordTemplate!: TemplateRef<any>;

  public errorHandlerConfig = getDefaultErrorHandlerConfig(ErrorHandlerEnum.CORPORATEMANAGEMENT_SERVICE_CATALOG);
	public statusEnum = StatusEnum;
	public listingTileEnum = ListingTileEnum;

	public totalItems: number = 0;
	public medicalPackageItemList: CorpMedicalPackageItemViewModel[] = [];
	public columns: ITableColumn<CorpMedicalPackageItemViewModel>[] = [];
	public specimenFilterConfig: IBtnCheckboxFilterConfig;
	public sessionFilterData: IFilterData;
	public isLoading = true;
	public isFilterEmpty: boolean = true;
	public hasWriteAccess = false;
	public filterConfig: Array<IFilterConfig> = [];
	public pageConfig: ICorpServiceItemFilter = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE
	};
  constructor(
		private activateRoute: ActivatedRoute,
		private router: Router,
		private translocoService: TranslocoService,
		private authenticationService: AuthenticationService,
		private matDialog: MatDialog,
		private autocompleteService: AutocompleteService,
		private utilityService: UtilityService,
		private breadcrumpV2: BreadcrumbV2Helper,
		private catalogPricingStateService: CatalogPricingStateService,
    private catalogMedicalPackageStateService:CatalogMedicalPackageStateService,
    private corpMedicalPacakgeWrapperService:CorpMedicalPackageItemWrapperService
	) {
		super();
	}

  get pageNumber(): number {
		return (this.pageConfig.page_no as number) || 1;
	}

	ngOnInit() {
		this.setDefaultPageV2(this.pageConfig);
		this.checkPermissions();
		this.setFilterConfig();
    this.catalogPricingStateService.clearState();
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.setTableConfig();
			this.loadPackageItemList();
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

  public loadPackageItemList(){
    this.isLoading = true;
		this.corpMedicalPacakgeWrapperService
			.getAllMedicalPackageItemList(this.pageConfig)
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => (this.isLoading = false))
			)
			.subscribe({
				next: response => {
					this.totalItems = response.total_elements ?? 0;
					this.medicalPackageItemList = response.content ?? [];
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
  }

  public checkPermissions() {
		this.hasWriteAccess = this.authenticationService.hasWriteAccess(
			SUB_MENU_KEYS[MAIN_MENUS_KEYS.corporateManagement].CORP_MEDICAL_PACKAGE_CATALOG as string
		);
	}

  public setFilterConfig(){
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
							id: "item_id",
							displayValue$: this.translocoService.selectTranslate("item_id", {}, "corpMedicalPackageCatalog"),
							value: "item_id"
						},
						{
							id: "package_name",
							displayValue$: this.translocoService.selectTranslate("package_name", {}, "corpMedicalPackageCatalog"),
							value: "package_name"
						}					
					],
					changeType: "change"
				} as IFilterGroupSelectSearchConfig,
				isGroupControl: true
			}
		];
  }

  public setTableConfig(){
    this.columns = [
			{
				columnLabel: this.translocoService.selectTranslate("item_id", {}, "corpMedicalPackageCatalog"),
				valueFieldPath: ["item_id"],
				fieldId: "item_id",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("package_name", {}, "corpMedicalPackageCatalog"),
				valueFieldPath: ["package_name"],
				fieldId: "package_name",
				width: "45%",
				sortable: true
			},
      {
				columnLabel: this.translocoService.selectTranslate("no_of_items", {}, "corpMedicalPackageCatalog"),
				valueFieldPath: ["no_of_item"],
				fieldId: "no_of_item",
				width: "10%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("status", {}, "corpMedicalPackageCatalog"),
				valueFieldPath: ["is_active"],
				fieldId: "is_active",
				cellTemplate: this.statusTemplate,
				width: "15%",
				class: "align-middle"
			},
			{
				columnLabel: this.translocoService.selectTranslate("active_date", {}, "corpMedicalPackageCatalog"),
				valueFieldPath: ["active_date"],
				fieldId: "active_date",
				width: "20%",
				sortable: true
			},
			{
				columnLabel: this.translocoService.selectTranslate("action", {}, "corpSupplyCatalog"),
				valueFieldPath: null,
				fieldId: "action",
				width: "100px",
				cellTemplate: this.viewActionTemplate,
				class: "align-middle",
				pinned: "right"
			}
		];
  }

  public pageChanged(data: PageEvent) {
		this.setFilterPageV2(this.pageConfig, data);
		this.loadPackageItemList();
	}

	public sortChanged(data: Sort) {
		this.setSortFieldsV2(this.pageConfig, data);
		this.loadPackageItemList();
	}

  public handleFilters(filterData: IFilterData) {
		this.handlePageOnFiltersChangeV2(this.pageConfig);
		this.formatFilterParams(filterData);
		this.loadPackageItemList();
	}

  private formatFilterParams(filterData: IFilterData) {
		this.pageConfig.search_in = filterData.groupSelectSearch1?.searchText
			? filterData.groupSelectSearch1?.selectedItemIds?.toString()
			: "";
		this.pageConfig.search_text = filterData.groupSelectSearch1?.searchText?.toString();
		return removeEmptyOrNullFromObject(this.pageConfig);
	}

  public openPackageItemCreate(isEditMode: boolean, id: number | null = null) {
		if (isEditMode && id) {     
      this.catalogMedicalPackageStateService.setCurrentMedicalPacakgeId(id)
			this.router.navigate([`/corporate-management/medical-package-catalog/package-item/edit/${id}`]);
		} else {
			this.router.navigate(["/corporate-management/medical-package-catalog/package-item/create"]);
		}
	}

  private setBreadcrumbV2(): void {
		this.breadcrumpV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("medical_package_items", {}, "corpMedicalPackageCatalog"),
			items: [
				{
					label: this.translocoService.selectTranslate("corporate_management", {}, "corpMedicalPackageCatalog"),
					url: "/corporate-management/medical-package-catalog"
				},
				{
					label: this.translocoService.selectTranslate("mediacal-package-catalog", {}, "corpMedicalPackageCatalog"),
					url: "/corporate-management/medical-package-catalog"
				},
				{
					label: this.translocoService.selectTranslate("medical_package_items", {}, "corpMedicalPackageCatalog"),
					url: "/corporate-management/medical-package-catalog/package-item"
				}
			]
		});
	}

}
