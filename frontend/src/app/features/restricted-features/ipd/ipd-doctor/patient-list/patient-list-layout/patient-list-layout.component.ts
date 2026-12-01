import { Component } from "@angular/core";
import { MatDialog } from "@angular/material/dialog";
import { Router } from "@angular/router";
import { TRANSLOCO_SCOPE, TranslocoService } from "@jsverse/transloco";
import { RequestPatientDocDialogComponent } from "@shared/components/feature/request-patient-doc-dialog/request-patient-doc-dialog.component";
import { MAIN_MENU_ROUTES, SUB_MENU_ROUTES } from "@shared/constants/menu-routes";
import { DIALOG_WIDTH_LG } from "@shared/constants/utility";

@Component({
  selector: 'app-patient-list-layout',
  templateUrl: './patient-list-layout.component.html',
  styleUrls: ['./patient-list-layout.component.scss'],
  providers: [{ provide: TRANSLOCO_SCOPE, useValue: "ipd" }]
})
export class PatientListLayoutComponent {
  public listingTabList: Array<{ tabName: string; icon: string; path: string }> = [
    {
      tabName: "all_patient",
      icon: "all-patient",
      path: `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}/all-patient`
    },
    {
      tabName: "admitted",
      icon: "all-patient",
      path: `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}/admitted`
    },
    {
      tabName: "awaiting_dc",
      icon: "all-patient",
      path: `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}/awaiting`
    },
    {
      tabName: "completed",
      icon: "completed-queue",
      path: `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}/completed`
    }
  ];

  public toggleListUrl = [
    `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}/all-patient`,
    `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}/admitted`,
    `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}/awaiting`,
    `/${MAIN_MENU_ROUTES.ipdDoctor}/${SUB_MENU_ROUTES.ipdDoctorPatientList}/completed`,
  ];

  constructor(private translocoService: TranslocoService, public router: Router, private matDialog: MatDialog) {
  }

  openMedicalRecordRequestDialog() {
		this.matDialog.open(RequestPatientDocDialogComponent, {
			autoFocus: false,
			width: DIALOG_WIDTH_LG,
      data:{
        isOpdDefault:false
      }
		});
	}
}
