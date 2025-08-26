import { AfterViewInit, Component, OnInit, ViewChild } from "@angular/core";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DEFAULT_PAGE_SIZE, PAGE_LOAD_DELAY } from "@shared/constants/utility";
import { getCurrentDepartment, getCurrentNursingStation } from "@shared/functions";
import { IInventoryMasterStockOverviewFilters } from "@shared/models/interfaces/filters/IInventoryMasterStockOverviewFilters";
import { InventoryMasterStockOverviewViewModel } from "@shared/models/view/inventory-master-stock-overview.view";
import { InventoryHeaderStockStateService } from "@shared/services/local-services/state/inventory-header-stock-state.service";
import { InventoryMasterStockOverviewWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-stock-overview-wrapper.service";
import { SelectComponent } from "@ui/controls/select/select.component";

@Component({
	selector: "app-manual-receive",
	templateUrl: "./manual-receive.component.html",
	styleUrl: "./manual-receive.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryManual" }]
})
export class ManualReceiveComponent extends BaseComponent implements OnInit, AfterViewInit {
	@ViewChild("stockList") stockListDropDown: SelectComponent;

	public selectedStockInfo: InventoryMasterStockOverviewViewModel = new InventoryMasterStockOverviewViewModel();
	public itemSelected: boolean = false;
	constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
		private translocoService: TranslocoService,
		private headerStockStateService: InventoryHeaderStockStateService,
		private stockOverviewWrapperServices: InventoryMasterStockOverviewWrapperServices,
		private router: Router
	) {
		super();
	}

	// eslint-disable-next-line @angular-eslint/no-empty-lifecycle-method
	ngOnInit() {}

	public inventoryItemsFilters: IInventoryMasterStockOverviewFilters = {
		page_no: 1,
		page_size: DEFAULT_PAGE_SIZE,
		search_in: "stock_id, stock_name",
		is_active: 1,
		department_uuid: [getCurrentDepartment()],
		station_uuid: [getCurrentNursingStation()]
	};

	public stockOverviewListApi = (filters: IInventoryMasterStockOverviewFilters) => {
		delete filters.selected_id;
		filters.department_uuid = this.inventoryItemsFilters.department_uuid;
		filters.station_uuid = this.inventoryItemsFilters.station_uuid;
		return this.stockOverviewWrapperServices.getStockListAutoCompeleteOptionsByName(filters);
	};

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
			this.stockListDropDown?.loadDataFromServerV2();
		}, PAGE_LOAD_DELAY);
	}

	public onItemsSelectedChanges(data: any) {
		if (data?.data) {
			this.selectedStockInfo = data?.data;
			this.headerStockStateService.setSelectedStockInfo(data?.data);
			this.itemSelected = true;
		}
	}

	public setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("inventory_manual_receieve", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("inventory", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}`
				},
				{
					label: this.translocoService.selectTranslate("inventory_manual_receieve", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.inventory}/${SUB_MENU_ROUTES.inventoryManualReceive}/list`
				}
			]
		});
	}

	public get itemsDisableStatus(): boolean {
		return ["create", "edit", "view"].some(x => this.router.url.includes(x)) && this.itemSelected;
	}
}
