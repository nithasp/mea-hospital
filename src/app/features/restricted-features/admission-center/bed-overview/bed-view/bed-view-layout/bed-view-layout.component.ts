import { AfterViewInit, Component } from '@angular/core';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";

@Component({
  selector: 'app-bed-view-layout',
  templateUrl: './bed-view-layout.component.html',
  styleUrls: ['./bed-view-layout.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "admissionCenter" }]
})
export class BedViewLayoutComponent extends BaseComponent implements AfterViewInit{

  constructor(
		private breadcrumbV2: BreadcrumbV2Helper,
    private translocoService: TranslocoService
  ) {
    super();
  }

  ngAfterViewInit() {
		setTimeout(() => {
			this.setBreadcrumbV2();
		}, 750);
	}

  private setBreadcrumbV2(): void {
		this.breadcrumbV2.setBreadcrumbV2({
			headerTitle: this.translocoService.selectTranslate("bed_overview", {}, "breadcrumb"),
			items: [
				{
					label: this.translocoService.selectTranslate("admission_center", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}`
				},
				{
					label: this.translocoService.selectTranslate("bed_overview", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterBedOverview}`
				},
        {
					label: this.translocoService.selectTranslate("bed_list", {}, "breadcrumb"),
					url: `/${MAIN_MENU_ROUTES.admissionCenter}/${SUB_MENU_ROUTES.admissionCenterBedOverview}/bed-list`
				},
				{
					label: this.translocoService.selectTranslate("bed_data", {}, "breadcrumb"),
					url: "/corporate-management/catalog"
				}
			]
		});
	}
}
