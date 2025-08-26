import { filter } from "rxjs";

import { CdkDragDrop, moveItemInArray } from "@angular/cdk/drag-drop";
import { Component } from "@angular/core";
import { ActivatedRoute, NavigationEnd, Router } from "@angular/router";
import { IMainMenu } from "@shared/models/interfaces/base/IMenu";
import { TranslocoService } from "@jsverse/transloco";


@Component({
  selector: 'app-sidemenu',
  templateUrl: './sidemenu.component.html',
  styleUrls: ['./sidemenu.component.scss']
})
export class SidemenuComponent {

  public navigationMenu: IMainMenu[] = [
    {
      label: "admission_note",
      link: "admission-note",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "vitals_signs",
      link: "vital-signs",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "order_sheet",
      link: "order-sheet",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "patient_worklist",
      link: "work-list/order-list",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "progress_note",
      link: "progress-note",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "reports",
      link: "reports",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "or_request",
      link: "or-request",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "appointment",
      link: "appointment",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "certificate_forms",
      link: "certificate-forms",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "patient_management",
      link: "patient-management",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
    {
      label: "discharge_summary",
      link: "discharge-summary",
      key: "",
      hasSubMenu: false,
      subMenus: []
    },
  ];

  public currentURL: string | undefined;
  public opdParam: string | undefined;
  public updatingMenu = false;

  constructor(private router: Router, private activatedRoute: ActivatedRoute, private translocoService: TranslocoService) {
    this.router.events
      .pipe(
        filter((event: any) => event instanceof NavigationEnd)
      )
      .subscribe(event => {
        this.currentURL = event.url.split("/").pop();
      });
    this.activatedRoute.queryParams.subscribe(params => {
      this.opdParam = params['opd'];
      this.updateNavigationMenu();
    });
  }

  private updateNavigationMenu() {
    if (this.opdParam) {
      this.navigationMenu = this.navigationMenu.filter(item => item.label !== "discharge_summary");
    }
  }

  public dropSidebarMenu(event: CdkDragDrop<string[]>) {
    moveItemInArray(this.navigationMenu, event.previousIndex, event.currentIndex);
  }
}
