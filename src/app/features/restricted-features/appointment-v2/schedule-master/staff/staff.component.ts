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
  selector: 'app-staff',
  templateUrl: './staff.component.html',
  styleUrls: ['./staff.component.scss']
})
export class StaffComponent extends BaseComponent implements OnInit, AfterViewInit {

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
  }
}
