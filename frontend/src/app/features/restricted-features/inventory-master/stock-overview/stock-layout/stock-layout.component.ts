import { AfterViewInit, Component } from "@angular/core";
import { Router, NavigationEnd } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { BreadcrumbV2Helper } from "@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { filter } from "rxjs";

@Component({
	selector: "app-stock-layout",
	templateUrl: "./stock-layout.component.html",
	styleUrl: "./stock-layout.component.scss",
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "inventoryMasterStockOverview" }]
})
export class StockLayoutComponent extends BaseComponent implements AfterViewInit {
	public stockViewAction: string;
	public stockViewID: string;

	constructor(
		private translocoService: TranslocoService,
		public router: Router,
		private breadcrumbV2: BreadcrumbV2Helper
	) {
		super();
		this.router.events
			.pipe(
				filter((event: any) => {
					return event instanceof NavigationEnd;
				}),
				this.pickUntil()
			)
			.subscribe(res => {
				this.getCurrentChildFromUrl(res.url);
			});
	}

	ngAfterViewInit() {
		setTimeout(() => {
			this.getCurrentChildFromUrl(this.router.url);
		}, 750);
	}

	public getCurrentChildFromUrl(url: string) {
		this.stockViewAction = url.split("/")[3] ?? "";
		this.stockViewID = url.split("/")[4] ?? "";
		this.setBreadCrumbV2FromURL(this.stockViewAction, this.stockViewID);
	}

	public setBreadCrumbV2FromURL(stockViewAction: string = "", stockViewID: string = "") {
		let headerTitle =
			stockViewAction === "edit" || stockViewAction === "create"
				? this.translocoService.selectTranslate("add_stock", {}, "inventoryMasterStockOverview")
				: this.translocoService.selectTranslate("view_stock", {}, "inventoryMasterStockOverview");
		let breadCrumpUrl = "";

		if (stockViewAction) {
			if (stockViewAction && stockViewID) {
				breadCrumpUrl = `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}/${stockViewAction}/${stockViewID}`;
			} else if (stockViewAction && !stockViewID) {
				breadCrumpUrl = `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}/${stockViewAction}`;
			}
			this.breadcrumbV2.setBreadcrumbV2({
				headerTitle: headerTitle,
				items: [
					{
						label: this.translocoService.selectTranslate("stock_overview", {}, "inventoryMasterStockOverview"),
						url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}`
					},
					{
						label: headerTitle,
						url: breadCrumpUrl
					}
				]
			});
		} else {
			this.breadcrumbV2.setBreadcrumbV2({
				headerTitle: this.translocoService.selectTranslate("stock_overview", {}, "inventoryMasterStockOverview"),
				items: [
					{
						label: this.translocoService.selectTranslate("stock_overview", {}, "inventoryMasterStockOverview"),
						url: `/${MAIN_MENU_ROUTES.inventoryMaster}/${SUB_MENU_ROUTES.inventoryMasterStockOverview}`
					}
				]
			});
		}
	}
}
