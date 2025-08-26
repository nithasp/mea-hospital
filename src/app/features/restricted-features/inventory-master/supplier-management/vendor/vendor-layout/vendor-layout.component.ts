import { AfterViewInit, Component } from "@angular/core";
import { NavigationEnd, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";
import { filter } from "rxjs";

@Component({
	selector: "app-vendor-layout",
	templateUrl: "./vendor-layout.component.html",
	styleUrls: ["./vendor-layout.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterSupplier" }]
})
export class VendorLayoutComponent extends BaseComponent implements AfterViewInit {
	public vendorID: string;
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
    `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor`
	];

  public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("vendor_info", {}, "inventoryMasterSupplier"),
			link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/create`,
			pathMatch: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/create`
		},
		{
			title: this.translocoService.selectTranslate("contact_person", {}, "inventoryMasterSupplier"),
			link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/contact-person`,
			pathMatch: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/contact-person`
		},
		{
			title: this.translocoService.selectTranslate("item_price", {}, "inventoryMasterSupplier"),
			link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/item-price`,
			pathMatch: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/item-price`
		}
	];

	constructor(
		private translocoService: TranslocoService,
		public router: Router,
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

	ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, 750);
	}

  private setSideMenu(url: string): void {
		this.vendorID = url.split("/")[5];
		const vendorInfoUrl =
			(url.includes("contact-person") || url.includes("item-price")) && !this.menuTabList.length
				? `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/edit/${this.vendorID}`
				: url.includes("contact-person") || url.includes("item-price")
				? this.menuTabList[0].link
				: url;

		this.menuTabList = [
			{
				title: this.translocoService.selectTranslate("vendor_info", {}, "inventoryMasterSupplier"),
				link: vendorInfoUrl,
				pathMatch: vendorInfoUrl
			},
			{
				title: this.translocoService.selectTranslate("contact_person", {}, "inventoryMasterSupplier"),
				link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/contact-person/${this.vendorID}`,
				pathMatch: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/contact-person/${this.vendorID}`,
				isDisabled: !this.vendorID || this.router.url.includes("duplicate")
			},
			{
				title: this.translocoService.selectTranslate("item_price", {}, "inventoryMasterSupplier"),
				link: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/item-price/${this.vendorID}`,
				pathMatch: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor/item-price/${this.vendorID}`,
				isDisabled: !this.vendorID || this.router.url.includes("duplicate")
			}
		];
	}

	private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("supplier_management", {}, "inventoryMasterSupplier"),
			items: [
				{
					label: this.translocoService.selectTranslate("supplier_management", {}, "inventoryMasterSupplier"),
					url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterSupplierManagement}/vendor`
				}
			]
		});
	}
}
