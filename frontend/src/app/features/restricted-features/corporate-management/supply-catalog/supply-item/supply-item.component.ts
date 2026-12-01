import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";

@Component({
	selector: "app-supply-item",
	templateUrl: "./supply-item.component.html",
	styleUrls: ["./supply-item.component.scss"]
})
export class SupplyItemComponent extends BaseComponent implements OnInit {
  ngOnInit(): void {
    this.route.firstChild?.params.pipe(this.pickUntil()).subscribe(params => {
        const supplyId = params['id'] ? +params['id'] : null;
        if (supplyId) {
          this.menuTabList[1].link = `/corporate-management/supply-catalog/supply-item/pricing/${supplyId}`;
          this.menuTabList[0].link = `/corporate-management/supply-catalog/supply-item/edit/${supplyId}`;
        } else {
          this.menuTabList[1].link = `/corporate-management/supply-catalog/supply-item/pricing`;
          this.menuTabList[0].link = `/corporate-management/supply-catalog/supply-item/create`;
        }
    })
  }
  

  public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("supply_create", {}, "corpSupplyCatalog"),
			link: "/corporate-management/supply-catalog/supply-item/create",
			pathMatch: "/corporate-management/supply-catalog/supply-item",
			isDynamic: false
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpSupplyCatalog"),
			link: "/corporate-management/supply-catalog/supply-item/pricing",
			pathMatch: "/corporate-management/supply-catalog/supply-item/pricing",
			isDynamic: false
		}
		// {
		// 	title: this.translocoService.selectTranslate("permission_control", {}, "corpSupplyCatalog"),
		// 	link: "corporate-management/supply-catalog/supply-item/permission_control",
		// 	pathMatch: "corporate-management/supply-catalog/supply-item/permission_control",
		// 	isDynamic: false
		// }
	];

	public toggleListUrl = ["/corporate-management/supply-catalog/supply-item"];

  constructor(
		private translocoService: TranslocoService,
		public router: Router,
		public route: ActivatedRoute,
	) {
    super()
  }
}
