import { Component, OnInit } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";

@Component({
	selector: "app-service-item",
	templateUrl: "./service-item.component.html",
	styleUrls: ["./service-item.component.scss"],
	providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corporateManagement" }]
})
export class ServiceItemComponent extends BaseComponent implements OnInit {

  constructor(  public router: Router, 
    private route: ActivatedRoute,
    private translocoService: TranslocoService,){
    super()
  }

  ngOnInit(): void {
    this.route.firstChild?.params.pipe(this.pickUntil()).subscribe(params => {
      const servicesId = params['id'] ? +params['id'] : null;
      if(servicesId){
        this.menuTabList[0].link = `/corporate-management/service-catalog/service-item/edit/${servicesId}`
        this.menuTabList[1].link = `/corporate-management/service-catalog/service-item/pricing/${servicesId}`
      }else {
        this.menuTabList[0].link = `/corporate-management/service-catalog/service-item/create`
        this.menuTabList[1].link = `/corporate-management/service-catalog/service-item/pricing`
      }
    })
  }

  public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("service_item", {}, "corpServiceCatalog"),
			link: "/corporate-management/service-catalog/service-item/create",
			pathMatch: "/corporate-management/service-catalog/service-item/",
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpServiceCatalog"),
			link: "corporate-management/service-catalog/service-item/pricing",
			pathMatch: "/corporate-management/service-catalog/service-item/pricing",
		},
	];

  public toggleListUrl = [
    "/corporate-management/service-catalog/service-item"
	];
}
