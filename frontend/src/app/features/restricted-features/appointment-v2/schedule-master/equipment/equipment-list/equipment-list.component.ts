import { AfterViewInit, Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoService } from '@jsverse/transloco';
import { BaseComponent } from '@shared/components/base/base.component';
import { BreadcrumbV2Helper } from '@shared/components/wrapper/breadcrumb-v2/breadcrumb-v2.helper';
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from '@shared/constants/menu-routes';
import { TABLE_LOAD_DELAY } from '@shared/constants/utility';
import { UtilityService } from '@shared/services/global-services/base/utility.service';
import { SharedWrapperService } from '@shared/services/global-services/wrapper/shared-wrapper.service';

@Component({
  selector: 'app-equipment-list',
  templateUrl: './equipment-list.component.html',
  styleUrls: ['./equipment-list.component.scss']
})
export class EquipmentListComponent extends BaseComponent implements OnInit, AfterViewInit {

  constructor(
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private utilityService: UtilityService,
    private translocoService: TranslocoService,
    private breadcrumpV2: BreadcrumbV2Helper,
    private sharedWrapperService: SharedWrapperService,
  ) {
    super();
  }

  ngOnInit(): void {
  }

  ngAfterViewInit(): void {
    setTimeout(() => {
      this.setBreadcrumbV2();
    }, TABLE_LOAD_DELAY);
  }


  private setBreadcrumbV2(): void {
    this.breadcrumpV2.setBreadcrumbV2({
      headerTitle: this.translocoService.selectTranslate("equipment", {}, "breadcrumb"),
      items: [
        {
          label: this.translocoService.selectTranslate("appointment", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}`
        },
        {
          label: this.translocoService.selectTranslate("schedule_master", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}`
        },
        {
          label: this.translocoService.selectTranslate("equipment", {}, "breadcrumb"),
          url: `/${MAIN_MENU_ROUTES.appointment}/${SUB_MENU_ROUTES.scheduleMaster}/staff`
        }
      ]
    });
  }
}

