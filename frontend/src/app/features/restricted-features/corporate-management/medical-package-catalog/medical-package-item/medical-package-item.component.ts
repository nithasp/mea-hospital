import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TRANSLOCO_SCOPE, TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { IInnerSideMenuList } from "@shared/models/interfaces/base/IInnerSideMenuList";
import { CatalogMedicalPackageStateService } from '@shared/services/local-services/state/catalog-medical-package-state.service';
import { CatalogPricingStateService } from '@shared/services/local-services/state/catalog-pricing-state.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-medical-package-item',
  templateUrl: './medical-package-item.component.html',
  styleUrl: './medical-package-item.component.scss',
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "corpMedicalPackageCatalog" }
  ]
})
export class MedicalPackageItemComponent extends BaseComponent implements OnInit {

  public menuTabList: IInnerSideMenuList[] = [
		{
			title: this.translocoService.selectTranslate("medical_package_items", {}, "corpMedicalPackageCatalog"),
			link: "/corporate-management/medical-package-catalog/package-item/create",
			pathMatch: "/corporate-management/medical-package-catalog/package-item",
			isDynamic: false
		}, 
		{
			title: this.translocoService.selectTranslate("pricing", {}, "corpMedicalPackageCatalog"),
			link: "/corporate-management/medical-package-catalog/package-item/pricing",
			pathMatch: "/corporate-management/medical-package-catalog/package-item/pricing",
			isDynamic: false,
      isDisabled:false
		}		
	];

	public toggleListUrl = ["/corporate-management/medical-package-catalog/package-item"];
  constructor(
		private translocoService: TranslocoService,
    private _catalogMedicalPackageStateService: CatalogMedicalPackageStateService,
		public router: Router,
		public route: ActivatedRoute,
	) {
    super()
  }

  ngOnInit(): void {
 this._catalogMedicalPackageStateService._isCustomPrice$.subscribe(isCustom => {
   this.menuTabList[1].isDisabled=isCustom
    });
    
    this.route.firstChild?.params.pipe(this.pickUntil()).subscribe(params => {
        const packageItemId = params['id'] ? +params['id'] : null;
        if (packageItemId) {
          this.menuTabList[1].link = `/corporate-management/medical-package-catalog/package-item/pricing/${packageItemId}`;
          this.menuTabList[0].link = `/corporate-management/medical-package-catalog/package-item/edit/${packageItemId}`;
        } else {
          this.menuTabList[1].link = `/corporate-management/medical-package-catalog/package-item/pricing`;
          this.menuTabList[0].link = `/corporate-management/medical-package-catalog/package-item/create`;
        }
    })
  }

}
