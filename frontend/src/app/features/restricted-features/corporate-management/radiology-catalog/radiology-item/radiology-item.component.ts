import { Component } from "@angular/core";
import { ActivatedRoute, Router } from "@angular/router";
import { TranslocoService } from "@jsverse/transloco";
import { BaseComponent } from "@shared/components/base/base.component";
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";

@Component({
	selector: "app-radiology-item",
	templateUrl: "./radiology-item.component.html",
	styleUrls: ["./radiology-item.component.scss"]
})
export class RadiologyItemComponent extends BaseComponent {


	public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("radiology_item", {}, "corpRadiologyCatalog"),
			link: "/corporate-management/radiology-catalog/radiology-item/create",
			pathMatch: "/corporate-management/radiology-catalog/radiology-item",
			isDynamic: true
		},
		{
			title: this.translocoService.selectTranslate("radiology_group", {}, "corpRadiologyCatalog"),
			link: "/corporate-management/radiology-catalog/radiology-group/create",
			pathMatch: "/corporate-management/radiology-catalog/radiology-group",
			isDynamic: true
		},
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpRadiologyCatalog"),
			link: "/corporate-management/radiology-catalog/radiology-item/pricing",
      pathMatch: "/corporate-management/radiology-catalog/radiology-item",
			isDynamic: false
		},
		// {
		// 	title: this.translocoService.selectTranslate("permission_control", {}, "corpRadiologyCatalog"),
		// 	link: "/corporate-management/radiology-catalog/permission_control",
		// 	isDynamic: false
		// }
	];
	public toggleListUrl = [
		"/corporate-management/radiology-catalog/radiology-item"
	];

	constructor(private translocoService: TranslocoService, 
              public router: Router, 
              private route: ActivatedRoute,
            ) {
              super()
          
  };

  ngOnInit(): void {
    this.route.firstChild?.params.pipe(this.pickUntil()).subscribe(params => {
			const radiologyId = params['id'] ? +params['id'] : null;
      if(radiologyId){
        this.menuTabList[0].link = `/corporate-management/radiology-catalog/radiology-item/edit/${radiologyId}`;
        this.menuTabList[2].link = `/corporate-management/radiology-catalog/radiology-item/pricing/${radiologyId}`;
      } else {
        this.menuTabList[0].link = '/corporate-management/radiology-catalog/radiology-item/create';
        this.menuTabList[2].link = '/corporate-management/radiology-catalog/radiology-item/pricing';
      }
		});
 
  }
}


