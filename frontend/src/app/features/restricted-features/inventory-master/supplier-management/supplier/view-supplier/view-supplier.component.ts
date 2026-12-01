import { AfterViewInit, Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { TABLE_LOAD_DELAY } from "@shared/constants/utility";
import { InventoryMasterSupplierViewModel } from "@shared/models/view/inventory-master-supplier.view";
import { UtilityService } from "@shared/services/global-services/base/utility.service";
import { SharedWrapperService } from "@shared/services/global-services/wrapper/shared-wrapper.service";
import { InventoryMasterSupplierManagementWrapperServices } from "@shared/services/local-services/wrapper/inventory-master-supplier-management-wrapper.service";
import { StatusEnum } from "@ui/shared-resources/enum/status.enum";
import { finalize } from "rxjs";

@Component({
	selector: "app-view-supplier",
	templateUrl: "./view-supplier.component.html",
	styleUrls: ["./view-supplier.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterSupplier" }]
})
export class ViewSupplierComponent extends BaseComponent implements OnInit, AfterViewInit {
	public supplierType: string;
	public supplierDetails: InventoryMasterSupplierViewModel = new InventoryMasterSupplierViewModel();
	public isLoading: boolean = true;
  public statusEnum = StatusEnum;

	constructor(
		private router: Router,
		public activatedRoute: ActivatedRoute,
		private translocoService: TranslocoService,
		private utilityService: UtilityService,
		private supplierManagementWrapperServices: InventoryMasterSupplierManagementWrapperServices,
		private sharedWrapperService: SharedWrapperService,
		private breadcrumbV2: BreadcrumbV2Helper
	) {
		super();
	}

	ngOnInit(): void {
		this.supplierType = this.activatedRoute.snapshot.params["supplierType"];
		this.getSupplierDetails();
	}

	ngAfterViewInit(): void {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, TABLE_LOAD_DELAY);
	}

	public getSupplierDetails() {
		const supplierID = this.activatedRoute.snapshot.params["supplierID"];
		if (!supplierID) return;

		this.isLoading = true;
		this.supplierManagementWrapperServices
			.getInventoryMasterSupplierByID(Number(supplierID))
			.pipe(
				this.pickFirstOrUntil(),
				finalize(() => {
					this.isLoading = false;
				})
			)
			.subscribe({
				next: response => {
					this.supplierDetails = response;
				},
				error: err => this.utilityService.displayErrorSnackbarWithMessage(err.error.data)
			});
	}

	public routeToBack(): void {
		this.router.navigateByUrl(
			`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}`
		);
	}

	public routeToEdit(): void {
		this.router.navigateByUrl(
			`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}/edit/${this.supplierDetails.id}`
		);
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate(
				this.supplierType.replace("-", "_"),
				{},
				"inventoryMasterSupplier"
			),
			items: [
				{
					label: this.translocoService.selectTranslate("supplier_management", {}, "inventoryMasterSupplier"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier`
				},
				{
					label: this.translocoService.selectTranslate("supplier", {}, "inventoryMasterSupplier"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier`
				},
				{
					label: this.translocoService.selectTranslate(
						this.supplierType.replace("-", "_"),
						{},
						"inventoryMasterSupplier"
					),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}`
				}
			]
		});
	}
}
