import { Component } from "@angular/core";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";
import { filter } from "rxjs";

@Component({
	selector: "app-supplier-layout",
	templateUrl: "./supplier-layout.component.html",
	styleUrls: ["./supplier-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterSupplier" }]
})
export class SupplierLayoutComponent extends BaseComponent {
	public supplierType: string;
	public supplierID: string;
	public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
		{
			tabName: "vendor",
			icon: "surgery",
			path: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor`
		},
		{
			tabName: "supplier",
			icon: "service-catalog",
			path: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier`
		}
	];

	public toggleListUrl = [
		`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/principal`,
		`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/manufacturer`,
		`/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/principal-manufacturer`
	];

	public menuTabList: IInnerSideMenuList[] = [];
	constructor(
		private translocoService: TranslocoService,
		public router: Router,
		public activatedRoute: ActivatedRoute,
		private breadcrumbV2: BreadcrumbV2Helper
	) {
		super();
		this.setSideMenu(this.router.url);

		this.router.events
			.pipe(
				filter((event: any) => {
					return event instanceof NavigationEnd;
				}),
				this.pickUntil()
			)
			.subscribe(res => {
				this.setSideMenu(res.url);
			});
	}

	private setSideMenu(url: string): void {
		this.supplierType = url.split("/")[4];
		this.supplierID = url.split("/")[6];
    
		const supplierInfoUrl =
			(url.includes("contact-person") || url.includes("item-price")) && !this.menuTabList.length
				? `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}/edit/${this.supplierID}`
				: url.includes("contact-person") || url.includes("item-price")
				? this.menuTabList[0].link
				: url;
    
		this.menuTabList = [
			{
				title: this.translocoService.selectTranslate("supplier_info", {}, "inventoryMasterSupplier"),
				link: supplierInfoUrl,
				pathMatch: supplierInfoUrl
			},
			{
				title: this.translocoService.selectTranslate("contact_person", {}, "inventoryMasterSupplier"),
				link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}/contact-person/${this.supplierID}`,
				pathMatch: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}/contact-person/${this.supplierID}`,
				isDisabled: !this.supplierID || this.router.url.includes("duplicate")
			},
			{
				title: this.translocoService.selectTranslate("item_price", {}, "inventoryMasterSupplier"),
				link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}/item-price/${this.supplierID}`,
				pathMatch: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/supplier/${this.supplierType}/item-price/${this.supplierID}`,
				isDisabled: !this.supplierID || this.router.url.includes("duplicate")
			}
		];
	}
}
