import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";

@Component({
	selector: "app-nutrition-item",
	templateUrl: "./nutrition-item.component.html",
	styleUrls: ["./nutrition-item.component.scss"]
})
export class NutritionItemComponent extends BaseComponent implements OnInit {
	ngOnInit(): void {
    this.route.firstChild?.params.pipe(this.pickUntil()).subscribe(params => {
      const nutritionItemId = params['id'] ? +params['id'] : null;
      if (nutritionItemId) {
        this.menuTabList[1].link = `/corporate-management/nutrition-meal-catalog/nutrition-item/pricing/${nutritionItemId}`;
        this.menuTabList[0].link = `/corporate-management/nutrition-meal-catalog/nutrition-item/edit/${nutritionItemId}`;
      } else {
        this.menuTabList[1].link = `/corporate-management/nutrition-meal-catalog/nutrition-item/pricing`;
        this.menuTabList[0].link = `/corporate-management/nutrition-meal-catalog/nutrition-item/create`;
      }
    })
  }


  public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("nutrition_item", {}, "corpCatalogMaster"),
			link: "/corporate-management/nutrition-meal-catalog/nutrition-item/create",
			pathMatch: "/corporate-management/nutrition-meal-catalog/nutrition-item/create",
			isDynamic: false
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpCatalogMaster"),
			link: "/corporate-management/nutrition-meal-catalog/nutrition-item/pricing",
      pathMatch: "/corporate-management/nutrition-meal-catalog/nutrition-item/pricing",
			isDynamic: false
		},
		{
			title: this.translocoService.selectTranslate("permission_control", {}, "corpCatalogMaster"),
			link: "",
			isDynamic: false
		},
		// {
		// 	title: this.translocoService.selectTranslate("permission_control", {}, "corporateManagement"),
		// 	link: "corporate-management/lab-catalog/permission_control",
		// 	isDynamic: false
		// }
	];
	public toggleListUrl = ["/corporate-management/nutrition-meal-catalog/nutrition-item"];

  constructor(
    private translocoService: TranslocoService, 
    public router: Router,
    public route: ActivatedRoute,
  ) {
    super()
  }
}
